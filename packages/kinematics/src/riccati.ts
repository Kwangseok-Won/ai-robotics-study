/** y' = 1 - y², y(0) = a. The lesson restricts a and s so u never vanishes. */
export function riccatiFlow(a: 0 | 1 | 2, s: number) {
  if (![0, 1, 2].includes(a) || !Number.isFinite(s) || s < 0 || s > 3)
    throw new RangeError("Choose a = 0, 1 or 2 and s between 0 and 3.")
  const ch = Math.cosh(s)
  const sh = Math.sinh(s)
  const u = ch + a * sh
  const du = sh + a * ch
  const y = du / u
  return { u, du, y, slope: 1 - y * y }
}

/**
 * x' = v, running cost x² + 2v², terminal cost a√2 x² at T = 2.
 * Solve for P in time-to-go, but evolve the angle forward from 4 degrees.
 * At the endpoint the command denotes its left-hand limit.
 */
export function riccatiJoint(a: 0 | 1 | 2, elapsed: number) {
  if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed > 2)
    throw new RangeError("Choose an elapsed time between 0 and 2 seconds.")
  const remaining = 2 - elapsed
  const { u, y } = riccatiFlow(a, remaining / Math.SQRT2)
  const P = Math.SQRT2 * y
  const gain = P / 2
  const angle = (4 * u) / riccatiFlow(a, 2 / Math.SQRT2).u
  const command = gain === 0 ? 0 : -gain * angle
  return { remaining, P, gain, angle, command }
}
