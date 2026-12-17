/** Joint state [robot x, landmark A, landmark B] in a fixed 1D frame. */
export const slamDefault = {
  z: 3,
  qStd: 0.5,
  rStd: 0.5,
  ignoreCorrelation: false,
}
export type SlamInput = typeof slamDefault

/** The observation is the signed displacement to A. The first sightings of
 * A and B have independent errors with standard deviation 0.5 m each. */
export function slamUpdate({ z, qStd, rStd, ignoreCorrelation }: SlamInput) {
  if (![z, qStd, rStd].every(Number.isFinite) || qStd < 0 || rStd <= 0)
    throw new RangeError("Expected finite inputs, qStd >= 0 and rStd > 0")

  const q = qStd ** 2
  const v = 0.5 ** 2
  const start = 2
  const outbound = start + 3
  const a = start + 4
  const b = outbound + 3
  const prior = [outbound - 3, a, b]
  // x and B contain the same outbound motion error. Removing that term is
  // deliberately incorrect, included only to show why B would stop updating.
  const shared = ignoreCorrelation ? 0 : q
  const priorCovariance = [
    [2 * q, 0, shared],
    [0, v, 0],
    [shared, 0, q + v],
  ]
  // H = [-1, 1, 0]. Evaluate P H^T and H P H^T + R without a matrix inverse.
  const predicted = a - prior[0]!
  const innovation = z - predicted
  const cross = priorCovariance.map((row) => row[1]! - row[0]!)
  const S = cross[1]! - cross[0]! + rStd ** 2
  const gain = cross.map((c) => c / S)
  const mean = prior.map((x, i) => x + gain[i]! * innovation)
  const covariance = priorCovariance.map((row, i) =>
    row.map((p, j) => p - gain[i]! * cross[j]!)
  )
  const variance = covariance.map((row, i) => row[i]!)
  return {
    start,
    outbound,
    a,
    b,
    q,
    v,
    prior,
    priorCovariance,
    predicted,
    innovation,
    S,
    gain,
    mean,
    covariance,
    variance,
  }
}
