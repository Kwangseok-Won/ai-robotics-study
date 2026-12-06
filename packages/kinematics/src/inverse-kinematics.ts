/**
 * Inverse kinematics for the YOLO arm lesson.
 *
 * - The 2R planar open chain of Modern Robotics Figure 6.1 (2017 preprint p. 220),
 *   solved with the law of cosines and atan2.
 * - An RRRP arm: lesson 1's 3R planar chain (Figure 4.1) laid flat on a table, all
 *   joint axes along z_s, with a prismatic joint 4 at the end that moves the tool
 *   down along -z_s. This is the joint layout of the SCARA robot in Example 2.9.
 */
import { wrapToPi, type LinkLengths } from "./planar3r"
import { fkInSpace, type Mat4, type Vec3, type Vec6 } from "./se3"

export interface Planar2rAngles {
  theta1: number
  theta2: number
}

export interface Planar2rSolution {
  /** Interior angle at the elbow between the two links, in [0, pi]. */
  beta: number
  /** Angle at the base between link 1 and the line to the target, in [0, pi]. */
  alpha: number
  /** Direction of the target, atan2(y, x). */
  gamma: number
  /** theta1 = gamma - alpha, theta2 = pi - beta (the elbow bends counterclockwise). */
  righty: Planar2rAngles
  /** theta1 = gamma + alpha, theta2 = beta - pi (the elbow bends clockwise). */
  lefty: Planar2rAngles
}

const clampUnit = (c: number) => Math.min(1, Math.max(-1, c))

/**
 * Both solutions of the 2R planar chain for the point (x, y) (Figure 6.1).
 * Returns null when the point lies outside the annulus |L1 - L2| <= r <= L1 + L2
 * (no solution) or at the base (r = 0, where alpha is undefined).
 */
export function planar2rIK(
  l1: number,
  l2: number,
  x: number,
  y: number,
  tolerance = 1e-12
): Planar2rSolution | null {
  const r2 = x * x + y * y
  const r = Math.sqrt(r2)
  if (r < tolerance) return null
  if (r > l1 + l2 + tolerance || r < Math.abs(l1 - l2) - tolerance) return null
  const beta = Math.acos(clampUnit((l1 * l1 + l2 * l2 - r2) / (2 * l1 * l2)))
  const alpha = Math.acos(clampUnit((r2 + l1 * l1 - l2 * l2) / (2 * l1 * r)))
  const gamma = Math.atan2(y, x)
  return {
    beta,
    alpha,
    gamma,
    righty: { theta1: wrapToPi(gamma - alpha), theta2: Math.PI - beta },
    lefty: { theta1: wrapToPi(gamma + alpha), theta2: beta - Math.PI },
  }
}

export interface RrrpArm {
  /** Link lengths L1, L2, L3. */
  lengths: LinkLengths
  /** Height of the tool center point above the table when joint 4 is 0. */
  toolHeight: number
}

/** Joint values theta1, theta2, theta3 (radians) and the joint 4 extension d4 (metres). */
export type RrrpJoints = [number, number, number, number]

/** M: the tool frame {b} at the zero position, L1 + L2 + L3 along x_s at toolHeight. */
export function rrrpHome(arm: RrrpArm): Mat4 {
  const [l1, l2, l3] = arm.lengths
  return [
    [1, 0, 0, l1 + l2 + l3],
    [0, 1, 0, 0],
    [0, 0, 1, arm.toolHeight],
    [0, 0, 0, 1],
  ]
}

/**
 * Space-frame screw axes. S1 to S3 are those of the 3R planar chain (Eqs. 4.9 to
 * 4.11): omega = (0, 0, 1) through q_i, so v_i = -omega x q_i. Joint 4 is prismatic
 * along -z_s: omega = 0 and v = (0, 0, -1).
 */
export function rrrpScrewAxes(arm: RrrpArm): [Vec6, Vec6, Vec6, Vec6] {
  const [l1, l2] = arm.lengths
  return [
    [0, 0, 1, 0, 0, 0],
    [0, 0, 1, 0, -l1, 0],
    [0, 0, 1, 0, -(l1 + l2), 0],
    [0, 0, 0, 0, 0, -1],
  ]
}

/** T = e^[S1]th1 e^[S2]th2 e^[S3]th3 e^[S4]d4 M (product of exponentials, Eq. 4.14). */
export function rrrpFK(arm: RrrpArm, joints: RrrpJoints): Mat4 {
  return fkInSpace(rrrpHome(arm), rrrpScrewAxes(arm), joints)
}

export interface RrrpSolution {
  elbow: "righty" | "lefty"
  joints: RrrpJoints
}

export interface RrrpIK {
  /** Joint 3's axis: L3 behind the target along the tool yaw phi. */
  wrist: [number, number]
  /** Joint 4 extension that lowers the tool from toolHeight to the target. */
  d4: number
  /** The 2R solution for the wrist point, null when it is out of reach. */
  planar: Planar2rSolution | null
  /** Righty first; empty when the target cannot be reached with this phi. */
  solutions: RrrpSolution[]
}

/**
 * Joint values that put the tool center point at target with tool yaw phi
 * (phi = theta1 + theta2 + theta3). The wrist point fixes theta1 and theta2 through
 * the 2R solution; theta3 = phi - theta1 - theta2; d4 = toolHeight - target z.
 */
export function rrrpIK(arm: RrrpArm, target: Vec3, phi: number): RrrpIK {
  const [l1, l2, l3] = arm.lengths
  const wrist: [number, number] = [
    target[0] - l3 * Math.cos(phi),
    target[1] - l3 * Math.sin(phi),
  ]
  const d4 = arm.toolHeight - target[2]
  const planar = planar2rIK(l1, l2, wrist[0], wrist[1])
  const solutions: RrrpSolution[] = []
  if (planar) {
    for (const elbow of ["righty", "lefty"] as const) {
      const { theta1, theta2 } = planar[elbow]
      solutions.push({
        elbow,
        joints: [theta1, theta2, wrapToPi(phi - theta1 - theta2), d4],
      })
    }
  }
  return { wrist, d4, planar, solutions }
}
