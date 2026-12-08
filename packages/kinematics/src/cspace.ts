/**
 * Configuration space (C-space) of a 2R planar arm among disk obstacles, and grid
 * search on it.
 *
 * Modern Robotics (Lynch and Park, May 2017 preprint):
 * - Section 10.2.1.1 and Figure 10.2: the C-space of a 2R arm is a torus, drawn as the
 *   square 0 <= theta1, theta2 < 2 pi whose opposite edges are glued; obstacles A, B
 *   and C break C_free into three connected components.
 * - Section 10.2.4 and Algorithm 10.1: A* search with OPEN, CLOSED, past_cost and
 *   parent; a zero heuristic gives Dijkstra's algorithm, an inflated heuristic
 *   (weight > 1) gives suboptimal A*.
 * - Section 10.4, Figures 10.10 and 10.11: grids with 4- or 8-connected neighbours,
 *   the Manhattan heuristic for axis-aligned motion, and the wavefront planner.
 *
 * Angles are in radians. Grid point (i1, i2) is the configuration
 * (theta1, theta2) = (2 pi i1 / k, 2 pi i2 / k), and its node index is i1 * k + i2.
 */

import type { Vec2 } from "./camera"

/** Grid points per joint: 36 points, 10 degrees apart. */
export const CSPACE_K = 36

export interface TwoLinkArm {
  /** Length of link 1, from the base joint to joint 2. */
  L1: number
  /** Length of link 2, from joint 2 to the tip. */
  L2: number
  /** Each link is a capsule: the segment grown by this radius. */
  linkRadius: number
}

export interface DiskObstacle {
  name: string
  x: number
  y: number
  r: number
}

/** The lessons' arm: two unit links drawn 0.1 thick. */
export const TWO_LINK_ARM: TwoLinkArm = { L1: 1, L2: 1, linkRadius: 0.05 }

/**
 * Three disks in the plane of the arm, named as in Figure 10.2. B and C are close
 * enough for link 1 to touch, so each blocks a band of theta1 for every theta2 (with
 * "wings" where link 2 swings back onto them). A lies beyond the reach of link 1, so
 * only link 2 touches it and its C-obstacle is a slanted patch that crosses the
 * theta2 = 0/360 degree edge. The free grid points form three connected components on
 * the torus (4 neighbours) and five on the square, whose edges are not glued.
 */
export const CSPACE_OBSTACLES: readonly DiskObstacle[] = [
  { name: "A", x: -1.25, y: -1.55, r: 0.3 },
  { name: "B", x: -0.9, y: 0.1, r: 0.2 },
  { name: "C", x: -0.1, y: -0.95, r: 0.2 },
]

export type Connectivity = 4 | 8

export interface GridOptions {
  /** true: the torus (indices wrap mod k); false: the square with free edges. */
  wrap: boolean
  connectivity: Connectivity
}

export type HeuristicKind =
  "zero" | "manhattan" | "euclidean" | "chebyshev" | "octile"

/** A heuristic for A*: a distance formula, or the exact cost-to-go ("exact"). */
export type SearchHeuristic = HeuristicKind | "exact"

export type DistanceMetric = "cityblock" | "chessboard" | "euclidean"

/** Grid points (i1, i2) of the search examples of Lesson 6. */
export interface SearchPreset {
  start: Vec2
  goal: Vec2
}

/**
 * seam: the shortest path crosses the theta2 = 0/360 degree edge (12 steps on the
 * torus, 24 without the edge).
 * near: start and goal 8 steps apart with a wing of B's C-obstacle in between.
 * blocked: start and goal lie in different connected components.
 */
export const CSPACE_PRESETS: Readonly<
  Record<"seam" | "near" | "blocked", SearchPreset>
> = {
  seam: { start: [5, 30], goal: [5, 6] },
  near: { start: [14, 8], goal: [14, 16] },
  blocked: { start: [22, 18], goal: [22, 28] },
}

/** Grid point (i1, i2) shown when the C-space widget opens: (30, 60) degrees. */
export const CSPACE_DEFAULT_CONFIG: Vec2 = [3, 6]

/* --------------------------------- Geometry -------------------------------- */

/** Grid angle 2 pi i / k in radians. */
export function gridAngle(i: number, k: number = CSPACE_K): number {
  return (2 * Math.PI * i) / k
}

/** Joint 2 (the elbow) and the tip of the arm. */
export function twoLinkPoints(
  theta1: number,
  theta2: number,
  arm: TwoLinkArm
): { elbow: Vec2; tip: Vec2 } {
  const elbow: Vec2 = [arm.L1 * Math.cos(theta1), arm.L1 * Math.sin(theta1)]
  const a12 = theta1 + theta2
  const tip: Vec2 = [
    elbow[0] + arm.L2 * Math.cos(a12),
    elbow[1] + arm.L2 * Math.sin(a12),
  ]
  return { elbow, tip }
}

/** Distance from point p to the segment from a to b. */
export function segmentPointDistance(a: Vec2, b: Vec2, p: Vec2): number {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const len2 = dx * dx + dy * dy
  let t = len2 > 0 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2 : 0
  t = Math.max(0, Math.min(1, t))
  const qx = a[0] + t * dx - p[0]
  const qy = a[1] + t * dy - p[1]
  return Math.sqrt(qx * qx + qy * qy)
}

/**
 * Clearance between the arm and a disk: the smaller distance from the disk centre to
 * the two link segments, minus disk.r + arm.linkRadius. Zero or less is a collision.
 */
export function armDiskClearance(
  theta1: number,
  theta2: number,
  arm: TwoLinkArm,
  disk: DiskObstacle
): number {
  const { elbow, tip } = twoLinkPoints(theta1, theta2, arm)
  const c: Vec2 = [disk.x, disk.y]
  const d = Math.min(
    segmentPointDistance([0, 0], elbow, c),
    segmentPointDistance(elbow, tip, c)
  )
  return d - (disk.r + arm.linkRadius)
}

/** True if either link touches the disk (a configuration in its C-obstacle). */
export function armHitsDisk(
  theta1: number,
  theta2: number,
  arm: TwoLinkArm,
  disk: DiskObstacle
): boolean {
  return armDiskClearance(theta1, theta2, arm, disk) <= 0
}

/**
 * Bit n of entry i1 * k + i2 is set when the arm at grid point (i1, i2) touches
 * obstacle n. Entry 0 means the grid point is free.
 */
export function obstacleGrid(
  k: number,
  arm: TwoLinkArm,
  obstacles: readonly DiskObstacle[]
): Uint8Array {
  const grid = new Uint8Array(k * k)
  for (let i1 = 0; i1 < k; i1++) {
    for (let i2 = 0; i2 < k; i2++) {
      let bits = 0
      obstacles.forEach((disk, n) => {
        if (armHitsDisk(gridAngle(i1, k), gridAngle(i2, k), arm, disk)) {
          bits |= 1 << n
        }
      })
      grid[i1 * k + i2] = bits
    }
  }
  return grid
}

/** 1 where the grid point is free, 0 where it lies in a C-obstacle. */
export function freeMask(grid: Uint8Array): Uint8Array {
  return grid.map((bits) => (bits === 0 ? 1 : 0))
}

/* ---------------------------------- Grid ----------------------------------- */

export function gridIndex(
  i1: number,
  i2: number,
  k: number = CSPACE_K
): number {
  return i1 * k + i2
}

export function gridCoords(idx: number, k: number = CSPACE_K): Vec2 {
  return [Math.floor(idx / k), idx % k]
}

/** Steps (d_i1, d_i2) in the order the search visits neighbours. */
export function neighbourSteps(connectivity: Connectivity): Vec2[] {
  const axis: Vec2[] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]
  if (connectivity === 4) return axis
  return [...axis, [1, 1], [1, -1], [-1, 1], [-1, -1]]
}

/** Index of the neighbour of idx by a step, or -1 if the step leaves the square. */
export function stepIndex(
  idx: number,
  step: Vec2,
  k: number,
  wrap: boolean
): number {
  let i1 = Math.floor(idx / k) + step[0]
  let i2 = (idx % k) + step[1]
  if (wrap) {
    i1 = (i1 + k) % k
    i2 = (i2 + k) % k
  } else if (i1 < 0 || i1 >= k || i2 < 0 || i2 >= k) {
    return -1
  }
  return i1 * k + i2
}

/** Cost of a step: 1 along an axis, sqrt(2) diagonally. */
export function stepCost(step: Vec2): number {
  return step[0] !== 0 && step[1] !== 0 ? Math.SQRT2 : 1
}

/** Difference along one axis: |a - b| on the square, the shorter way round on the torus. */
export function gridDelta(
  a: number,
  b: number,
  k: number,
  wrap: boolean
): number {
  const d = Math.abs(a - b)
  return wrap ? Math.min(d, k - d) : d
}

/** Distance formulas for differences d1, d2 >= 0 (in grid steps). */
export function heuristic(kind: HeuristicKind, d1: number, d2: number): number {
  switch (kind) {
    case "zero":
      return 0
    case "manhattan":
      return d1 + d2
    case "euclidean":
      return Math.sqrt(d1 * d1 + d2 * d2)
    case "chebyshev":
      return Math.max(d1, d2)
    case "octile":
      return Math.max(d1, d2) + (Math.SQRT2 - 1) * Math.min(d1, d2)
  }
}

/** Distance between two nodes with a formula, measured on the torus or the square. */
export function gridDistance(
  kind: HeuristicKind,
  a: number,
  b: number,
  k: number,
  wrap: boolean
): number {
  const [a1, a2] = gridCoords(a, k)
  const [b1, b2] = gridCoords(b, k)
  return heuristic(kind, gridDelta(a1, b1, k, wrap), gridDelta(a2, b2, k, wrap))
}

/* ----------------------------- Connected parts ----------------------------- */

export interface Components {
  /** Component of each grid point, -1 on obstacle points. */
  labels: Int32Array
  count: number
  /** Number of grid points in each component. */
  sizes: number[]
}

/**
 * Connected components of the free grid points (flood fill). Labels follow the
 * smallest node index of each component: the component found first is 0.
 */
export function components(
  free: Uint8Array,
  k: number,
  options: GridOptions
): Components {
  const n = k * k
  const labels = new Int32Array(n).fill(-1)
  const sizes: number[] = []
  const steps = neighbourSteps(options.connectivity)
  const stack: number[] = []
  for (let seed = 0; seed < n; seed++) {
    if (!free[seed] || labels[seed] !== -1) continue
    const label = sizes.length
    let size = 0
    labels[seed] = label
    stack.push(seed)
    while (stack.length > 0) {
      const idx = stack.pop()!
      size++
      for (const step of steps) {
        const nbr = stepIndex(idx, step, k, options.wrap)
        if (nbr < 0 || !free[nbr] || labels[nbr] !== -1) continue
        labels[nbr] = label
        stack.push(nbr)
      }
    }
    sizes.push(size)
  }
  return { labels, count: sizes.length, sizes }
}

/* ---------------------------- Priority queue ------------------------------- */

/**
 * Sort key of a cost: the cost in units of 1e-9, rounded. Sums of 1 and sqrt(2) that
 * are equal on paper can differ in the last bit (1 + sqrt(2) + sqrt(2) and
 * sqrt(2) + sqrt(2) + 1), and the rounding makes them tie. Distinct costs on a 36 x 36
 * grid differ by far more than 1e-9.
 */
export function costKey(cost: number): number {
  return Math.floor(cost * 1e9 + 0.5)
}

/** A strictly smaller cost: smaller by more than rounding error. */
export function costLess(a: number, b: number): boolean {
  return a < b - 1e-9
}

/** Binary heap of [key1, key2, idx], smallest first (lexicographic). */
class MinHeap {
  private items: [number, number, number][] = []

  get size(): number {
    return this.items.length
  }

  private static less(
    a: [number, number, number],
    b: [number, number, number]
  ): boolean {
    if (a[0] !== b[0]) return a[0] < b[0]
    if (a[1] !== b[1]) return a[1] < b[1]
    return a[2] < b[2]
  }

  push(item: [number, number, number]): void {
    const items = this.items
    items.push(item)
    let i = items.length - 1
    while (i > 0) {
      const parent = (i - 1) >> 1
      if (!MinHeap.less(items[i]!, items[parent]!)) break
      ;[items[i], items[parent]] = [items[parent]!, items[i]!]
      i = parent
    }
  }

  pop(): [number, number, number] | undefined {
    const items = this.items
    const top = items[0]
    const last = items.pop()
    if (top === undefined || last === undefined || items.length === 0) {
      return top
    }
    items[0] = last
    let i = 0
    for (;;) {
      const l = 2 * i + 1
      const r = l + 1
      let m = i
      if (l < items.length && MinHeap.less(items[l]!, items[m]!)) m = l
      if (r < items.length && MinHeap.less(items[r]!, items[m]!)) m = r
      if (m === i) break
      ;[items[i], items[m]] = [items[m]!, items[i]!]
      i = m
    }
    return top
  }
}

/* --------------------------------- Wavefront ------------------------------- */

/**
 * Exact cost-to-go from every grid point to the goal (Figure 10.11). With 4
 * neighbours every step costs 1 and this is breadth-first search from the goal; with
 * 8 neighbours diagonal steps cost sqrt(2) and this is Dijkstra's algorithm. Obstacle
 * points and points that cannot reach the goal get Infinity.
 */
export function wavefront(
  free: Uint8Array,
  k: number,
  goal: number,
  options: GridOptions
): Float64Array {
  const n = k * k
  const dist = new Float64Array(n).fill(Infinity)
  if (!free[goal]) return dist
  const steps = neighbourSteps(options.connectivity)
  dist[goal] = 0
  if (options.connectivity === 4) {
    const queue = [goal]
    for (let head = 0; head < queue.length; head++) {
      const idx = queue[head]!
      for (const step of steps) {
        const nbr = stepIndex(idx, step, k, options.wrap)
        if (nbr < 0 || !free[nbr] || dist[nbr] !== Infinity) continue
        dist[nbr] = dist[idx]! + 1
        queue.push(nbr)
      }
    }
    return dist
  }
  const done = new Uint8Array(n)
  const heap = new MinHeap()
  heap.push([0, 0, goal])
  while (heap.size > 0) {
    const [, , idx] = heap.pop()!
    if (done[idx]) continue
    done[idx] = 1
    for (const step of steps) {
      const nbr = stepIndex(idx, step, k, options.wrap)
      if (nbr < 0 || !free[nbr] || done[nbr]) continue
      const d = dist[idx]! + stepCost(step)
      if (costLess(d, dist[nbr]!)) {
        dist[nbr] = d
        heap.push([costKey(d), 0, nbr])
      }
    }
  }
  return dist
}

/**
 * Distance transform: the distance from every grid point to the nearest obstacle
 * point (0 on obstacle points). City block: breadth-first search from all obstacle
 * points with 4 neighbours; chessboard: the same with 8 neighbours; Euclidean: the
 * smallest straight-line distance over all obstacle points. Infinity without obstacles.
 */
export function obstacleDistance(
  free: Uint8Array,
  k: number,
  options: { wrap: boolean; metric: DistanceMetric }
): Float64Array {
  const n = k * k
  const dist = new Float64Array(n).fill(Infinity)
  const obstacles: number[] = []
  for (let idx = 0; idx < n; idx++) {
    if (!free[idx]) {
      dist[idx] = 0
      obstacles.push(idx)
    }
  }
  if (options.metric === "euclidean") {
    for (let idx = 0; idx < n; idx++) {
      if (!free[idx]) continue
      for (const o of obstacles) {
        const d = gridDistance("euclidean", idx, o, k, options.wrap)
        if (d < dist[idx]!) dist[idx] = d
      }
    }
    return dist
  }
  const steps = neighbourSteps(options.metric === "cityblock" ? 4 : 8)
  const queue = obstacles
  for (let head = 0; head < queue.length; head++) {
    const idx = queue[head]!
    for (const step of steps) {
      const nbr = stepIndex(idx, step, k, options.wrap)
      if (nbr < 0 || dist[nbr] !== Infinity) continue
      dist[nbr] = dist[idx]! + 1
      queue.push(nbr)
    }
  }
  return dist
}

/* ----------------------------------- A* ------------------------------------ */

export interface AStarOptions extends GridOptions {
  heuristic: SearchHeuristic
  /** Measure the heuristic distance on the torus (default: the same as wrap). */
  heuristicWrap?: boolean
  /** est_total_cost = past_cost + weight * h (default 1). */
  weight?: number
  /** Stop after this many expansions (nodes moved to CLOSED). */
  maxExpansions?: number
  /** Cost-to-go for the "exact" heuristic; computed with wavefront() if absent. */
  exactCostToGo?: Float64Array
}

export interface AStarResult {
  found: boolean
  /** Node indices from start to goal; empty if the goal was not reached. */
  path: number[]
  /** past_cost of the goal; Infinity if the goal was not reached. */
  cost: number
  /** CLOSED in the order the nodes were expanded. */
  expanded: number[]
  /** OPEN when the search stopped, in its sorted order. */
  open: number[]
  pastCost: Float64Array
  parent: Int32Array
}

/** The heuristic h(n) for every node, as A* uses it (before the weight). */
export function heuristicField(
  free: Uint8Array,
  k: number,
  goal: number,
  options: AStarOptions
): Float64Array {
  if (options.heuristic === "exact") {
    return options.exactCostToGo ?? wavefront(free, k, goal, options)
  }
  const h = new Float64Array(k * k)
  const kind = options.heuristic
  const hw = options.heuristicWrap ?? options.wrap
  for (let idx = 0; idx < k * k; idx++) {
    h[idx] = kind === "zero" ? 0 : gridDistance(kind, idx, goal, k, hw)
  }
  return h
}

/**
 * A* search, Algorithm 10.1. OPEN is sorted by est_total_cost = past_cost + weight * h;
 * ties go to the smaller weight * h, then to the smaller node index (costs compared
 * with costKey). The first node of OPEN moves to CLOSED; the search succeeds when that
 * node is the goal. Each free neighbour not in CLOSED whose tentative past cost is
 * strictly smaller than its past_cost (costLess) gets the new cost and parent and is
 * put (or moved) in OPEN. CLOSED nodes are never reopened. A start or goal in
 * collision returns at once without a search.
 */
export function aStar(
  free: Uint8Array,
  k: number,
  start: number,
  goal: number,
  options: AStarOptions
): AStarResult {
  const n = k * k
  const weight = options.weight ?? 1
  const h = heuristicField(free, k, goal, options)
  const wh = (idx: number) => weight * h[idx]!
  const pastCost = new Float64Array(n).fill(Infinity)
  const parent = new Int32Array(n).fill(-1)
  const closed = new Uint8Array(n)
  const expanded: number[] = []
  const steps = neighbourSteps(options.connectivity)
  const heap = new MinHeap()
  const limit = options.maxExpansions ?? Infinity
  let found = false

  const entry = (idx: number): [number, number, number] => [
    costKey(pastCost[idx]! + wh(idx)),
    costKey(wh(idx)),
    idx,
  ]
  if (free[start] && free[goal]) {
    pastCost[start] = 0
    heap.push(entry(start))
  }
  while (heap.size > 0 && expanded.length < limit) {
    const [, , current] = heap.pop()!
    if (closed[current]) continue
    closed[current] = 1
    expanded.push(current)
    if (current === goal) {
      found = true
      break
    }
    for (const step of steps) {
      const nbr = stepIndex(current, step, k, options.wrap)
      if (nbr < 0 || !free[nbr] || closed[nbr]) continue
      const tentative = pastCost[current]! + stepCost(step)
      if (costLess(tentative, pastCost[nbr]!)) {
        pastCost[nbr] = tentative
        parent[nbr] = current
        heap.push(entry(nbr))
      }
    }
  }

  const open: [number, number, number][] = []
  for (let idx = 0; idx < n; idx++) {
    if (!closed[idx] && pastCost[idx]! < Infinity) open.push(entry(idx))
  }
  open.sort((a, b) =>
    a[0] !== b[0]
      ? a[0] < b[0]
        ? -1
        : 1
      : a[1] !== b[1]
        ? a[1] < b[1]
          ? -1
          : 1
        : a[2] - b[2]
  )

  const path: number[] = []
  if (found) {
    for (let idx = goal; idx !== -1; idx = parent[idx]!) path.push(idx)
    path.reverse()
  }
  return {
    found,
    path,
    cost: found ? pastCost[goal]! : Infinity,
    expanded,
    open: open.map((e) => e[2]),
    pastCost,
    parent,
  }
}

export interface AdmissibilityResult {
  /** No node has weight * h(n) above its exact cost-to-go (tolerance 1e-9). */
  admissible: boolean
  /** Largest overestimate weight * h(n) - cost-to-go(n); 0 when admissible. */
  maxExcess: number
  /** Smallest node index with the largest overestimate; null when admissible. */
  worstNode: number | null
  /** Number of nodes with an overestimate. */
  overCount: number
  /** Number of nodes compared: the free points that can reach the goal. */
  checked: number
}

/**
 * Compares weight * h(n) with the exact cost-to-go (wavefront with the same
 * neighbours) at every node that can reach the goal.
 */
export function admissibilityCheck(
  free: Uint8Array,
  k: number,
  goal: number,
  options: Omit<AStarOptions, "maxExpansions">
): AdmissibilityResult {
  const exact = wavefront(free, k, goal, options)
  const h = heuristicField(free, k, goal, { ...options, exactCostToGo: exact })
  const weight = options.weight ?? 1
  let maxExcess = 0
  let worstNode: number | null = null
  let overCount = 0
  let checked = 0
  for (let idx = 0; idx < k * k; idx++) {
    const c = exact[idx]!
    if (c === Infinity) continue
    checked++
    const excess = weight * h[idx]! - c
    if (excess <= 1e-9) continue
    overCount++
    if (excess > maxExcess + 1e-9) {
      maxExcess = excess
      worstNode = idx
    }
  }
  return {
    admissible: overCount === 0,
    maxExcess,
    worstNode,
    overCount,
    checked,
  }
}

export interface ConsistencyResult {
  /**
   * weight * h(goal) = 0 and weight * h(u) <= cost(u, v) + weight * h(v) on every
   * permitted step between free nodes that can reach the goal (tolerance 1e-9).
   */
  consistent: boolean
  /** Number of directed steps (u, v) that break the inequality. */
  violations: number
  /** Largest weight * h(u) - cost(u, v) - weight * h(v); 0 when consistent. */
  maxViolation: number
  /** The step [u, v] with the largest violation (first in node and neighbour order). */
  worstEdge: [number, number] | null
  /** Number of directed steps compared. */
  checked: number
}

/**
 * Checks consistency (the triangle inequality of the heuristic along each step) on
 * the free nodes that can reach the goal, with the neighbours of the search. For A*
 * that never reopens CLOSED nodes, a consistent heuristic guarantees a minimum-cost
 * path; an admissible one alone does not (see graphAStar).
 */
export function consistencyCheck(
  free: Uint8Array,
  k: number,
  goal: number,
  options: Omit<AStarOptions, "maxExpansions">
): ConsistencyResult {
  const exact = wavefront(free, k, goal, options)
  const h = heuristicField(free, k, goal, { ...options, exactCostToGo: exact })
  const weight = options.weight ?? 1
  const steps = neighbourSteps(options.connectivity)
  let violations = 0
  let maxViolation = 0
  let worstEdge: [number, number] | null = null
  let checked = 0
  if (free[goal] && weight * h[goal]! > 1e-9) {
    violations++
    maxViolation = weight * h[goal]!
    worstEdge = [goal, goal]
  }
  for (let u = 0; u < k * k; u++) {
    if (exact[u] === Infinity) continue
    for (const step of steps) {
      const v = stepIndex(u, step, k, options.wrap)
      if (v < 0 || !free[v]) continue
      checked++
      const gap = weight * h[u]! - stepCost(step) - weight * h[v]!
      if (gap <= 1e-9) continue
      violations++
      if (gap > maxViolation + 1e-9) {
        maxViolation = gap
        worstEdge = [u, v]
      }
    }
  }
  return {
    consistent: violations === 0,
    violations,
    maxViolation,
    worstEdge,
    checked,
  }
}

/**
 * Walks downhill on a cost-to-go map (Figure 10.11): from `from`, step to the
 * neighbour with the smallest cost(step) + dist[neighbour] (first in neighbour order
 * on ties) until the goal (dist 0). Returns the nodes from `from` to the goal, or an
 * empty list when `from` cannot reach the goal.
 */
export function downhillPath(
  dist: Float64Array,
  free: Uint8Array,
  k: number,
  from: number,
  options: GridOptions
): number[] {
  if (!free[from] || dist[from] === Infinity) return []
  const steps = neighbourSteps(options.connectivity)
  const path = [from]
  let current = from
  while (dist[current]! > 1e-9 && path.length <= k * k) {
    let best = -1
    let bestValue = Infinity
    for (const step of steps) {
      const nbr = stepIndex(current, step, k, options.wrap)
      if (nbr < 0 || !free[nbr]) continue
      const value = stepCost(step) + dist[nbr]!
      if (costLess(value, bestValue)) {
        bestValue = value
        best = nbr
      }
    }
    if (best < 0) return []
    path.push(best)
    current = best
  }
  return path
}

/** Sum of the step costs along a path of neighbouring grid nodes. */
export function pathCost(path: readonly number[], k: number): number {
  let cost = 0
  for (let i = 0; i + 1 < path.length; i++) {
    const [a1, a2] = gridCoords(path[i]!, k)
    const [b1, b2] = gridCoords(path[i + 1]!, k)
    cost += a1 !== b1 && a2 !== b2 ? Math.SQRT2 : 1
  }
  return cost
}

/* --------------------------- A* on a small graph --------------------------- */

export interface GraphEdge {
  a: number
  b: number
  cost: number
}

export interface GraphSearchResult {
  found: boolean
  path: number[]
  cost: number
  /** Nodes in the order they were taken from OPEN (a reopened node can repeat). */
  expanded: number[]
}

/**
 * Algorithm 10.1 on an undirected graph with nodes 0..n-1. OPEN is sorted by
 * past_cost + h, then h, then the node number. reopen = false follows line 9 of the
 * algorithm: a node in CLOSED is never looked at again. reopen = true moves a CLOSED
 * node back to OPEN when a cheaper path to it is found.
 */
export function graphAStar(
  n: number,
  edges: readonly GraphEdge[],
  h: readonly number[],
  start: number,
  goal: number,
  reopen = false
): GraphSearchResult {
  const nbrs: [number, number][][] = Array.from({ length: n }, () => [])
  for (const e of edges) {
    nbrs[e.a]!.push([e.b, e.cost])
    nbrs[e.b]!.push([e.a, e.cost])
  }
  const past = new Array<number>(n).fill(Infinity)
  const parent = new Array<number>(n).fill(-1)
  const closed = new Array<boolean>(n).fill(false)
  const open = new Set<number>([start])
  const expanded: number[] = []
  past[start] = 0
  let found = false
  while (open.size > 0) {
    let current = -1
    for (const node of open) {
      if (current < 0) {
        current = node
        continue
      }
      const f = past[node]! + h[node]!
      const fc = past[current]! + h[current]!
      if (
        costLess(f, fc) ||
        (!costLess(fc, f) &&
          (costLess(h[node]!, h[current]!) ||
            (!costLess(h[current]!, h[node]!) && node < current)))
      ) {
        current = node
      }
    }
    open.delete(current)
    closed[current] = true
    expanded.push(current)
    if (current === goal) {
      found = true
      break
    }
    for (const [nbr, cost] of nbrs[current]!) {
      if (closed[nbr] && !reopen) continue
      const tentative = past[current]! + cost
      if (costLess(tentative, past[nbr]!)) {
        past[nbr] = tentative
        parent[nbr] = current
        closed[nbr] = false
        open.add(nbr)
      }
    }
  }
  const path: number[] = []
  if (found) {
    for (let node = goal; node !== -1; node = parent[node]!) path.push(node)
    path.reverse()
  }
  return { found, path, cost: found ? past[goal]! : Infinity, expanded }
}

/**
 * The regression graph of the lesson: S = 0, A = 1, B = 2, G = 3 with S-A 6, S-B 3,
 * A-B 2, A-G 2 and h = (0, 0, 4, 0). h never overestimates (the true costs-to-go are
 * 7, 2, 4, 0) but h(B) = 4 > cost(B, A) + h(A) = 2, so it is not consistent.
 */
export const INCONSISTENT_EXAMPLE = {
  names: ["S", "A", "B", "G"],
  edges: [
    { a: 0, b: 1, cost: 6 },
    { a: 0, b: 2, cost: 3 },
    { a: 1, b: 2, cost: 2 },
    { a: 1, b: 3, cost: 2 },
  ] as readonly GraphEdge[],
  h: [0, 0, 4, 0] as readonly number[],
  start: 0,
  goal: 3,
} as const
