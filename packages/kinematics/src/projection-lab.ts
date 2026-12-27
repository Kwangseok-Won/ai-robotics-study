// Measurement plane of the parallel sensor pair, then VMLS pp. 227–228.
type Pair = readonly [number, number]

export const readings: Pair = [2.1, 1.9]

export function sensorResidual(x: number) {
  const a = x - readings[0],
    b = x - readings[1]
  return { a, b, dot: a + b, squared: a * a + b * b }
}

export function vmlsLoss([u, v]: Pair) {
  return (2 * u - 1) ** 2 + (v - u) ** 2 + (2 * v + 1) ** 2
}

// Relative to (1/3, −1/3) the excess cost is 2(du+dv)² + 3(du−dv)².
export function vmlsContour(excess: number, angle: number): Pair {
  const a = Math.sqrt(excess / 8) * Math.cos(angle)
  const b = Math.sqrt(excess / 12) * Math.sin(angle)
  return [1 / 3 + a + b, -1 / 3 + a - b]
}
