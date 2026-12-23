/**
 * An arm behind an elastic joint, and what a command does to it.
 *
 * The motor turns to the commanded angle u at once. A gear between motor and arm gives like a
 * spring, so the arm angle obeys
 *
 *   theta'' = wn^2 (u - theta) - 2 zeta wn theta'
 *
 * and the error theta_e = u - theta of a constant command obeys equation (11.8) of Modern
 * Robotics, theta_e'' + 2 zeta wn theta_e' + wn^2 theta_e = 0. Angles of the responses are
 * fractions of the command; times are seconds and frequencies rad/s.
 */

/** The command of the lesson in degrees, and the natural frequency of Exercise 11.3. */
export const COMMAND = 60
export const NATURAL_FREQUENCY = 4
/** The 2 % band of the settling time, Modern Robotics 11.2.1. */
export const BAND = 0.02

export type Sample = { value: number; rate: number }
export type Vec2 = readonly [number, number]
export type Mat2 = readonly [Vec2, Vec2]

/** Damped natural frequency wd = wn sqrt(1 - zeta^2) (MR p. 411); 0 from zeta = 1 on. */
export const dampedFrequency = (zeta: number, wn: number) =>
  zeta < 1 ? wn * Math.sqrt(1 - zeta * zeta) : 0

/**
 * The unit error response of (11.8): theta_e(0) = 1, theta_e'(0) = 0. The three cases
 * underdamped, critically damped and overdamped of MR p. 411, with the constants given there.
 */
export function errorResponse(zeta: number, wn: number, t: number): Sample {
  if (t <= 0) return { value: 1, rate: 0 }
  if (zeta < 1) {
    const root = Math.sqrt(1 - zeta * zeta)
    const wd = wn * root
    const decay = Math.exp(-zeta * wn * t)
    return {
      value: decay * (Math.cos(wd * t) + (zeta / root) * Math.sin(wd * t)),
      rate: (-decay * wn * Math.sin(wd * t)) / root,
    }
  }
  if (zeta === 1) {
    const decay = Math.exp(-wn * t)
    return { value: (1 + wn * t) * decay, rate: -wn * wn * t * decay }
  }
  const root = Math.sqrt(zeta * zeta - 1)
  const s1 = wn * (-zeta + root)
  const s2 = wn * (-zeta - root)
  const c1 = 0.5 + zeta / (2 * root)
  const c2 = 0.5 - zeta / (2 * root)
  const [e1, e2] = [Math.exp(s1 * t), Math.exp(s2 * t)]
  return { value: c1 * e1 + c2 * e2, rate: c1 * s1 * e1 + c2 * s2 * e2 }
}

/** The arm after a command of size 1 at t = 0: 1 minus the error response. */
export function stepResponse(zeta: number, wn: number, t: number): Sample {
  const { value, rate } = errorResponse(zeta, wn, t)
  return { value: 1 - value, rate: -rate }
}

/** Overshoot as a fraction of the command, exp(-pi zeta / sqrt(1 - zeta^2)) (MR p. 413). */
export const overshoot = (zeta: number) =>
  zeta < 1 ? Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta * zeta)) : 0

/** Time of the highest point, t_p = pi / wd (MR p. 412); none without overshoot. */
export const peakTime = (zeta: number, wn: number) =>
  zeta < 1 ? Math.PI / dampedFrequency(zeta, wn) : Infinity

function bisect(f: (t: number) => number, low: number, high: number) {
  // f(low) > 0 >= f(high), and f falls in between.
  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2
    if (f(mid) > 0) low = mid
    else high = mid
  }
  return (low + high) / 2
}

/**
 * The settling time of MR 11.2.1: the first time T with |theta_e(t)| <= band for all t >= T.
 * The extremes of the underdamped response lie at k pi / wd and have the sizes K^k, so the
 * last one outside the band is known, and the response falls from it into the band.
 */
export function settlingTime(zeta: number, wn: number, band = BAND): number {
  if (zeta <= 0) return Infinity
  const error = (t: number) => errorResponse(zeta, wn, t).value
  if (zeta < 1) {
    const K = overshoot(zeta)
    const half = Math.PI / dampedFrequency(zeta, wn)
    let k = 0
    while (K ** (k + 1) > band) k++
    const sign = k % 2 === 0 ? 1 : -1
    return bisect((t) => sign * error(t) - band, k * half, (k + 1) * half)
  }
  let high = 1 / wn
  while (error(high) > band) high *= 2
  return bisect((t) => error(t) - band, 0, high)
}

/* ------------------------- A command in several parts ------------------------- */

/** One part of a command: its share of the whole command and the time it is sent. */
export type Part = { share: number; time: number }

/** The command at time t: the shares sent so far. */
export const commandAt = (parts: readonly Part[], t: number) =>
  parts.reduce((sum, { share, time }) => (time <= t ? sum + share : sum), 0)

/** The arm under a command in parts: the step responses of the parts, added. */
export function shapedResponse(
  parts: readonly Part[],
  zeta: number,
  wn: number,
  t: number
): Sample {
  let value = 0
  let rate = 0
  for (const { share, time } of parts) {
    if (time > t) continue
    const part = stepResponse(zeta, wn, t - time)
    value += share * part.value
    rate += share * part.rate
  }
  return { value, rate }
}

/**
 * Size of the vibration right after the last part, as a fraction of the vibration right after
 * one command of the whole size. Each part leaves exp(-zeta wn t) (cos wd t, sin wd t) times
 * its share; the parts add like arrows that have turned by wd t_i and shrunk since they began.
 */
export function residual(parts: readonly Part[], zeta: number, wn: number) {
  const sigma = zeta * wn
  const wd = dampedFrequency(zeta, wn)
  const last = Math.max(...parts.map(({ time }) => time))
  let c = 0
  let s = 0
  for (const { share, time } of parts) {
    const grown = share * Math.exp(-sigma * (last - time))
    c += grown * Math.cos(wd * time)
    s += grown * Math.sin(wd * time)
  }
  return Math.hypot(c, s)
}

/**
 * The two shares that leave nothing when the second part is sent half a damped period after
 * the first: the first part alone overshoots by K, so 1 / (1 + K) of the command peaks exactly
 * at the command (derived in the lesson from the overshoot of MR p. 413).
 */
export function shaperShares(zeta: number): Vec2 {
  const K = overshoot(zeta)
  return [1 / (1 + K), K / (1 + K)]
}

/**
 * The error 1 - theta between two parts is c + exp(-sigma t) (P cos wd t + Q sin wd t). This
 * returns the times at which it turns round, and the borders of the pieces, up to `until`.
 */
function turningTimes(
  parts: readonly Part[],
  zeta: number,
  wn: number,
  until: number
) {
  const sigma = zeta * wn
  const root = Math.sqrt(1 - zeta * zeta)
  const wd = wn * root
  const g = zeta / root
  const sorted = [...parts].sort((a, b) => a.time - b.time)
  const times: number[] = []
  let P = 0
  let Q = 0
  sorted.forEach(({ share, time }, j) => {
    if (time > until) return
    const grown = share * Math.exp(sigma * time)
    const [cos, sin] = [Math.cos(wd * time), Math.sin(wd * time)]
    P += grown * (cos - g * sin)
    Q += grown * (sin + g * cos)
    const end = Math.min(until, sorted[j + 1]?.time ?? Infinity)
    times.push(time)
    if (Math.hypot(P, Q) < 1e-12) return
    // d/dt of the error is zero where tan(wd t) = (wd Q - sigma P) / (sigma Q + wd P).
    const first = Math.atan2(wd * Q - sigma * P, sigma * Q + wd * P) / wd
    const half = Math.PI / wd
    for (
      let t = first + Math.ceil((time - first) / half) * half;
      t < end;
      t += half
    )
      if (t > time) times.push(t)
  })
  times.push(until)
  return times
}

/** Lowest and highest angle of the arm between two times, and when the highest is reached. */
export function tipRange(
  parts: readonly Part[],
  zeta: number,
  wn: number,
  from: number,
  until: number
) {
  let low = Infinity
  let high = -Infinity
  let highTime = from
  for (const t of [from, ...turningTimes(parts, zeta, wn, until)]) {
    if (t < from) continue
    const { value } = shapedResponse(parts, zeta, wn, t)
    if (value < low) low = value
    if (value > high) {
      high = value
      highTime = t
    }
  }
  return { low, high, highTime }
}

/** Settling time of the arm under a command in parts (zeta below 1); Infinity if it never settles. */
export function shapedSettlingTime(
  parts: readonly Part[],
  zeta: number,
  wn: number,
  band = BAND
): number {
  const sigma = zeta * wn
  const last = Math.max(...parts.map(({ time }) => time))
  const left = residual(parts, zeta, wn) / Math.sqrt(1 - zeta * zeta)
  // After the last part the error stays below `left` times exp(-sigma (t - last)).
  if (sigma === 0 && left > band) return Infinity
  const horizon = left > band ? last + Math.log(left / band) / sigma : last
  const error = (t: number) => 1 - shapedResponse(parts, zeta, wn, t).value
  const times = turningTimes(parts, zeta, wn, horizon + 1e-9)
  for (let i = times.length - 2; i >= 0; i--) {
    const start = error(times[i]!)
    if (Math.abs(start) <= band) continue
    const sign = Math.sign(start)
    return bisect((t) => sign * error(t) - band, times[i]!, times[i + 1]!)
  }
  return 0
}

/**
 * Cosine and sine transform (kernels cos 2 pi xi t and sin 2 pi xi t) of two half commands, one
 * at 0 and one at `delay`: 1/2 (1 + cos 2 pi xi T) and 1/2 sin 2 pi xi T. Their size |cos pi xi T|
 * is the residual vibration of an undamped arm whose frequency is xi (in Hz).
 */
export function commandSpectrum(delay: number, hertz: number) {
  const angle = 2 * Math.PI * hertz * delay
  return {
    cosine: (1 + Math.cos(angle)) / 2,
    sine: Math.sin(angle) / 2,
    size: Math.abs(Math.cos(angle / 2)),
  }
}

/* ------------------------------ Two rotors, two modes ------------------------------ */

/**
 * Two rotors of inertia I on one axis: a spring k from the held motor to the first and a spring
 * k between them give x'' = -A x with A = (k / I) [[2, -1], [-1, 1]].
 */
export const rotorMatrix = (stiffness = 2, inertia = 0.02): Mat2 => {
  const w = stiffness / inertia
  return [
    [2 * w, -w],
    [-w, w],
  ]
}

/**
 * Eigenvalues and eigenvectors of a symmetric 2 x 2 matrix: the frequencies sqrt(lambda) in
 * rad/s, the slower first, and the shapes (1, r) of the two modes.
 */
export function modes(A: Mat2) {
  const [[a, b], [, d]] = A
  const mean = (a + d) / 2
  const spread = Math.hypot((a - d) / 2, b)
  const lambdas = [mean - spread, mean + spread] as const
  return {
    lambdas,
    omegas: [Math.sqrt(lambdas[0]), Math.sqrt(lambdas[1])] as const,
    ratios: [(lambdas[0] - a) / b, (lambdas[1] - a) / b] as const,
  }
}

/** How much of each mode shape (1, r) a start x0 holds: x0 = w1 (1, r1) + w2 (1, r2). */
export function modeWeights(A: Mat2, x0: Vec2): Vec2 {
  const [r1, r2] = modes(A).ratios
  const w2 = (x0[1] - r1 * x0[0]) / (r2 - r1)
  return [x0[0] - w2, w2]
}

/** The two parts of x(t) for x'' = -A x released at rest from x0: each a cosine times a shape. */
export function modeParts(A: Mat2, x0: Vec2, t: number): [Vec2, Vec2] {
  const { omegas, ratios } = modes(A)
  const weights = modeWeights(A, x0)
  return [0, 1].map((i) => {
    const size = weights[i]! * Math.cos(omegas[i]! * t)
    return [size, size * ratios[i]!] as const
  }) as [Vec2, Vec2]
}

/** x(t) = cos(sqrt(A) t) x0, the sum of the two parts. */
export function freeRotors(A: Mat2, x0: Vec2, t: number): Vec2 {
  const [first, second] = modeParts(A, x0, t)
  return [first[0] + second[0], first[1] + second[1]]
}

/** The matrix cos(sqrt(A) t): its columns are the motions from (1, 0) and from (0, 1). */
export function cosSqrt(A: Mat2, t: number): Mat2 {
  const c1 = freeRotors(A, [1, 0], t)
  const c2 = freeRotors(A, [0, 1], t)
  return [
    [c1[0], c2[0]],
    [c1[1], c2[1]],
  ]
}

/**
 * The two rotors when the motor follows a command in parts. A (1, 1) = (k / I) (1, 0), so
 * x - u (1, 1) moves freely after each part: x = sum of share (1 - cos(sqrt(A) (t - t_i))) (1, 1).
 */
export function drivenRotors(A: Mat2, parts: readonly Part[], t: number): Vec2 {
  let x1 = 0
  let x2 = 0
  for (const { share, time } of parts) {
    if (time > t) continue
    const free = freeRotors(A, [1, 1], t - time)
    x1 += share * (1 - free[0])
    x2 += share * (1 - free[1])
  }
  return [x1, x2]
}

/* --------------------------- A jump built from sine waves --------------------------- */

/**
 * A command that jumps between 0 and 1 every second, built from its first n sine waves:
 * 1/2 + (2 / pi) sum sin((2k + 1) pi t) / (2k + 1), k = 0 .. n - 1.
 */
export function squareWaveSum(n: number, t: number) {
  let sum = 0
  for (let k = 0; k < n; k++)
    sum += Math.sin((2 * k + 1) * Math.PI * t) / (2 * k + 1)
  return 0.5 + (2 / Math.PI) * sum
}

/** The sine integral Si(x) from its series, sum (-1)^k x^(2k+1) / ((2k+1) (2k+1)!). */
export function sineIntegral(x: number) {
  let term = x
  let sum = x
  for (let k = 1; k < 60; k++) {
    term *= (-x * x) / (2 * k * (2 * k + 1))
    sum += term / (2 * k + 1)
  }
  return sum
}
