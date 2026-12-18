/** Signed travel in degrees from +170°. The forbidden arc [175°, 185°]
 * intersects only the counterclockwise path for all goals in this lesson. */
export function jointPaths(goal: number, blocked: boolean) {
  if (!Number.isFinite(goal) || goal < -170 || goal > -10)
    throw new RangeError("Goal must be between -170 and -10 degrees")

  const direct = goal - 170
  const wrapped = direct + 360
  const tie = !blocked && -direct === wrapped
  const best = !blocked && wrapped < -direct ? wrapped : direct
  return { direct, wrapped, best, tie }
}

export type Geometry = "sphere" | "plane" | "hyperbolic"

/** Two perpendicular geodesic legs have the same length r (the angle setting
 * in radians). The curvatures are +1, 0 and -1 in the chosen length unit.
 * angle is either base angle, and sum is the total, both in degrees. */
export function rightTriangle(kind: Geometry, radiusDegrees: number) {
  if (
    !Number.isFinite(radiusDegrees) ||
    radiusDegrees < 30 ||
    radiusDegrees > 90
  )
    throw new RangeError("Choose a leg setting from 30 to 90 degrees")

  const r = (radiusDegrees * Math.PI) / 180
  if (kind === "plane")
    return { r, side: Math.SQRT2 * r, angle: 45, sum: 180, area: (r * r) / 2 }

  // Right-triangle cosine laws on the unit sphere and hyperbolic plane.
  const spherical = kind === "sphere"
  const c = spherical ? Math.cos(r) : Math.cosh(r)
  const side = spherical ? Math.acos(c * c) : Math.acosh(c * c)
  const base = Math.atan2(1, c)
  const angle = (base * 180) / Math.PI
  // For unit absolute curvature the angular excess or deficit is the area.
  const area = Math.abs(2 * base - Math.PI / 2)
  return { r, side, angle, sum: 90 + 2 * angle, area }
}
