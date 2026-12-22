/**
 * A point that passes near the north pole of a unit sphere at constant speed, in latitude
 * and longitude (Modern Robotics Section 2.3.2, p. 27, and the video on that section).
 *
 * The path is a great circle. Its closest point lies at the angle eps from the pole, on
 * the meridian of longitude 0, and s is the angle travelled since that point:
 *
 *   p(s) = cos(s) c + sin(s) d,  c = (sin eps, 0, cos eps),  d = (0, 1, 0)
 *
 * All angles are in radians. Pure math; the figure lives in @workspace/widgets.
 */

import type { Vec3 } from "./se3"

export interface LatLon {
  lat: number
  /** Null at a pole, where every longitude names the same point. */
  lon: number | null
}

/** The point p(s) of the unit sphere; the pole is (0, 0, 1). */
export function crossingPoint(eps: number, s: number): Vec3 {
  return [Math.sin(eps) * Math.cos(s), Math.sin(s), Math.cos(eps) * Math.cos(s)]
}

/** Latitude and longitude of p(s). */
export function crossingLatLon(eps: number, s: number): LatLon {
  const [x, y, z] = crossingPoint(eps, s)
  return {
    lat: Math.atan2(z, Math.hypot(x, y)),
    lon: x === 0 && y === 0 ? null : Math.atan2(y, x),
  }
}

/**
 * Change of the longitude per unit of travelled angle, sin(eps) / cos^2(latitude). On a
 * path through the pole it is 0 everywhere except at the pole, where the longitude jumps.
 */
export function longitudeRate(eps: number, s: number): number {
  const [x, y] = crossingPoint(eps, s)
  if (x === 0 && y === 0) return Infinity
  return Math.sin(eps) / (x * x + y * y)
}

/**
 * The largest rate on the path, reached at its closest point. The parallel through that
 * point is a circle of radius sin(eps), so one step along it covers 1 / sin(eps) times
 * the longitude that the same step covers on the equator.
 */
export const peakLongitudeRate = (eps: number): number => 1 / Math.sin(eps)

/** Change of the longitude between -s and s around the closest point, 0 < s < pi. */
export const longitudeTurn = (eps: number, s: number): number =>
  2 * Math.atan2(Math.sin(s), Math.sin(eps) * Math.cos(s))
