/** Point robot in the plane, between two circular obstacles. */
export type FieldPoint = readonly [number, number]

export const fieldGaps = [0.6, 1.2, 1.8] as const
export const fieldGoalHeights = [-3, -1.5, 0, 1.5, 3] as const
export const fieldRadius = 0.9
export const fieldRange = 1.5
export const fieldGoalX = 8.1
export const fieldCenterX = 4

/** A round obstacle. */
export interface Disk {
  readonly center: FieldPoint
  readonly radius: number
}

/**
 * Quadratic goal potential and obstacle potentials (MR §10.6.1). An obstacle acts up
 * to `range` from its edge. Without a limit (Infinity) its potential is equation
 * (10.3), k / (2 d^2) with k = 0.3.
 */
export function diskField(
  [x, y]: FieldPoint,
  [goalX, goalY]: FieldPoint,
  disks: readonly Disk[],
  range: number = fieldRange
) {
  const dx = goalX - x
  const dy = goalY - y
  const attraction: FieldPoint = [0.2 * dx, 0.2 * dy]
  let potential = 0.1 * (dx * dx + dy * dy)
  let clearance = Infinity
  let rx = 0
  let ry = 0

  for (const { center, radius } of disks) {
    const u = x - center[0]
    const v = y - center[1]
    const fromCenter = Math.hypot(u, v)
    const d = fromCenter - radius
    // Subtracting the center from a boundary point (e.g. 4.9 - 4) can
    // leave a few ulps of apparent clearance at this coordinate scale.
    if (d <= Number.EPSILON * fieldCenterX) {
      throw new RangeError("The field is defined outside the disks.")
    }
    clearance = Math.min(clearance, d)
    if (d >= range) continue

    // The negative radial derivative points along the outward unit normal.
    const excess = 1 / d - 1 / range
    potential += 0.15 * excess ** 2
    const magnitude = (0.3 * excess) / (d * d)
    rx += magnitude * (u / fromCenter)
    ry += magnitude * (v / fromCenter)
  }
  const repulsion: FieldPoint = [rx, ry]
  const force: FieldPoint = [attraction[0] + rx, attraction[1] + ry]
  return { potential, attraction, repulsion, force, clearance }
}

/** The field of the lesson's first exercise: two disks with a gap between them. */
export function potentialAt(q: FieldPoint, gap: number, goalY: number) {
  const height = fieldRadius + gap / 2
  return diskField(
    q,
    [fieldGoalX, goalY],
    [height, -height].map((y) => ({
      center: [fieldCenterX, y],
      radius: fieldRadius,
    }))
  )
}

/** Forward Euler on q' = -grad P for the lesson's discrete settings. */
export function traceField(
  gap: number,
  goalY: number
): {
  points: FieldPoint[]
  status: "goal" | "stalled" | "limit"
} {
  let q: FieldPoint = [1, 0]
  const points = [q]
  for (let step = 0; ; step++) {
    if (Math.hypot(fieldGoalX - q[0], goalY - q[1]) < 0.01) {
      return { points, status: "goal" }
    }
    const { force } = potentialAt(q, gap, goalY)
    if (Math.hypot(...force) < 1e-6) return { points, status: "stalled" }
    if (step === 600) return { points, status: "limit" }
    q = [q[0] + 0.1 * force[0], q[1] + 0.1 * force[1]]
    points.push(q)
  }
}
