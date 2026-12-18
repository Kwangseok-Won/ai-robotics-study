/** One bootstrap-filter update in a straight 10 m corridor.
 * Equal initial weights, known motion, a range beacon at 5 m and an optional
 * independent measurement of the range to the left wall at 0 m.
 */
export interface CorridorInput {
  u: number
  z: number
  sigma: number
  wall: boolean
  wallRange?: number
  r: number
}

export const corridorStart = [0, 1, 2, 3, 5, 6, 7, 8] as const
export const corridorDefault: CorridorInput = {
  u: 1,
  z: 2,
  sigma: 0.5,
  wall: false,
  r: 0.5,
}

/** Select a reproducible realization of systematic resampling.
 * Each interval is [left, right), so equality skips even a zero-width bin.
 */
export function systematicResample(weights: readonly number[], r: number) {
  if (!(r >= 0 && r < 1)) throw new RangeError("The offset must be in [0, 1)")
  const n = weights.length
  let total = 0
  const cdf = weights.map((w) => {
    if (!(w >= 0)) throw new RangeError("Weights must be nonnegative")
    total += w
    return total
  })
  if (!(total > 0 && Number.isFinite(total)))
    throw new RangeError("Expected positive finite total weight")
  const edges = [0, ...cdf.map((value) => value / total)]
  const counts = weights.map(() => 0)
  let i = 0
  const draws = weights.map((_, j) => {
    // Rounding j + r can otherwise put a draw on the next stratum or at 1.
    const upper = (j + 1) / n
    const threshold = Math.min((j + r) / n, upper * (1 - Number.EPSILON / 2))
    while (i < n - 1 && edges[i + 1]! <= threshold) i++
    counts[i] = counts[i]! + 1
    return { threshold, index: i }
  })
  return { edges, counts, draws }
}

export function corridorUpdate({
  u,
  z,
  sigma,
  wall,
  wallRange = 3,
  r,
}: CorridorInput) {
  if (!(u >= 0 && u <= 2 && z >= 0 && z <= 5 && sigma >= 0.25 && sigma <= 1.5))
    throw new RangeError("Expected u in [0,2], z in [0,5], sigma in [0.25,1.5]")
  if (wall && !(wallRange >= 0 && wallRange <= 10))
    throw new RangeError("Expected wall range in [0,10]")
  const x = corridorStart.map((previous) => previous + u)
  const range = x.map((position) => Math.abs(position - 5))
  // Multiply the likelihoods at the same predicted position, in log space.
  // The common normalizing constants cancel for these fixed sensor errors.
  const logWeights = range.map((distance, i) => {
    const beaconError = (z - distance) / sigma
    const wallError = wall ? (wallRange - x[i]!) / sigma : 0
    return -0.5 * (beaconError * beaconError + wallError * wallError)
  })
  const peak = Math.max(...logWeights)
  const relative = logWeights.map((value) => Math.exp(value - peak))
  const total = relative.reduce((sum, value) => sum + value, 0)
  const weights = relative.map((value) => value / total)
  const mean = weights.reduce((sum, w, i) => sum + w * x[i]!, 0)
  const ess = 1 / weights.reduce((sum, w) => sum + w * w, 0)
  const sample = systematicResample(weights, r)
  const distinct = sample.counts.filter((count) => count > 0).length
  return { x, range, weights, mean, ess, distinct, ...sample }
}
