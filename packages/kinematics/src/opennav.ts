// Metres in the map frame, pixels in the synthetic overhead image.
// Only the orthographic, axis-aligned camera in this lesson has this inverse.
type XY = [number, number]
export type ImageBox = [number, number, number, number]
export const warehouseBoxes: Record<"shelf" | "cart", ImageBox> = {
  shelf: [400, 200, 600, 500],
  cart: [400, 100, 500, 200],
}

export function overheadToMap(u: number, v: number): XY {
  return [u / 100, (700 - v) / 100]
}

export function boxCells([left, top, right, bottom]: ImageBox) {
  const [x0, y0] = overheadToMap(left, bottom)
  const [x1, y1] = overheadToMap(right, top)
  const cells: XY[] = []
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 10; i++) {
      if (i + 0.5 >= x0 && i + 0.5 < x1 && j + 0.5 >= y0 && j + 0.5 < y1)
        cells.push([i, j])
    }
  return cells
}

export const shelfCells = boxCells(warehouseBoxes.shelf)
export const cartCells = boxCells(warehouseBoxes.cart)

// A four-neighbour shortest path between cell centres, not the Nav2 planner.
// The equal edge costs let us use a FIFO queue. Tie-break east, then north.
export function warehousePath(cart: boolean): XY[] {
  const blocked = new Set(
    [...shelfCells, ...(cart ? cartCells : [])].map(([i, j]) => j * 10 + i)
  )
  const start = 41,
    goal = 48
  const queue = [start]
  const parent = new Map([[start, -1]])
  for (const id of queue) {
    if (id === goal) break
    const i = id % 10,
      j = Math.floor(id / 10)
    for (const [x, y] of [
      [i + 1, j],
      [i, j + 1],
      [i - 1, j],
      [i, j - 1],
    ] as const) {
      const next = 10 * y + x
      if (
        x < 0 ||
        x >= 10 ||
        y < 0 ||
        y >= 7 ||
        blocked.has(next) ||
        parent.has(next)
      )
        continue
      parent.set(next, id)
      queue.push(next)
    }
  }
  const path: XY[] = []
  if (!parent.has(goal)) return path
  for (let id = goal; id !== -1; id = parent.get(id)!) {
    path.push([(id % 10) + 0.5, Math.floor(id / 10) + 0.5])
  }
  return path.reverse()
}

export function warehouseCloud() {
  const points: [number, number, number][] = []
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 10; i++) {
      const matches = ([u, v]: XY) => u === i && v === j
      const z = shelfCells.some(matches)
        ? 1.5
        : cartCells.some(matches)
          ? 0.75
          : 0
      if (z === 0) points.push([i + 0.5, j + 0.5, z])
      else
        for (const dx of [0.25, 0.75])
          for (const dy of [0.25, 0.75]) points.push([i + dx, j + dy, z])
    }
  return points
}

// Two illustrative persistence policies for a missed observation.
// Expiry alone does not prove that the cart moved.
export const observations = {
  now: { age: 0, persist: true },
  recent: { age: 1, persist: true },
  missing: { age: 1, persist: false },
  expired: { age: 3, persist: true },
} as const
export type Observation = keyof typeof observations
export function warehousePlan(mode: Observation) {
  const { age, persist } = observations[mode]
  const retained = age === 0 || (persist && age < 3)
  return { retained, age, path: warehousePath(retained) }
}

// Centre lines in the 3 m by 6 m zone in coverage_goal.yaml.
// Each of the three teaching widths tiles this zone without a remainder.
export function warehouseSwaths(width: 0.5 | 1 | 1.5) {
  return Array.from({ length: 3 / width }, (_, i) => 0.5 + width * (i + 0.5))
}
