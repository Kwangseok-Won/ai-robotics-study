import { degToRad, radToDeg } from "./planar3r"

export const sensorOrigin = { x: 1, y: -1 } as const

// The sensor's forward ray is 0 degrees. Use +180 for the rear ray.
function principal(degrees: number) {
  const a = degrees % 360
  if (a > 180) return a - 360
  if (a <= -180) return a + 360
  return a === 0 ? 0 : a
}

/** Nonnegative range in metres and bearing in (-180, 180] degrees. */
export function cartesianToPolar(x: number, y: number) {
  if (!Number.isFinite(x) || !Number.isFinite(y))
    throw new RangeError("Expected finite Cartesian coordinates")

  const range = Math.hypot(x, y)
  const bearingDeg = range === 0 ? null : principal(radToDeg(Math.atan2(y, x)))
  return { range, bearingDeg }
}

/** A signed polar pair in the sensor frame (+x forward, +y left).
 * The sensor is at (1, -1) m and yaw is measured counterclockwise from world +x. */
export function polarPoint(r: number, thetaDeg: number, yawDeg: number) {
  if (![r, thetaDeg, yawDeg].every(Number.isFinite))
    throw new RangeError("Expected finite radius, angle and yaw")

  const theta = degToRad(principal(thetaDeg))
  const yaw = degToRad(principal(yawDeg))
  // Remove roundoff at the axes before applying atan2 or formatting a zero.
  const clean = (v: number) =>
    Math.abs(v) <= 4 * Number.EPSILON * Math.abs(r) ? 0 : v
  const x = clean(r * Math.cos(theta))
  const y = clean(r * Math.sin(theta))
  const c = Math.cos(yaw)
  const s = Math.sin(yaw)
  const worldX = clean(sensorOrigin.x + c * x - s * y)
  const worldY = clean(sensorOrigin.y + s * x + c * y)
  return { x, y, worldX, worldY, ...cartesianToPolar(x, y) }
}

/** First return from the wall x = 3 m, up to and including 6 m. */
export function wallHit(thetaDeg: number) {
  if (!Number.isFinite(thetaDeg))
    throw new RangeError("Expected a finite angle")
  const bearing = principal(thetaDeg)
  // 6 cos(theta) >= 3 exactly on [-60, 60]. Test the endpoints in degrees.
  if (Math.abs(bearing) > 60) return null

  const theta = degToRad(bearing)
  const range = Math.abs(bearing) === 60 ? 6 : 3 / Math.cos(theta)
  return { range, y: range * Math.sin(theta) }
}
