import { manipulability, tipVelocity, unitRates } from "./manipulability"
import { twistJacobians } from "./twist-jacobians"

/** Unit joint-rate circle mapped through the tip Jacobian at a=0.
 * Inputs are degrees. The major-axis angle is in radians modulo pi. */
export function velocityEllipse(b: number, t: number) {
  const { tip, point } = twistJacobians(0, b, 0, 0)
  const rank: 1 | 2 = b % 180 === 0 ? 1 : 2
  if (rank === 1) {
    // Remove floating-point sin(pi) from the folded pose.
    tip[1] = 0
    point[0] = [0, 0]
  }
  const [[p, q], [r, s]] = point
  const velocity = tipVelocity(point, unitRates(t))
  // The eigenvalues of Jp Jp^T are the squared semiaxis lengths.
  const xx = p * p + q * q
  const yy = r * r + s * s
  const xy = p * r + q * s
  // Rotating the shoulder changes the axes but preserves the semiaxis lengths.
  const { major, minor, determinant } = manipulability(b)
  const angle = rank === 1 ? Math.PI / 2 : Math.atan2(2 * xy, xx - yy) / 2
  const areaFactor = Math.abs(determinant)
  return { tip, velocity, point, major, minor, angle, areaFactor, rank }
}
