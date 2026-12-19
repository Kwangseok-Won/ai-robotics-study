// Unit vectors in the xy plane are (c, s) radially and (-s, c) tangentially.
function basis(r: number, theta: number) {
  if (r < 0 || !Number.isFinite(r) || !Number.isFinite(theta))
    throw new RangeError("Expected a finite radius >= 0 and angle in radians")

  // Keep exact quarter turns on their axes without snapping nearby directions.
  const halfTurn = Math.abs(theta % Math.PI)
  return {
    c: halfTurn === Math.PI / 2 ? 0 : Math.cos(theta),
    s: halfTurn === 0 ? 0 : Math.sin(theta),
  }
}

/** Radius from the z-axis, counterclockwise azimuth in radians, signed height. */
export function cylindricalToCartesian(r: number, theta: number, z: number) {
  if (!Number.isFinite(z)) throw new RangeError("Expected a finite height")
  const { c, s } = basis(r, theta)
  if (r === 0) return { x: 0, y: 0, z }
  return { x: r * c, y: r * s, z }
}

/** The azimuth is in (-pi, pi] or null anywhere on the z-axis. */
export function cartesianToCylindrical(x: number, y: number, z: number) {
  if (![x, y, z].every(Number.isFinite))
    throw new RangeError("Expected finite Cartesian coordinates")

  const r = Math.hypot(x, y)
  if (r === 0) return { r, theta: null, z }
  const theta = Math.atan2(y === 0 ? 0 : y, x)
  return { r, theta: theta === -Math.PI ? Math.PI : theta, z }
}

/** Cartesian velocity from rates in m/s, rad/s and m/s.
 * At r = 0 the supplied joint angle still defines the direction of extension. */
export function cylindricalVelocity(
  r: number,
  theta: number,
  dr: number,
  omega: number,
  dz: number
) {
  if (![dr, omega, dz].every(Number.isFinite))
    throw new RangeError("Expected finite rates")
  const { c, s } = basis(r, theta)
  const tangent = r * omega
  return { x: dr * c - tangent * s, y: dr * s + tangent * c, z: dz }
}
