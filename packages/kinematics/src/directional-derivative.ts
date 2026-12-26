/** A sensor on a flat floor. Positions are in metres and readings in °C. */
export type Vec2 = readonly [number, number]
export const START: Vec2 = [1, 1]

export function temperature([x, y]: Vec2): number {
  return 20 + x * x + 2 * y * y
}

export function gradient([x, y]: Vec2): Vec2 {
  return [2 * x, 4 * y]
}

export function normalizeDirection([x, y]: Vec2): Vec2 | null {
  const length = Math.hypot(x, y)
  return length === 0 ? null : [x / length, y / length]
}

/** Dot product with the gradient at START. A unit input gives °C/m, velocity gives °C/s. */
export function slope([x, y]: Vec2): number {
  const [a, b] = gradient(START)
  return a * x + b * y
}

export function advance([x, y]: Vec2, [ux, uy]: Vec2, h: number): Vec2 {
  return [x + h * ux, y + h * uy]
}

/** Angles with each positive axis, both in [0,180] degrees. */
export function directionAngles([x, y]: Vec2): Vec2 {
  return [(Math.acos(x) * 180) / Math.PI, (Math.acos(y) * 180) / Math.PI]
}

export function atAngle(degrees: number): Vec2 {
  const r = (degrees * Math.PI) / 180
  return [Math.cos(r), Math.sin(r)]
}

/** Exact unit directions for the example, level curve and principal axes. */
export const bearings = {
  example: normalizeDirection([3, 4])!,
  tangent: normalizeDirection([-2, 1])!,
  up: normalizeDirection(gradient(START))!,
  down: normalizeDirection([-1, -2])!,
  east: [1, 0],
  north: [0, 1],
} as const satisfies Record<string, Vec2>

export function sampleStep(u: Vec2, h: number) {
  if (!(h > 0)) throw new RangeError("The sample spacing must be positive")
  const start = temperature(START)
  const derivative = slope(u)
  const next = advance(START, u, h)
  const after = temperature(next)
  const before = temperature(advance(START, u, -h))
  const forward = (after - start) / h
  return {
    next,
    after,
    before,
    derivative,
    forward,
    central: (after - before) / (2 * h),
    predicted: start + h * derivative,
    error: forward - derivative,
  }
}

export function slopeTable(u: Vec2) {
  return Array.from({ length: 100 }, (_, i) => {
    const h = (i + 1) / 100
    const s = sampleStep(u, h)
    return [h, s.forward, s.derivative, s.central, s.error, s.after]
  })
}
