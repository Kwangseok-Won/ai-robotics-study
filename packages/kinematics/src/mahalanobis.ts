/** Upper 95th percentile of chi-square(2), for squared distances only. */
export const gate95 = -2 * Math.log(0.05)

/** Two Cartesian innovation components in metres, with standard deviations
 * (0.4, 0.2) m scaled together. The whitened components are dimensionless. */
export function innovationDistance(
  x: number,
  y: number,
  rho: number,
  scale: number
) {
  if (
    ![x, y, rho, scale].every(Number.isFinite) ||
    Math.abs(rho) >= 1 ||
    scale <= 0
  )
    throw new RangeError("Expected finite inputs, |rho| < 1 and scale > 0")

  const sx = 0.4 * scale
  const sy = 0.2 * scale
  // Solve L [u, v]^T = [x, y]^T for the lower Cholesky factor of S.
  // Subtract the correlated component before rescaling the second axis.
  const u = x / sx
  const v = (y / sy - rho * u) / Math.sqrt((1 - rho) * (1 + rho))
  const squared = u * u + v * v
  return {
    sx,
    sy,
    u,
    v,
    squared,
    distance: Math.sqrt(squared),
    euclidean: Math.hypot(x, y),
    inside: squared <= gate95,
  }
}
