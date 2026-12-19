/** Position Jacobian of the two-revolute-joint arm in the lesson. */
import type { Vec2 } from "./camera"
import { twoLinkPoints } from "./cspace"
import { degToRad } from "./planar3r"

const arm = { L1: 1, L2: 0.8, linkRadius: 0.05 }
type Jacobian = [Vec2, Vec2]

/** Angles on the slider are in degrees. The Jacobian acts on rad/s. */
export function manipulability(theta2Degrees: number) {
  const theta2 = degToRad(theta2Degrees)
  const { elbow, tip } = twoLinkPoints(degToRad(30), theta2, arm)
  // Each column is a 90-degree turn of the vector from that joint to the tip.
  const jacobian: Jacobian = [
    [-tip[1], elbow[1] - tip[1]],
    [tip[0], tip[0] - elbow[0]],
  ]
  // In particular, the folded arm is singular even though sin(pi) rounds
  // to a small nonzero number. Do not threshold nearby nonsingular poses.
  const determinant =
    theta2Degrees % 180 === 0 ? 0 : arm.L1 * arm.L2 * Math.sin(theta2)
  // The eigenvalues of JJ^T sum to its trace and multiply to det(J)^2.
  // Use their product for the small axis to avoid catastrophic cancellation.
  const trace = tip[0] ** 2 + tip[1] ** 2 + arm.L2 ** 2
  const major = Math.sqrt(
    (trace + Math.sqrt(trace ** 2 - 4 * determinant ** 2)) / 2
  )
  const minor = Math.abs(determinant) / major
  return { elbow, tip, jacobian, determinant, major, minor }
}

export function tipVelocity([[a, b], [c, d]]: Jacobian, [u, v]: Vec2): Vec2 {
  return [a * u + b * v, c * u + d * v]
}

/** Angle in the plane of the two joint rates, measured from the first axis. */
export function unitRates(phiDegrees: number): Vec2 {
  const phi = degToRad(phiDegrees)
  return [Math.cos(phi), Math.sin(phi)]
}

export function manipulabilitySweep() {
  return Array.from({ length: 361 }, (_, index) => {
    const degree = index - 180
    const { determinant, major, minor } = manipulability(degree)
    return [degree, determinant, Math.abs(determinant), major, minor]
  })
}
