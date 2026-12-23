/**
 * Angles that a robot computes from sensor values: the tilt from an accelerometer (arcsin of
 * one axis, atan2 of two), the direction of travel from two position fixes, and the mean of
 * several directions. Each part asks how far a small error of the values turns the angle.
 * Angles in radians unless a name says degrees; accelerations in units of g unless a comment
 * says m/s^2.
 */

export const DEG = Math.PI / 180
/** Standard gravity that the lesson uses, in m/s^2. */
export const G = 9.81

export type Vec2 = readonly [number, number]
export type Vec3 = readonly [number, number, number]

/** An angle moved into (-pi, pi]. */
export function wrap(angle: number): number {
  const turned = angle - 2 * Math.PI * Math.round(angle / (2 * Math.PI))
  return turned <= -Math.PI ? turned + 2 * Math.PI : turned
}

/**
 * Degrees moved into (-180, 180]. Whole degrees stay whole, and a value that misses the
 * border -180 by rounding only (less than 1e-9) is reported as 180.
 */
export function wrapDegrees(degrees: number): number {
  const turned = degrees - 360 * Math.round(degrees / 360)
  return turned <= -180 + 1e-9 ? turned + 360 : turned
}

/* ------------------------- Tilt from an accelerometer ------------------------- */

export type TiltFormula = "arcsin" | "atan2"

/**
 * What an accelerometer on a body tilted by `tilt` reads at rest, in g: `along` the body
 * a_x = sin(tilt), `across` it a_z = cos(tilt). `error` is added to the axis along the body.
 */
export function tiltReading(tilt: number, error = 0) {
  return { along: Math.sin(tilt) + error, across: Math.cos(tilt) }
}

/** theta = arcsin(a_x / g). null when the reading is larger than 1 g: no angle has that sine. */
export function tiltFromOneAxis(along: number): number | null {
  return Math.abs(along) <= 1 ? Math.asin(along) : null
}

/** theta = atan2(a_x, a_z): the direction of the measured arrow, whatever its length. */
export function tiltFromTwoAxes(along: number, across: number): number {
  return Math.atan2(along, across)
}

/** The tilt that a formula computes from a reading with an error, and how far it is off. */
export function tiltEstimate(
  tilt: number,
  error: number,
  formula: TiltFormula
) {
  const { along, across } = tiltReading(tilt, error)
  const estimate =
    formula === "arcsin"
      ? tiltFromOneAxis(along)
      : tiltFromTwoAxes(along, across)
  return {
    along,
    across,
    estimate,
    off: estimate === null ? null : estimate - tilt,
  }
}

/** d(arcsin x)/dx at x = sin(tilt): 1 / sqrt(1 - x^2) = 1 / cos(tilt). */
export function arcsinSlope(tilt: number): number {
  return 1 / Math.cos(tilt)
}

/**
 * The tilt from one axis when the sensor multiplies every value by `gain` (1.01 for 1 % too
 * much). atan2 of two axes with the same gain returns the true tilt, because the ratio cancels it.
 */
export function tiltWithGain(tilt: number, gain: number): number | null {
  return tiltFromOneAxis(gain * Math.sin(tilt))
}

/** arccos(1 - e) and 90 degrees - arcsin(1 - e), which is nearly sqrt(2 e) for a small e. */
export function angleFromEnd(e: number): number {
  return Math.acos(1 - e)
}

/** The square-root rule for the end of the range: sqrt(2 e). */
export function endRule(e: number): number {
  return Math.sqrt(2 * e)
}

/** The smallest angle whose cosine single precision can tell from 1: arccos(1 - 2^-24). */
export function smallestAngleFromCosine32(): number {
  const below = Math.fround(1 - 2 ** -24)
  return Math.acos(below)
}

/**
 * The most that an error of size `error` in any direction can turn an arrow of length
 * `length`: arcsin(error / length). null when the error is as long as the arrow, because
 * then every direction is possible.
 */
export function largestTurn(error: number, length: number): number | null {
  return error < length ? Math.asin(error / length) : null
}

/**
 * The reading in m/s^2 of the same sensor while its carrier accelerates horizontally by
 * `acceleration` (m/s^2, positive towards the side to which the body's x axis leans):
 * a_x = g sin(tilt) + a cos(tilt), a_z = g cos(tilt) - a sin(tilt).
 */
export function movingReading(tilt: number, acceleration: number) {
  return {
    along: G * Math.sin(tilt) + acceleration * Math.cos(tilt),
    across: G * Math.cos(tilt) - acceleration * Math.sin(tilt),
  }
}

/* ------------------------- Three axes: roll and pitch ------------------------- */

type Matrix3 = readonly [Vec3, Vec3, Vec3]

/**
 * The orientation R = Rz(yaw) Ry(-pitch) Rx(roll) of a body: its columns are the body's x,
 * y and z axes in the world (x east, y north, z up). A positive pitch lifts the nose.
 */
export function bodyFrame(roll: number, pitch: number, yaw: number): Matrix3 {
  const [cr, sr] = [Math.cos(roll), Math.sin(roll)]
  const [cp, sp] = [Math.cos(pitch), Math.sin(pitch)]
  const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)]
  return [
    [cy * cp, -sy * cr - cy * sp * sr, sy * sr - cy * sp * cr],
    [sy * cp, cy * cr - sy * sp * sr, -cy * sr - sy * sp * cr],
    [sp, cp * sr, cp * cr],
  ]
}

/**
 * What the accelerometer of that body reads at rest, in g: R^T (0, 0, 1), the third row of R.
 * It is (sin p, sin r cos p, cos r cos p) and does not contain the yaw.
 */
export function restReading(roll: number, pitch: number, yaw = 0): Vec3 {
  return bodyFrame(roll, pitch, yaw)[2]
}

/** pitch = atan2(a_x, sqrt(a_y^2 + a_z^2)) and roll = atan2(a_y, a_z). */
export function rollAndPitch([ax, ay, az]: Vec3) {
  return {
    roll: Math.atan2(ay, az),
    pitch: Math.atan2(ax, Math.hypot(ay, az)),
  }
}

/**
 * How far an error of `error` g can turn the roll: the arrow (a_y, a_z) that carries the roll
 * is only cos(pitch) long. null when the error is as long as that arrow.
 */
export function rollBand(pitch: number, error: number): number | null {
  return largestTurn(error, Math.cos(pitch))
}

/* ------------------------- Direction from two position fixes ------------------------- */

/** The direction of travel from the step (dx east, dy north): atan2(dy, dx), from east, ccw. */
export function travelDirection(dx: number, dy: number): number {
  return Math.atan2(dy, dx)
}

/** The same step as a compass course in [0, 2 pi): from north, clockwise, atan2(dx, dy). */
export function compassCourse(dx: number, dy: number): number {
  const course = Math.atan2(dx, dy)
  return course < 0 ? course + 2 * Math.PI : course
}

/** arctan(dy / dx), which forgets the signs of the two parts. */
export function arctanOfRatio(dx: number, dy: number): number {
  return Math.atan(dy / dx)
}

/** The complementary error function to full double precision. */
export function erfc(x: number): number {
  if (x < 0) return 2 - erfc(-x)
  if (x < 1) {
    // erf x = 2/sqrt(pi) sum (-1)^n x^(2n+1) / (n! (2n+1))
    let term = x
    let sum = x
    for (let n = 1; n < 200; n++) {
      term *= (-x * x) / n
      const add = term / (2 * n + 1)
      sum += add
      if (Math.abs(add) < 1e-17 * Math.abs(sum)) break
    }
    return 1 - (2 / Math.sqrt(Math.PI)) * sum
  }
  // Continued fraction erfc x = exp(-x^2)/sqrt(pi) / (x + (1/2)/(x + 1/(x + (3/2)/(x + ...)))).
  let tail = 0
  for (let k = 400; k >= 1; k--) tail = k / 2 / (x + tail)
  return Math.exp(-x * x) / Math.sqrt(Math.PI) / (x + tail)
}

/** The standard normal distribution function. */
export function normalCdf(x: number): number {
  return 0.5 * erfc(-x / Math.SQRT2)
}

/**
 * The standard deviation per axis of a round Gaussian whose circle of radius `radius` holds
 * the share `probability` of all fixes: P(r < R) = 1 - exp(-R^2 / (2 sigma^2)).
 */
export function sigmaFromRadius(radius: number, probability: number): number {
  return radius / Math.sqrt(-2 * Math.log(1 - probability))
}

/** The radius that holds the share `probability`, in units of sigma (2.4477 for 95 %). */
export function radiusInSigmas(probability: number): number {
  return Math.sqrt(-2 * Math.log(1 - probability))
}

/**
 * The density of the direction error phi when the step of length d gets a round Gaussian
 * error with the standard deviation s per axis (kappa = d / s):
 * p(phi) = exp(-kappa^2/2)/(2 pi)
 *        + kappa cos(phi)/sqrt(2 pi) Phi(kappa cos(phi)) exp(-kappa^2 sin^2(phi)/2).
 */
export function directionErrorDensity(phi: number, kappa: number): number {
  const c = kappa * Math.cos(phi)
  const s = kappa * Math.sin(phi)
  return (
    Math.exp((-kappa * kappa) / 2) / (2 * Math.PI) +
    (c / Math.sqrt(2 * Math.PI)) * normalCdf(c) * Math.exp((-s * s) / 2)
  )
}

function simpson(f: (x: number) => number, a: number, b: number, n: number) {
  const h = (b - a) / n
  let sum = f(a) + f(b)
  for (let i = 1; i < n; i++) sum += (i % 2 === 1 ? 4 : 2) * f(a + i * h)
  return (sum * h) / 3
}

/**
 * The root mean square of the direction error in radians when both fixes have the standard
 * deviation `sigma` per axis and lie `distance` apart. The difference of the two fixes has
 * the standard deviation sqrt(2) sigma per axis. The integral of phi^2 p(phi) over (-pi, pi)
 * is taken with Simpson's rule, finely around the peak and coarsely outside it.
 */
export function directionSpread(distance: number, sigma: number): number {
  const kappa = distance / (Math.SQRT2 * sigma)
  const f = (phi: number) => phi * phi * directionErrorDensity(phi, kappa)
  const peak = Math.min(Math.PI, 12 / kappa)
  let half = simpson(f, 0, peak, 4000)
  if (peak < Math.PI) half += simpson(f, peak, Math.PI, 2000)
  return Math.sqrt(2 * half)
}

/** The chance that the computed direction points backwards: Phi(-d / (sqrt(2) sigma)). */
export function backwardsShare(distance: number, sigma: number): number {
  return normalCdf(-distance / (Math.SQRT2 * sigma))
}

/** The rule for a long step: the error across the arrow over its length, sqrt(2) sigma / d. */
export function directionRule(distance: number, sigma: number): number {
  return (Math.SQRT2 * sigma) / distance
}

/** The root mean square of a direction that is drawn at random from (-pi, pi]: pi / sqrt(3). */
export const RANDOM_DIRECTION_SPREAD = Math.PI / Math.sqrt(3)

/** The step that the robot of the lesson really drives: 3 west for every 4 north. */
export const TRAVEL: Vec2 = [-0.6, 0.8]
/** How many pairs of fixes the widget draws. */
export const PAIRS = 200

/** mulberry32: a small seeded generator, so that the same picture appears on every visit. */
function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * PAIRS rows of four standard normal numbers (Box-Muller): the east and north errors of the
 * first and of the second fix in units of sigma.
 */
export const FIX_NOISE: readonly (readonly [number, number, number, number])[] =
  (() => {
    const uniform = seeded(86)
    const normalPair = (): [number, number] => {
      const radius = Math.sqrt(-2 * Math.log(1 - uniform()))
      const angle = 2 * Math.PI * uniform()
      return [radius * Math.cos(angle), radius * Math.sin(angle)]
    }
    return Array.from({ length: PAIRS }, () => {
      const [a, b] = normalPair()
      const [c, d] = normalPair()
      return [a, b, c, d] as const
    })
  })()

/**
 * The directions that the PAIRS noisy pairs of fixes give for a step of `distance` metres
 * along TRAVEL, and the error of each against the true direction, wrapped into (-pi, pi].
 */
export function sampledDirections(distance: number, sigma: number) {
  const truth = travelDirection(TRAVEL[0], TRAVEL[1])
  return FIX_NOISE.map(([e1, n1, e2, n2]) => {
    const dx = distance * TRAVEL[0] + sigma * (e2 - e1)
    const dy = distance * TRAVEL[1] + sigma * (n2 - n1)
    const direction = travelDirection(dx, dy)
    const off = wrap(direction - truth)
    return { direction, off, backwards: Math.abs(off) > Math.PI / 2 }
  })
}

/* ------------------------- The mean of several directions ------------------------- */

/**
 * Four readings in degrees around the true direction `h`, spread by `s`:
 * h + s (-1, -1/3, 1/3, 1), each reported in (-180, 180].
 */
export function spreadReadings(h: number, s: number): number[] {
  return [-1, -1 / 3, 1 / 3, 1].map((part) =>
    wrapDegrees(h + Math.round(s * part * 1e9) / 1e9)
  )
}

/** The mean of the numbers, in degrees. */
export function numberMean(readings: readonly number[]): number {
  return readings.reduce((sum, value) => sum + value, 0) / readings.length
}

/**
 * The mean of the unit arrows (cos, sin) of the readings in degrees: its two parts, its
 * length R and its direction atan2(sin part, cos part) in degrees in (-180, 180]. Parts
 * below 1e-12 count as 0, and the direction is null when the arrows cancel (R < 1e-9).
 */
export function arrowMean(readings: readonly number[]) {
  const tidy = (value: number) => (Math.abs(value) < 1e-12 ? 0 : value)
  const n = readings.length
  const cos = tidy(readings.reduce((sum, a) => sum + Math.cos(a * DEG), 0) / n)
  const sin = tidy(readings.reduce((sum, a) => sum + Math.sin(a * DEG), 0) / n)
  const length = Math.hypot(cos, sin)
  return {
    cos,
    sin,
    length,
    direction: length < 1e-9 ? null : wrapDegrees(Math.atan2(sin, cos) / DEG),
  }
}

/** The shortest turn in degrees that leads from the direction `from` to `to`, in (-180, 180]. */
export function shortestTurn(from: number, to: number): number {
  return wrapDegrees(to - from)
}

/* ------------------------- Why derivatives use radians ------------------------- */

/** sin(d degrees) / d, which tends to pi / 180 and not to 1 as d shrinks. */
export function sineOverDegrees(d: number): number {
  return Math.sin(d * DEG) / d
}

/** The tip of a planar arm with two links (Modern Robotics, equation (5.1) before it is differentiated). */
export function armTip(l1: number, l2: number, t1: number, t2: number): Vec2 {
  return [
    l1 * Math.cos(t1) + l2 * Math.cos(t1 + t2),
    l1 * Math.sin(t1) + l2 * Math.sin(t1 + t2),
  ]
}

/** The first column of its Jacobian: the velocity of the tip per rad/s of joint 1. */
export function armFirstColumn(
  l1: number,
  l2: number,
  t1: number,
  t2: number
): Vec2 {
  return [
    -l1 * Math.sin(t1) - l2 * Math.sin(t1 + t2),
    l1 * Math.cos(t1) + l2 * Math.cos(t1 + t2),
  ]
}
