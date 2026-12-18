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

// For Y' = x² + Y², Y = -u'/u, solve u'' = -x²u even where Y is undefined.
// The xⁿ coefficient satisfies c[n+4] = -c[n]/((n+3)(n+4)). Only the
// series starting at 1 and -ax survive. Keep the range fixed to [0, 4.25].
function denominator(a: number, x: number) {
  const x4 = x * x * x * x
  let even = 1
  let odd = -a * x
  let u = even + odd
  let xDu = odd
  for (let n = 4; n <= 96; n += 4) {
    even *= -x4 / ((n - 1) * n)
    odd *= -x4 / (n * (n + 1))
    u += even + odd
    xDu += n * even + (n + 1) * odd
  }
  return { x, u, numerator: x === 0 ? a : -xDu / x }
}

/** Brown APMA 0330: locate the first pole from the origin, not a nearby root from x = 4. */
export function riccatiPoles(a: -1 | 0 | 1) {
  if (![-1, 0, 1].includes(a)) throw new RangeError("Choose a = -1, 0 or 1.")
  const curve = Array.from({ length: 171 }, (_, i) => denominator(a, i / 40))
  const zeros: number[] = []
  for (const [i, right] of curve.entries()) {
    const left = curve[i - 1]
    if (!left || left.u === 0 || left.u * right.u > 0) continue
    let lo = left.x
    let hi = right.x
    for (let step = 0; step < 45; step++) {
      const mid = (lo + hi) / 2
      if (left.u * denominator(a, mid).u > 0) lo = mid
      else hi = mid
    }
    zeros.push((lo + hi) / 2)
  }
  const first = zeros[0]
  if (first === undefined) throw new Error("No positive zero in the plot.")
  const readings = [0.1, 0.01, 0.001, 0].map((gap) => {
    const { x, u, numerator } = denominator(a, first - gap)
    // At the root, never divide by a floating-point residual.
    return gap === 0
      ? { gap, x, u: 0, numerator, y: null }
      : { gap, x, u, numerator, y: numerator / u }
  })
  return { curve, zeros, first, readings }
}
