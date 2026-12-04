/**
 * Forward kinematics of the 3R planar open chain in Modern Robotics, Figure 4.1
 * (Lynch and Park, 2017, Chapter 4 introduction, Equations 4.1 to 4.11).
 */
import { fkInSpace, type Mat4, type Vec6 } from "./se3"

export type LinkLengths = [number, number, number]
export type JointAngles = [number, number, number]

export interface PlanarPose {
  x: number
  y: number
  /** End-effector orientation phi = theta1 + theta2 + theta3, in radians. */
  phi: number
}

/** Equations 4.1 to 4.3: basic trigonometry. Angles in radians. */
export function planar3rTrig(l: LinkLengths, theta: JointAngles): PlanarPose {
  const a1 = theta[0]
  const a12 = theta[0] + theta[1]
  const a123 = theta[0] + theta[1] + theta[2]
  return {
    x: l[0] * Math.cos(a1) + l[1] * Math.cos(a12) + l[2] * Math.cos(a123),
    y: l[0] * Math.sin(a1) + l[1] * Math.sin(a12) + l[2] * Math.sin(a123),
    phi: a123,
  }
}

/** Equation 4.6: end-effector frame {4} at the zero (home) position. */
export function planar3rHome(l: LinkLengths): Mat4 {
  return [
    [1, 0, 0, l[0] + l[1] + l[2]],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
}

/**
 * Screw axes S1, S2, S3 in frame {0} at the home position (Equations 4.9 to 4.11
 * and the vector form of S3 on page 139). Each joint axis is the z-axis direction
 * omega = (0, 0, 1) through q_i, so v_i = -omega x q_i.
 */
export function planar3rScrewAxes(l: LinkLengths): [Vec6, Vec6, Vec6] {
  return [
    [0, 0, 1, 0, 0, 0],
    [0, 0, 1, 0, -l[0], 0],
    [0, 0, 1, 0, -(l[0] + l[1]), 0],
  ]
}

/** Equation 4.10: T04 = exp([S1] theta1) exp([S2] theta2) exp([S3] theta3) M. */
export function planar3rPoE(l: LinkLengths, theta: JointAngles): Mat4 {
  return fkInSpace(planar3rHome(l), planar3rScrewAxes(l), theta)
}

/** Joint positions in frame {0}: base, joint 2, joint 3, and the end-effector tip. */
export function planar3rJointPoints(
  l: LinkLengths,
  theta: JointAngles
): [number, number][] {
  const a1 = theta[0]
  const a12 = theta[0] + theta[1]
  const a123 = a12 + theta[2]
  const p1: [number, number] = [l[0] * Math.cos(a1), l[0] * Math.sin(a1)]
  const p2: [number, number] = [
    p1[0] + l[1] * Math.cos(a12),
    p1[1] + l[1] * Math.sin(a12),
  ]
  const p3: [number, number] = [
    p2[0] + l[2] * Math.cos(a123),
    p2[1] + l[2] * Math.sin(a123),
  ]
  return [[0, 0], p1, p2, p3]
}

export const degToRad = (deg: number) => (deg * Math.PI) / 180
export const radToDeg = (rad: number) => (rad * 180) / Math.PI

/** Wrap an angle in radians to the interval (-pi, pi]. */
export function wrapToPi(angle: number): number {
  const twoPi = 2 * Math.PI
  let a = angle % twoPi
  if (a <= -Math.PI) a += twoPi
  if (a > Math.PI) a -= twoPi
  return a
}
