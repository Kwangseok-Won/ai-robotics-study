// All four simultaneous observations have equal mass. Distances are in cm.
export type Pairing = "rising" | "falling" | "ends"
const errorsY = {
  rising: [-2, -2, 2, 2],
  falling: [2, 2, -2, -2],
  ends: [2, -2, -2, 2],
}

export function sensorReadings(
  offset = 0,
  spread = 2,
  pairing: Pairing = "rising"
) {
  if (!Number.isFinite(offset) || !Number.isFinite(spread) || spread <= 0) {
    throw new RangeError("Use a finite offset and a positive half range")
  }
  const x = [-spread, 0, 0, spread].map((e) => 100 + offset + e)
  const y = errorsY[pairing].map((e) => 100 + e)
  const mean = (values: number[]) =>
    values.reduce((a, b) => a + b, 0) / values.length
  const meanX = mean(x)
  const meanY = mean(y)
  const dx = x.map((value) => value - meanX)
  const dy = y.map((value) => value - meanY)
  const varX = mean(dx.map((v) => v * v))
  const varY = mean(dy.map((v) => v * v))
  const products = dx.map((v, i) => v * dy[i]!)
  const covariance = mean(products)
  const correlation = covariance / Math.sqrt(varX * varY)
  const distribution = [...new Set(x)].map((value) => ({
    value,
    probability: x.filter((v) => v === value).length / x.length,
  }))
  return {
    x,
    y,
    meanX,
    meanY,
    varX,
    varY,
    sdX: Math.sqrt(varX),
    products,
    covariance,
    correlation,
    distribution,
  }
}

// A synthetic batch of 1,000 inspections. Integer percentages for the prior
// and multiples of 10% for false alarms keep all four counts integral.
export function alarmCounts(priorPercent: number, falsePercent: number) {
  if (
    !Number.isInteger(priorPercent) ||
    priorPercent < 1 ||
    priorPercent > 99 ||
    !Number.isInteger(falsePercent) ||
    falsePercent < 0 ||
    falsePercent > 100 ||
    falsePercent % 10
  ) {
    throw new RangeError(
      "Use 1 to 99% for the prior and multiples of 10% for false alarms"
    )
  }
  const total = 1000
  const occupied = (total * priorPercent) / 100
  const empty = total - occupied
  const hits = (occupied * 9) / 10
  const falseAlarms = (empty * falsePercent) / 100
  const alarms = hits + falseAlarms
  return {
    total,
    occupied,
    empty,
    hits,
    missed: occupied - hits,
    falseAlarms,
    quiet: empty - falseAlarms,
    alarms,
    posterior: hits / alarms,
  }
}
