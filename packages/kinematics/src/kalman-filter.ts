/** One scalar position update. Each experiment starts from N(3, 0.8²). */
export const kalmanDefault = { u: 1, qStd: 0.6, z: 3, rStd: 0.5 }
export type KalmanInput = typeof kalmanDefault

export function markerRange(x: number) {
  return Math.hypot(x - 5, 1)
}

export function normalDensity(x: number, mean: number, variance: number) {
  return (
    Math.exp(-((x - mean) ** 2) / (2 * variance)) /
    Math.sqrt(2 * Math.PI * variance)
  )
}

/** The two sensors define separate experiments, never two sequential updates. */
export function kalmanUpdate({ u, qStd, z, rStd }: KalmanInput) {
  if (![u, qStd, z, rStd].every(Number.isFinite) || qStd < 0 || rStd <= 0) {
    throw new RangeError("Expected finite inputs, qStd >= 0 and rStd > 0")
  }
  const mu = 3 + u
  const P = 0.8 ** 2 + qStd ** 2
  const R = rStd ** 2

  // C = covariance of position and predicted observation. S includes sensor noise.
  function correct(predicted: number, C: number, S: number) {
    const gain = C / S
    return {
      predicted,
      C,
      S,
      gain,
      mean: mu + gain * (z - predicted),
      variance: P - gain * C,
    }
  }
  const kf = correct(mu, P, P + R)
  const H = (mu - 5) / markerRange(mu)
  const ekf = correct(markerRange(mu), P * H, P * H ** 2 + R)

  // Scalar scaled unscented transform with alpha = 1, beta = 2, kappa = 0.
  // Redraw after prediction so these points already contain motion variance.
  const spread = Math.sqrt(P)
  const points = [mu, mu - spread, mu + spread].map((x) => ({
    x,
    y: markerRange(x),
  }))
  const wm = [0, 0.5, 0.5]
  const wc = [2, 0.5, 0.5]
  const predicted = points.reduce((sum, p, i) => sum + wm[i]! * p.y, 0)
  const C = points.reduce(
    (sum, p, i) => sum + wc[i]! * (p.x - mu) * (p.y - predicted),
    0
  )
  const S = points.reduce(
    (sum, p, i) => sum + wc[i]! * (p.y - predicted) ** 2,
    R
  )
  const ukf = correct(predicted, C, S)
  return { mu, P, R, H, points, kf, ekf, ukf }
}
