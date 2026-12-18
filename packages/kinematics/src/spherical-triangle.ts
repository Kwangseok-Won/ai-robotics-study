import type { Vec3 } from "./se3"

/**
 * Unit sphere with north on +y. O is the pole, A and B are at longitudes
 * -45 and +45 degrees. Radially project the flat triangle onto the sphere.
 * Each side lies in a plane through the origin, so it becomes a great-circle
 * arc. For the lesson's 0 < colatitude <= 90, no point projects from zero.
 */
export function sphericalPatch(colatitudeDegrees: number) {
  const r = (colatitudeDegrees * Math.PI) / 180
  const horizontal = Math.sin(r) * Math.SQRT1_2
  const vertical = Math.cos(r)
  // u traverses AB. v goes from the pole to that side.
  function point(u: number, v: number): Vec3 {
    const x = (2 * u - 1) * horizontal * v
    const y = 1 - v + vertical * v
    const z = horizontal * v
    const length = Math.hypot(x, y, z)
    return [x / length, y / length, z / length]
  }
  // Aim the initial view at the spherical projection of the centroid.
  const [, y, z] = point(0.5, 2 / 3)
  return { point, pitch: Math.atan2(y, z) }
}
