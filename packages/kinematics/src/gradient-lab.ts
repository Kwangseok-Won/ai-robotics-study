/** Tangent plane and constant-rate gradient descent for f(x,y) = 4x² + y². */
function value(x: number, y: number) {
  return 4 * x * x + y * y
}

export function atDisplacement(dx: number, dy: number) {
  const h = Math.hypot(dx, dy)
  const x = 1 + dx
  const y = 1 + dy
  const change = 8 * dx + 2 * dy
  return {
    x,
    y,
    h,
    // A zero displacement still has an exact prediction, but no direction.
    unit: h ? ([dx / h, dy / h] as const) : null,
    derivative: h ? change / h : null,
    prediction: 5 + change,
    actual: value(x, y),
    error: value(dx, dy),
  }
}

export const learningRates = [0.1, 0.2, 0.25, 0.3] as const
export type LearningRate = (typeof learningRates)[number]

/** One row per iterate, in the chart's [step, loss, x, y] order. */
export function descent(eta: LearningRate) {
  let x = 1
  let y = 1
  const rows: [number, number, number, number][] = []
  for (let k = 0; k <= 5; k++) {
    rows.push([k, value(x, y), x, y])
    x -= eta * 8 * x
    y -= eta * 2 * y
  }
  return rows
}
