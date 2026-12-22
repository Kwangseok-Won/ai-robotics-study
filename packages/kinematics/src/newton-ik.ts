/**
 * Newton-Raphson inverse kinematics of the lesson's RRRP arm, one iteration at a time
 * (Modern Robotics Section 6.2). It is the space-frame form that IKinSpace of the book's
 * MATLAB library uses: theta(i+1) = theta(i) + pinv(J_s(theta(i))) V_s.
 *
 * Every joint axis of this arm is parallel to z_s, so four components of the error twist
 * V_s can differ from zero and the 6x4 matrix J_s reduces to a small system that is solved
 * in closed form. The fixtures compare it with MatrixLog6, JacobianSpace and pinv.
 */
import type { Vec2 } from "./camera"
import type { RrrpArm, RrrpJoints } from "./inverse-kinematics"
import { planar3rJointPoints, wrapToPi } from "./planar3r"

/** The tool (End-effector): its position in {s} and its direction phi in the plane. */
export interface ToolPose {
  x: number
  y: number
  z: number
  phi: number
}

/** The components of V_s that can differ from zero; omega_x and omega_y are always 0. */
export interface ErrorTwist {
  wz: number
  vx: number
  vy: number
  vz: number
}

/**
 * [V_s] = log(T_sd T_sb^-1): the twist that carries the tool from `from` to `to` in unit
 * time. The translation part is Equations (3.91) and (3.92) for a rotation about z_s.
 */
export function errorTwist(from: ToolPose, to: ToolPose): ErrorTwist {
  const wz = wrapToPi(to.phi - from.phi)
  const c = Math.cos(wz)
  const s = Math.sin(wz)
  // T_sd T_sb^-1 turns by wz about the origin of {s} and then shifts by (tx, ty).
  const tx = to.x - (c * from.x - s * from.y)
  const ty = to.y - (s * from.x + c * from.y)
  const half = wz / 2
  // (wz/2) cot(wz/2) is 1 - wz^2/12 near 0, where the quotient itself is 0/0.
  const a = Math.abs(half) < 1e-6 ? 1 : half / Math.tan(half)
  return {
    wz,
    vx: a * tx + half * ty,
    vy: a * ty - half * tx,
    vz: to.z - from.z,
  }
}

/** Joint 1, joint 2, joint 3 and the tool, seen from above. */
export function armPoints(
  arm: RrrpArm,
  joints: RrrpJoints
): [Vec2, Vec2, Vec2, Vec2] {
  const [t1, t2, t3] = joints
  return planar3rJointPoints(arm.lengths, [t1, t2, t3]) as [
    Vec2,
    Vec2,
    Vec2,
    Vec2,
  ]
}

function toolPose(arm: RrrpArm, joints: RrrpJoints, tip: Vec2): ToolPose {
  return {
    x: tip[0],
    y: tip[1],
    z: arm.toolHeight - joints[3],
    phi: joints[0] + joints[1] + joints[2],
  }
}

/**
 * Delta theta = pinv(J_s) V_s. A revolute joint at q contributes the column
 * (0, 0, 1, q_y, -q_x, 0) and joint 4 the column (0, 0, 0, 0, 0, -1). They are independent
 * unless sin(theta2) = 0 (a straight or folded arm), so the pseudoinverse solves the four
 * equations exactly. Joint 1 stands at the origin, which leaves two equations for joints 2
 * and 3 with the determinant q2 x q3 = L1 L2 sin(theta2).
 */
export function newtonStep(
  arm: RrrpArm,
  joints: RrrpJoints,
  twist: ErrorTwist
): RrrpJoints {
  const [, q2, q3] = armPoints(arm, joints)
  const determinant = q2[0] * q3[1] - q2[1] * q3[0]
  const d2 = -(q3[0] * twist.vx + q3[1] * twist.vy) / determinant
  const d3 = (q2[0] * twist.vx + q2[1] * twist.vy) / determinant
  return [twist.wz - d2 - d3, d2, d3, -twist.vz]
}

export interface NewtonIterate {
  joints: RrrpJoints
  /** Joint 1, joint 2, joint 3 and the tool, seen from above. */
  points: [Vec2, Vec2, Vec2, Vec2]
  /** Horizontal distance from the tool to the target, metres. */
  distance: number
  /** Target height minus tool height, metres. */
  height: number
  /** Target direction minus tool direction, radians in (-pi, pi]. */
  turn: number
}

/** The loop stops when every error is below this: 0.00001 mm, and 1e-8 rad. */
export const NEWTON_STOP = 1e-8

/** The guess first, then the joint values after each iteration. */
export function newtonIterates(
  arm: RrrpArm,
  target: ToolPose,
  guess: RrrpJoints,
  stop = NEWTON_STOP,
  limit = 20
): NewtonIterate[] {
  const run: NewtonIterate[] = []
  let joints = guess
  for (;;) {
    const points = armPoints(arm, joints)
    const tool = toolPose(arm, joints, points[3])
    const distance = Math.hypot(target.x - tool.x, target.y - tool.y)
    const twist = errorTwist(tool, target)
    run.push({ joints, points, distance, height: twist.vz, turn: twist.wz })
    const done =
      Math.hypot(distance, twist.vz) < stop && Math.abs(twist.wz) < stop
    if (done || run.length > limit) return run
    const step = newtonStep(arm, joints, twist)
    joints = joints.map((value, k) => value + step[k]!) as RrrpJoints
  }
}

/** theta2 of the guess, degrees. The other three joint values of the guess are 0. */
export const NEWTON_GUESSES = [90, -90, 30] as const
export type NewtonGuess = (typeof NEWTON_GUESSES)[number]

/**
 * A distance as the figure writes it, in millimetres: one decimal from 10 mm up, then
 * three significant digits. Below the stopping distance the digits are rounding noise.
 */
export function millimetres(distance: number): string {
  if (distance < NEWTON_STOP) return `< ${(NEWTON_STOP * 1000).toFixed(5)}`
  const mm = distance * 1000
  return mm >= 10 ? mm.toFixed(1) : mm.toPrecision(3)
}
