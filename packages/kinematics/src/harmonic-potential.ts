/**
 * Maps without local minima on a grid of square cells (lesson harmonic-potential).
 *
 * A map is a table with one number for each cell. The robot always steps to the lowest
 * neighbour. Four ways to fill the table are compared on the same walls:
 *
 *   - pull and push: the potential of Modern Robotics 10.6.1 with a limited range,
 *   - mean of the neighbours: walls 1, goal 0, each free cell the mean of its four
 *     neighbours, which is Laplace's equation on a grid (Connolly and Grupen 1992),
 *   - steps: the wavefront numbers of Modern Robotics 10.6.2,
 *   - distance: the first-order update for the eikonal equation |grad T| = 1.
 *
 * Cells are counted from the lower left corner, x to the right and y upwards.
 */

/* --------------------------------- The map --------------------------------- */

export type Cell = readonly [number, number]

export interface GridMap {
  /** Cells along one side. */
  readonly size: number
  /** 1 for a wall cell, row after row. */
  readonly wall: Uint8Array
  readonly goal: Cell
  readonly start: Cell
}

export const SIZE = 40
/** Metres along one cell in the MuJoCo lab and the 3D view. */
export const CELL = 0.25

/** The four neighbours in the order in which ties are decided: east, west, north, south. */
export const NEIGHBOURS: readonly Cell[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]

const DIAGONALS: readonly Cell[] = [
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
]

export const cellIndex = (map: GridMap, [x, y]: Cell) => y * map.size + x

export const cellAt = (map: GridMap, index: number): Cell => [
  index % map.size,
  Math.floor(index / map.size),
]

export const isWall = (map: GridMap, cell: Cell) =>
  map.wall[cellIndex(map, cell)] === 1

/**
 * A room of 40 x 40 cells with a wall around it and a U of wall cells. The open side of
 * the U faces west, the robot starts inside it and the goal lies behind its closed side.
 */
export function uRoom(): GridMap {
  const size = SIZE
  const wall = new Uint8Array(size * size)
  const set = (x: number, y: number) => {
    wall[y * size + x] = 1
  }
  for (let i = 0; i < size; i++) {
    set(i, 0)
    set(i, size - 1)
    set(0, i)
    set(size - 1, i)
  }
  for (let y = 12; y <= 27; y++) set(24, y)
  for (let x = 14; x <= 24; x++) {
    set(x, 12)
    set(x, 27)
  }
  return { size, wall, goal: [34, 20], start: [18, 20] }
}

/** The same map with another goal or start. */
export const withCells = (
  map: GridMap,
  cells: { goal?: Cell; start?: Cell }
): GridMap => ({ ...map, ...cells })

/** Number of cells that are neither wall nor goal. */
export function freeCells(map: GridMap): number {
  let count = 0
  const goal = cellIndex(map, map.goal)
  for (let i = 0; i < map.wall.length; i++)
    if (!map.wall[i] && i !== goal) count++
  return count
}

/** Straight distance from a cell to the goal in cells, as if there were no walls. */
export const straightDistance = (map: GridMap, [x, y]: Cell) =>
  Math.hypot(x - map.goal[0], y - map.goal[1])

/** Distance from each cell centre to the nearest wall cell centre, in cells. */
export function wallDistance(map: GridMap): Float64Array {
  const { size, wall } = map
  const walls: Cell[] = []
  for (let i = 0; i < wall.length; i++) if (wall[i]) walls.push(cellAt(map, i))
  const distance = new Float64Array(size * size)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let nearest = Infinity
      for (const [a, b] of walls)
        nearest = Math.min(nearest, (x - a) * (x - a) + (y - b) * (y - b))
      distance[y * size + x] = Math.sqrt(nearest)
    }
  return distance
}

/* ------------------------------ Pull and push ------------------------------ */

/** Constants of the lesson virtual-potential-fields: K = 0.2 I, k = 0.3, range 1.5. */
export const PULL = 0.1
export const PUSH = 0.15
export const PUSH_RANGE = 1.5

/**
 * Goal potential 0.1 D^2 plus 0.15 (1/d - 1/1.5)^2 inside the range of the walls, with
 * all lengths in metres (Modern Robotics 10.6.1, the form with a range on page 389).
 * D is the distance to the goal and d the distance to the nearest wall cell. Wall cells
 * get Infinity.
 */
export function pullPush(map: GridMap): Float64Array {
  const { size, wall, goal } = map
  const toWall = wallDistance(map)
  const field = new Float64Array(size * size)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = y * size + x
      if (wall[i]) {
        field[i] = Infinity
        continue
      }
      const dx = x - goal[0]
      const dy = y - goal[1]
      const D2 = CELL * CELL * (dx * dx + dy * dy)
      const d = CELL * toWall[i]!
      const a = Math.max(0, 1 / d - 1 / PUSH_RANGE)
      field[i] = PULL * D2 + PUSH * a * a
    }
  return field
}

/* -------------------------- Mean of the neighbours -------------------------- */

/** Walls and free cells at 1, the goal at 0: the table before the first sweep. */
export function freshField(map: GridMap): Float64Array {
  const field = new Float64Array(map.size * map.size).fill(1)
  field[cellIndex(map, map.goal)] = 0
  return field
}

/**
 * Sweeps of the Jacobi kind: every free cell gets the mean of the four values that its
 * neighbours had before the sweep. Returns the new table and the largest change of the
 * last sweep.
 */
export function sweep(
  map: GridMap,
  field: Float64Array,
  count = 1
): { field: Float64Array; change: number } {
  const { size, wall } = map
  const goal = cellIndex(map, map.goal)
  let from: Float64Array = field
  let to: Float64Array = new Float64Array(field)
  let change = 0
  for (let n = 0; n < count; n++) {
    change = 0
    for (let y = 1; y < size - 1; y++)
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x
        if (wall[i] || i === goal) continue
        const mean =
          0.25 *
          (from[i - 1]! + from[i + 1]! + from[i - size]! + from[i + size]!)
        const moved = Math.abs(mean - from[i]!)
        if (moved > change) change = moved
        to[i] = mean
      }
    const swap: Float64Array = from === field ? new Float64Array(to) : from
    from = to
    to = swap
  }
  return { field: from, change }
}

/** A change below this counts as settled. */
export const SETTLED = 1e-12

/** Sweeps until the largest change of a sweep is below SETTLED. */
export function settle(
  map: GridMap,
  field: Float64Array = freshField(map),
  most = 20000
): { field: Float64Array; sweeps: number } {
  let sweeps = 0
  let now = field
  while (sweeps < most) {
    const next = sweep(map, now, 1)
    now = next.field
    sweeps++
    if (next.change < SETTLED) break
  }
  return { field: now, sweeps }
}

/* ------------------------------ Steps and distance ------------------------------ */

/**
 * Wavefront numbers (Modern Robotics 10.6.2): the goal gets 0 and each free cell the
 * number of steps between four-neighbours that lead to the goal. Walls and cells
 * without a way get Infinity.
 */
export function stepCount(map: GridMap): Float64Array {
  const { size, wall } = map
  const steps = new Float64Array(size * size).fill(Infinity)
  const goal = cellIndex(map, map.goal)
  steps[goal] = 0
  let front = [goal]
  while (front.length > 0) {
    const next: number[] = []
    for (const i of front)
      for (const j of [i + 1, i - 1, i + size, i - size])
        if (!wall[j] && steps[j] === Infinity) {
          steps[j] = steps[i]! + 1
          next.push(j)
        }
    front = next
  }
  return steps
}

/**
 * Distance to the goal around the walls, in cells, from the first-order update for the
 * eikonal equation |grad T| = 1 (Gomez et al., arXiv:1506.03771, equations 10 to 12):
 * with a and b the smaller neighbour along x and along y,
 * T = (a + b + sqrt(2 - (a - b)^2)) / 2 if |a - b| < 1, otherwise min(a, b) + 1.
 * The table is swept in four directions until no value falls any more.
 */
export function eikonal(map: GridMap): Float64Array {
  const { size, wall } = map
  const T = new Float64Array(size * size).fill(Infinity)
  const goal = cellIndex(map, map.goal)
  T[goal] = 0
  const forward = Array.from({ length: size - 2 }, (_, i) => i + 1)
  const backward = [...forward].reverse()
  for (let pass = 0; pass < 200; pass++) {
    let changed = false
    for (const ys of [forward, backward])
      for (const xs of [forward, backward])
        for (const y of ys)
          for (const x of xs) {
            const i = y * size + x
            if (wall[i] || i === goal) continue
            const a = Math.min(T[i - 1]!, T[i + 1]!)
            const b = Math.min(T[i - size]!, T[i + size]!)
            const low = Math.min(a, b)
            if (low === Infinity) continue
            const value =
              Math.abs(a - b) < 1
                ? (a + b + Math.sqrt(2 - (a - b) * (a - b))) / 2
                : low + 1
            if (value < T[i]!) {
              T[i] = value
              changed = true
            }
          }
    if (!changed) break
  }
  return T
}

/* ------------------------------ Walking downhill ------------------------------ */

export interface Walk {
  /** Cell indices from the start to the last cell. */
  readonly path: number[]
  readonly arrived: boolean
}

/**
 * Step to the lowest of the four neighbours as long as one of them is lower than the
 * cell itself. With `diagonal` the eight neighbours are compared by their drop per
 * length, and a diagonal step may not cut the corner of a wall.
 */
export function descend(
  map: GridMap,
  field: Float64Array,
  start: Cell = map.start,
  diagonal = false,
  most = 1000
): Walk {
  const { size, wall } = map
  const goal = cellIndex(map, map.goal)
  let at = cellIndex(map, start)
  const path = [at]
  while (at !== goal && path.length <= most) {
    let best = -1
    let steepest = 0
    for (const [dx, dy] of NEIGHBOURS) {
      const j = at + dx + dy * size
      const drop = field[at]! - field[j]!
      if (drop > steepest) {
        steepest = drop
        best = j
      }
    }
    if (diagonal)
      for (const [dx, dy] of DIAGONALS) {
        const j = at + dx + dy * size
        if (wall[j] || wall[at + dx] || wall[at + dy * size]) continue
        const drop = (field[at]! - field[j]!) / Math.SQRT2
        if (drop > steepest) {
          steepest = drop
          best = j
        }
      }
    if (best < 0) break
    at = best
    path.push(at)
  }
  return { path, arrived: at === goal }
}

/** Length of a walk in cells: 1 for a straight step, sqrt 2 for a diagonal one. */
export function walkLength(map: GridMap, path: readonly number[]): number {
  let length = 0
  for (let k = 1; k < path.length; k++) {
    const jump = Math.abs(path[k]! - path[k - 1]!)
    length += jump === 1 || jump === map.size ? 1 : Math.SQRT2
  }
  return length
}

/** Smallest distance between a cell of the walk and a wall cell, in cells. */
export function walkClearance(
  toWall: Float64Array,
  path: readonly number[]
): number {
  let nearest = Infinity
  for (const i of path) nearest = Math.min(nearest, toWall[i]!)
  return nearest
}

/** Free cells apart from the goal that have no lower four-neighbour. */
export function pits(map: GridMap, field: Float64Array): number[] {
  const { size, wall } = map
  const goal = cellIndex(map, map.goal)
  const found: number[] = []
  for (let i = 0; i < wall.length; i++) {
    if (wall[i] || i === goal) continue
    const here = field[i]!
    if (!(
      field[i - 1]! < here ||
      field[i + 1]! < here ||
      field[i - size]! < here ||
      field[i + size]! < here
    ))
      found.push(i)
  }
  return found
}

/**
 * The smallest and the largest drop from a free cell to its lowest four-neighbour. Cells
 * that the map does not reach (Infinity) are left out.
 */
export function dropRange(
  map: GridMap,
  field: Float64Array
): { least: number; most: number } {
  const { size, wall } = map
  const goal = cellIndex(map, map.goal)
  let least = Infinity
  let most = 0
  for (let i = 0; i < wall.length; i++) {
    if (wall[i] || i === goal || field[i] === Infinity) continue
    const low = Math.min(
      field[i - 1]!,
      field[i + 1]!,
      field[i - size]!,
      field[i + size]!
    )
    const drop = field[i]! - low
    least = Math.min(least, drop)
    most = Math.max(most, drop)
  }
  return { least, most }
}

/** A cell with its four neighbours (east, west, north, south) and their mean. */
export function cellValues(map: GridMap, field: Float64Array, cell: Cell) {
  const i = cellIndex(map, cell)
  const around = NEIGHBOURS.map(([dx, dy]) => field[i + dx + dy * map.size]!)
  return {
    value: field[i]!,
    around,
    mean: 0.25 * (around[0]! + around[1]! + around[2]! + around[3]!),
    lowest: Math.min(...around),
  }
}

/* ------------------------------ A long corridor ------------------------------ */

export type Storage = "single" | "double" | "log"

/** Width of the corridor in cells. */
export const CORRIDOR_WIDTH = 3

/**
 * Factor by which 1 - u shrinks from one cell of a long corridor to the next. In a
 * corridor of w cells between two walls 1 - u = sin(pi j / (w + 1)) exp(-k x) is equal
 * to the mean of its neighbours when cosh k = 2 - cos(pi / (w + 1)).
 */
export function corridorFactor(width = CORRIDOR_WIDTH): number {
  return Math.exp(-Math.acosh(2 - Math.cos(Math.PI / (width + 1))))
}

export interface Corridor {
  readonly length: number
  /**
   * For the cells 1 to length of the middle row: 1 - u as the table holds it. In the
   * kind "log" the table holds ln(1 - u), and this is its exponential.
   */
  readonly gap: number[]
  /** log10 of 1 - u for the same cells, -Infinity where the table holds exactly 1. */
  readonly exponent: number[]
  /** Cells of the middle row, counted from the goal, that have a lower neighbour. */
  readonly reach: number
  /** Steps that a robot takes from the far end, and whether it arrives. */
  readonly steps: number
  readonly arrived: boolean
  readonly sweeps: number
}

/**
 * A corridor three cells wide and `length` cells long. The goal fills its west end
 * (value 0), all walls and the east end are 1. The table is swept in place (Gauss-Seidel)
 * until no number changes any more. "single" rounds every sum and product to 24 bits as
 * a Float32Array does, "double" keeps 53 bits, and "log" stores v = ln(1 - u) with the
 * update v = ln(mean of exp(v) of the neighbours) of Wray et al. (IROS 2016, equation 5).
 */
export function corridor(length: number, storage: Storage): Corridor {
  const W = length + 2
  const H = CORRIDOR_WIDTH + 2
  const rows = Array.from({ length: CORRIDOR_WIDTH }, (_, i) => i + 1)
  const middle = (CORRIDOR_WIDTH + 1) / 2
  const at = (x: number, y: number) => y * W + x
  const log = storage === "log"
  const round = storage === "single" ? Math.fround : (v: number) => v
  // u for "single" and "double", v = ln(1 - u) for "log".
  const table = new Float64Array(W * H).fill(log ? -Infinity : 1)
  for (const y of rows) table[at(0, y)] = 0
  let sweeps = 0
  for (; sweeps < 100000; sweeps++) {
    let change = 0
    for (const y of rows)
      for (let x = 1; x <= length; x++) {
        const i = at(x, y)
        const a = table[i - 1]!
        const b = table[i + 1]!
        const c = table[i - W]!
        const d = table[i + W]!
        let value: number
        if (log) {
          const top = Math.max(a, b, c, d)
          value =
            top === -Infinity
              ? -Infinity
              : top +
                Math.log(
                  Math.exp(a - top) +
                    Math.exp(b - top) +
                    Math.exp(c - top) +
                    Math.exp(d - top)
                ) -
                Math.LN2 * 2
        } else {
          value = round(0.25 * round(round(round(a + b) + c) + d))
        }
        if (value !== table[i]) {
          const moved = Math.abs(value - table[i]!)
          // Two values of -Infinity differ by NaN, which counts as no change.
          if (!(moved <= change)) change = Number.isNaN(moved) ? change : moved
          table[i] = value
        }
      }
    // The logarithm never repeats to the last bit, so it stops at a small change.
    if (change <= (log ? 1e-13 : 0)) break
  }
  // Downhill in u is uphill in v.
  const lower = (i: number, j: number) =>
    log ? table[j]! > table[i]! : table[j]! < table[i]!
  const hasLower = (i: number) =>
    lower(i, i - 1) || lower(i, i + 1) || lower(i, i - W) || lower(i, i + W)
  let reach = 0
  while (reach < length && hasLower(at(reach + 1, middle))) reach++
  let here = at(length, middle)
  let steps = 0
  const isGoal = (i: number) => i % W === 0
  while (!isGoal(here) && steps < 10 * length) {
    let best = -1
    for (const j of [here - 1, here + 1, here + W, here - W])
      if (lower(here, j) && (best < 0 || lower(best, j))) best = j
    if (best < 0) break
    here = best
    steps++
  }
  const gap: number[] = []
  const exponent: number[] = []
  for (let x = 1; x <= length; x++) {
    const stored = table[at(x, middle)]!
    gap.push(log ? Math.exp(stored) : 1 - stored)
    exponent.push(log ? stored / Math.LN10 : Math.log10(1 - stored))
  }
  return { length, gap, exponent, reach, steps, arrived: isGoal(here), sweeps }
}

/* -------------------- Why the whole edge is needed at once -------------------- */

/**
 * Solve Laplace's equation row by row like a step through time. The exact solution
 * u = sin(pi x) cosh(pi y) is given on the rows y = 0 and y = h of a grid of `points`
 * points on the unit square (h = 1 / (points - 1)), and each next row follows from
 * "the cell is the mean of its four neighbours" solved for the neighbour above:
 * u(i, j + 1) = 4 u(i, j) - u(i - 1, j) - u(i + 1, j) - u(i, j - 1).
 * Returns the largest error of each row against the solution of the same difference
 * equation, sin(pi x) cosh(k y / h) with cosh k = 2 - cos(pi h).
 */
export function marchRows(points = 41): { error: number[]; largest: number } {
  const n = points - 1
  const h = 1 / n
  const k = Math.acosh(2 - Math.cos(Math.PI * h))
  const exact = (i: number, j: number) =>
    Math.sin(Math.PI * i * h) * Math.cosh(k * j)
  let below = Array.from({ length: points }, (_, i) => exact(i, 0))
  let row = Array.from({ length: points }, (_, i) => exact(i, 1))
  const error = [0, 0]
  let largest = 1
  for (let j = 1; j < n; j++) {
    const next = row.map((value, i) =>
      i === 0 || i === n ? 0 : 4 * value - row[i - 1]! - row[i + 1]! - below[i]!
    )
    below = row
    row = next
    let worst = 0
    for (let i = 0; i <= n; i++) {
      worst = Math.max(worst, Math.abs(row[i]! - exact(i, j + 1)))
      largest = Math.max(largest, Math.abs(exact(i, j + 1)))
    }
    error.push(worst)
  }
  return { error, largest }
}

/** Factor by which the roughest ripple grows from row to row: G + 1/G = 6. */
export const MARCH_GROWTH = 3 + 2 * Math.SQRT2
