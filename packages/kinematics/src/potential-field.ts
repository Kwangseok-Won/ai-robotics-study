/** Point robot in the plane, between two circular obstacles. */
export type FieldPoint = readonly [number, number]

export const fieldGaps = [0.6, 1.2, 1.8] as const
export const fieldGoalHeights = [-3, -1.5, 0, 1.5, 3] as const
export const fieldRadius = 0.9
export const fieldRange = 1.5
export const fieldGoalX = 8.1
export const fieldCenterX = 4

/** Quadratic goal potential and finite-range obstacle potentials (MR §10.6.1). */
export function potentialAt([x, y]: FieldPoint, gap: number, goalY: number) {
  const dx = fieldGoalX - x
  const dy = goalY - y
  const attraction: FieldPoint = [0.2 * dx, 0.2 * dy]
  let potential = 0.1 * (dx * dx + dy * dy)
  let clearance = Infinity
  let rx = 0
  let ry = 0

  const height = fieldRadius + gap / 2
  for (const cy of [height, -height]) {
    const u = x - fieldCenterX
    const v = y - cy
    const radius = Math.hypot(u, v)
    const d = radius - fieldRadius
    // Subtracting the center from a boundary point (e.g. 4.9 - 4) can
    // leave a few ulps of apparent clearance at this coordinate scale.
    if (d <= Number.EPSILON * fieldCenterX) {
      throw new RangeError("The field is defined outside both disks.")
    }
    clearance = Math.min(clearance, d)
    if (d >= fieldRange) continue

    // The negative radial derivative points along the outward unit normal.
    const excess = 1 / d - 1 / fieldRange
    potential += 0.15 * excess ** 2
    const magnitude = (0.3 * excess) / (d * d)
    rx += magnitude * (u / radius)
    ry += magnitude * (v / radius)
  }
  const repulsion: FieldPoint = [rx, ry]
  const force: FieldPoint = [attraction[0] + rx, attraction[1] + ry]
  return { potential, attraction, repulsion, force, clearance }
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
