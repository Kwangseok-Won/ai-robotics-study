/**
 * What a normally distributed position says about the range to the elevated marker of
 * the Kalman filter lesson, h(x) = sqrt((x - 5)^2 + 1).
 *
 * The curve gives the exact distribution of h(x) by a change of variables. The tangent
 * at the mean, which the EKF uses, gives a normal distribution instead. The figure of
 * the lesson compares the two while the learner widens the distribution of the position.
 */
import { markerRange, normalDensity } from "./kalman-filter"

export interface Moments {
  mean: number
  variance: number
}

/** The marker hangs 1 m above the sensor, so no range is shorter. */
export const LEAST_RANGE = 1

/** The slope of h at x, the Jacobian H of the EKF. */
export function markerSlope(x: number): number {
  return (x - 5) / markerRange(x)
}

/** The tangent of h at `mean`, evaluated at x. */
export function markerTangent(x: number, mean: number): number {
  return markerRange(mean) + markerSlope(mean) * (x - mean)
}

/** Mean and variance of the tangent for a position with this mean and deviation. */
export function tangentMoments(mean: number, sd: number): Moments {
  return {
    mean: markerRange(mean),
    variance: (markerSlope(mean) * sd) ** 2,
  }
}

const REACH = 10
const PER_SD = 20

/**
 * Mean and variance of h(x) for the same position, by the trapezoidal rule. The
 * integrand is smooth and vanishes at 10 standard deviations, where this rule converges
 * exponentially: 20 points per standard deviation leave only rounding error.
 */
export function curveMoments(mean: number, sd: number): Moments {
  const nodes = Array.from({ length: 2 * REACH * PER_SD + 1 }, (_, i) => {
    const z = (i - REACH * PER_SD) / PER_SD
    return {
      y: markerRange(mean + sd * z),
      p: normalDensity(z, 0, 1) / PER_SD,
    }
  })
  const average = nodes.reduce((sum, { y, p }) => sum + p * y, 0)
  return {
    mean: average,
    variance: nodes.reduce((sum, { y, p }) => sum + p * (y - average) ** 2, 0),
  }
}

/**
 * Probability density of h(x) at the point of the curve that lies `offset` > 0 metres
 * to either side of the marker. Two positions, 5 - offset and 5 + offset, have this
 * range y, so their densities add, each times |dx/dy| = y / offset. Next to the marker
 * the curve is level, many positions share almost one range, and the density has no
 * upper limit although the area under it stays 1.
 */
export function curveDensity(offset: number, mean: number, sd: number): number {
  const variance = sd ** 2
  return (
    (markerRange(5 + offset) / offset) *
    (normalDensity(5 - offset, mean, variance) +
      normalDensity(5 + offset, mean, variance))
  )
}

/**
 * Probability that a normal variable is below `limit`, by Marsaglia's series
 * (https://doi.org/10.18637/jss.v011.i04), accurate to about 1e-15. A variance of 0
 * puts everything on the mean.
 */
export function normalBelow(
  limit: number,
  { mean, variance }: Moments
): number {
  if (variance === 0) return mean < limit ? 1 : 0
  const z = (limit - mean) / Math.sqrt(variance)
  if (Math.abs(z) > 8) return z < 0 ? 0 : 1
  let term = z
  let sum = z
  for (let i = 3; sum + term !== sum; i += 2) {
    term *= (z * z) / i
    sum += term
  }
  return 0.5 + sum * normalDensity(z, 0, 1)
}
