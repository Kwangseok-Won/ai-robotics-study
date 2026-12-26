/** Metres, seconds and a right-handed xy plane. */
export function velocity(a: number, b: number, x: number, y: number) {
  return [a * x - b * y, b * x + a * y] as const
}

// The four robots start at the four cardinal points of the unit circle.
// Scaling and rotation commute, so only the first trajectory is needed.
export function formation(a: number, b: number, t: number) {
  const radius = Math.exp(a * t)
  const angle = b * t
  const x = radius * Math.cos(angle)
  const y = radius * Math.sin(angle)
  const points = [
    [x, y],
    [-y, x],
    [-x, -y],
    [y, -x],
  ] as const
  return {
    points,
    x,
    y,
    area: 2 * radius * radius,
    angle,
    div: 2 * a,
    curl: 2 * b,
  }
}

export function formationTable(a: number, b: number) {
  return Array.from({ length: 101 }, (_, index) => {
    const t = index / 100
    const { area, x, y, angle } = formation(a, b, t)
    return [t, area, x, y, angle]
  })
}
