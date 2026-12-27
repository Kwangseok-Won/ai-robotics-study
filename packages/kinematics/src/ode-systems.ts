// Charnley, Example 2.4.1. The extra constant force shifts the equilibrium.
// SI units: m = 2 kg, k = 8 N/m, initial position = 0.5 m.
export function springState(
  time: number,
  initialVelocity: number,
  force: number
) {
  const center = force / 8
  const offset = 0.5 - center
  const cos = Math.cos(2 * time)
  const sin = Math.sin(2 * time)
  const x = center + offset * cos + (initialVelocity / 2) * sin
  const v = -2 * offset * sin + initialVelocity * cos
  return { x, v, a: force / 2 - 4 * x, center }
}

// In the second view the independent variable is s = 2t and the
// coordinates are X = x - center and Y = -v/2, measured in SI units.
export function springField(
  x: number,
  y: number,
  force: number,
  normalized: boolean
) {
  return normalized ? ([-y, x] as const) : ([y, force / 2 - 4 * x] as const)
}
