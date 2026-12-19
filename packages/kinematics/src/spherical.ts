import {
  cartesianToCylindrical,
  cylindricalToCartesian,
  cylindricalVelocity,
} from "./cylindrical"

// OpenStax convention: phi is measured down from +z, theta around +z.
function meridian(rho: number, phi: number) {
  if (!Number.isFinite(rho) || rho < 0)
    throw new RangeError("Expected a finite radius >= 0")
  if (!Number.isFinite(phi) || phi < 0 || phi > Math.PI)
    throw new RangeError("Expected a polar angle in [0, pi]")

  // Keep both poles exactly on the z-axis and the equator in the xy plane.
  const sinPhi = phi === Math.PI ? 0 : Math.sin(phi)
  const cosPhi = phi === Math.PI / 2 ? 0 : Math.cos(phi)
  return { r: rho * sinPhi, z: rho === 0 ? 0 : rho * cosPhi, sinPhi, cosPhi }
}

/** Distance from the origin, azimuth and polar angle. Both angles use radians. */
export function sphericalToCartesian(rho: number, theta: number, phi: number) {
  const { r, z } = meridian(rho, phi)
  return cylindricalToCartesian(r, theta, z)
}

/** Azimuth in (-pi, pi] off the z-axis. Both angles are undefined at the origin. */
export function cartesianToSpherical(x: number, y: number, z: number) {
  const { r, theta } = cartesianToCylindrical(x, y, z)
  const rho = Math.hypot(r, z)
  // atan2 preserves small angles near the poles without dividing by rho.
  const phi = rho === 0 ? null : Math.atan2(r, z)
  return { rho, theta, phi }
}

/** Cartesian tip velocity of an RRP arm. Rates are in m/s, rad/s and rad/s. */
export function sphericalVelocity(
  rho: number,
  theta: number,
  phi: number,
  drho: number,
  dtheta: number,
  dphi: number
) {
  const { r, z, sinPhi, cosPhi } = meridian(rho, phi)
  // Differentiate the horizontal projection and signed height first.
  const dr = drho * sinPhi + z * dphi
  const dz = drho * cosPhi - r * dphi
  return cylindricalVelocity(r, theta, dr, dtheta, dz)
}
