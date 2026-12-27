import { degToRad, radToDeg } from "./planar3r"
import { cartesianToPolar, polarPoint } from "./polar"

/** The dial controls the commanded direction even at zero arm length.
 * The tip alone then carries no information about that direction.
 */
export function trigCircle(degrees: number, radius: number) {
  if (!Number.isFinite(radius) || radius < 0)
    throw new RangeError("Expected a finite nonnegative radius")
  const angle = degToRad(degrees)
  const { x: cos, y: sin } = polarPoint(1, degrees, 0)
  const x = cos * radius
  const y = sin * radius
  return {
    angle,
    cos,
    sin,
    x,
    y,
    tan: cos === 0 ? null : sin / cos,
    arc: radius * angle,
    asinDeg: radToDeg(Math.asin(sin)),
    bearingDeg: cartesianToPolar(x, y).bearingDeg,
  }
}
