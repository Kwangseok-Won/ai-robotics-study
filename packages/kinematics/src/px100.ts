import type { Mat3, Vec3 } from "./se3"

const shoulderHeight = 93.1
const wristToTool = 113.575

/** PincherX-100, in the base frame. The tool origin is ee_gripper_link. */
export interface Px100Pose {
  /** Base, shoulder, elbow, wrist, tool in mm. */
  points: [Vec3, Vec3, Vec3, Vec3, Vec3]
  /** Columns are the tool axes expressed in the base frame. */
  rotation: Mat3
  /** Tool origin velocity in mm/s if only the waist turns at +1 rad/s. */
  velocity: Vec3
}

/**
 * Angles in degrees, ordered waist, shoulder, elbow, wrist_angle.
 * Dimensions from the Interbotix px100 model in mr_descriptions.py
 * (interbotix_ros_toolboxes, 27f7628). Pure geometry, no joint or collision checks.
 */
export function px100Pose(angles: readonly number[]): Px100Pose {
  if (angles.length !== 4 || !Array.from(angles).every(Number.isFinite)) {
    throw new RangeError("The PX100 needs four finite joint angles in degrees.")
  }
  const [waist, shoulder, elbow, wrist] = angles.map(
    (angle) => ((angle % 360) * Math.PI) / 180
  ) as [number, number, number, number]

  // The three parallel pitch axes point along +y after the waist turn.
  // In their plane, Ry(q) sends (x, z) to (x cos q + z sin q, z cos q - x sin q).
  const forearm = shoulder + elbow
  const tool = forearm + wrist
  const elbowX = 35 * Math.cos(shoulder) + 100 * Math.sin(shoulder)
  const elbowZ =
    shoulderHeight + 100 * Math.cos(shoulder) - 35 * Math.sin(shoulder)
  const wristX = elbowX + 100 * Math.cos(forearm)
  const wristZ = elbowZ - 100 * Math.sin(forearm)

  const cw = Math.cos(waist)
  const sw = Math.sin(waist)
  const ct = Math.cos(tool)
  const st = Math.sin(tool)
  const inBase = (x: number, z: number): Vec3 => [cw * x, sw * x, z]
  const tip = inBase(wristX + wristToTool * ct, wristZ - wristToTool * st)

  return {
    points: [
      [0, 0, 0],
      [0, 0, shoulderHeight],
      inBase(elbowX, elbowZ),
      inBase(wristX, wristZ),
      tip,
    ],
    rotation: [
      [cw * ct, -sw, cw * st],
      [sw * ct, cw, sw * st],
      [-st, 0, ct],
    ],
    // The space twist has v = 0. The tool point moves at omega cross p.
    velocity: [-tip[1], tip[0], 0],
  }
}
