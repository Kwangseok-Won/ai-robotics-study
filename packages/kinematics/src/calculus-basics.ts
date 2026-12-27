// Times in seconds, positions in metres, constant acceleration of 2 m/s².
function motionAt(t: number) {
  const x = (t - 1) * (t - 1)
  return { t, x, v: 2 * (t - 1) }
}

/** Sample the same two-second trip exactly and by explicit Euler. */
export function calculusMotion(steps = 4) {
  if (!Number.isInteger(steps) || steps < 1)
    throw new RangeError("Expected a positive integer step count")
  const h = 2 / steps
  let eulerX = 1
  let eulerV = -2
  return Array.from({ length: steps + 1 }, (_, i) => {
    const { t, x, v } = motionAt(i * h)
    const frame = {
      t,
      x,
      v,
      mean: i < steps ? (motionAt((i + 1) * h).x - x) / h : null,
      displacement: x - 1,
      distance: t <= 1 ? 1 - x : 1 + x,
      eulerX,
      eulerV,
    }
    eulerX += h * eulerV
    eulerV += h * 2
    return frame
  })
}

/** Track a fixed mark at zero or one moving at 1 m/s. */
export function calculusLoss(t: number, moving: boolean) {
  const { x, v } = motionAt(t)
  const targetV = moving ? 1 : 0
  const target = t * targetV
  const error = x - target
  const dx = error
  const dr = -error
  return {
    x,
    v,
    target,
    targetV,
    loss: (error * error) / 2,
    dx,
    dr,
    fromX: dx * v,
    fromTarget: dr * targetV,
    rate: dx * v + dr * targetV,
  }
}
