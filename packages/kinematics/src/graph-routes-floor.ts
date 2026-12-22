/**
 * Routes through every cell of a floor once (Hamiltonian paths and cycles of a grid), and
 * the way around a tree of big cells that gives such a route for every floor made of them:
 * Gabriely and Rimon, "Spanning-tree based coverage of continuous areas by a mobile robot".
 */

/** Row and column of a cell, counted from 0 at the upper left corner. */
export type Cell = readonly [number, number]

export const sameCell = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1]
export const isNeighbour = (a: Cell, b: Cell) =>
  Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1
/** Colour of a cell on a chessboard whose corner is dark. */
export const isDark = ([row, column]: Cell) => (row + column) % 2 === 0

export function cellsOf(
  rows: number,
  columns: number,
  blocked: readonly Cell[] = []
) {
  return Array.from({ length: rows * columns }, (_, i): Cell => [
    Math.floor(i / columns),
    i % columns,
  ]).filter((cell) => !blocked.some((block) => sameCell(block, cell)))
}

/** Number of routes through every cell once, by trying all. A route and its reverse are one. */
export function countSweeps(cells: readonly Cell[]) {
  const next = cells.map((a) =>
    cells.flatMap((b, j) => (isNeighbour(a, b) ? [j] : []))
  )
  const visited = cells.map(() => false)
  let open = 0
  let closed = 0
  const visit = (cell: number, left: number, start: number) => {
    if (left === 0) {
      open++
      if (start === 0 && next[cell]!.includes(0)) closed++
      return
    }
    visited[cell] = true
    for (const neighbour of next[cell]!)
      if (!visited[neighbour]) visit(neighbour, left - 1, start)
    visited[cell] = false
  }
  cells.forEach((_, start) => visit(start, cells.length - 1, start))
  return { open: open / 2, closed: closed / 2 }
}

export interface Room {
  size: number
  pillars: readonly Cell[]
  /** A route through every cell from the upper left corner, closed where one exists. */
  route: readonly Cell[]
}

const cellsIn = (text: string) =>
  text.split(" ").map((cell): Cell => [Number(cell[0]), Number(cell[1])])

/** Rooms to sweep. With the pillar on a light cell no route through all cells exists. */
export const ROOMS: Record<"empty" | "middle" | "light" | "even", Room> = {
  empty: {
    size: 5,
    pillars: [],
    route: cellsIn(
      "00 01 02 03 04 14 24 34 44 43 42 41 40 30 31 32 33 23 22 21 20 10 11 12 13"
    ),
  },
  middle: {
    size: 5,
    pillars: [[2, 2]],
    route: cellsIn(
      "00 01 02 03 04 14 24 34 44 43 42 41 40 30 31 32 33 23 13 12 11 21 20 10"
    ),
  },
  light: { size: 5, pillars: [[0, 1]], route: [] },
  even: {
    size: 4,
    pillars: [],
    route: cellsIn("00 01 02 03 13 23 33 32 31 30 20 21 22 12 11 10"),
  },
}

/** Joined neighbours among big cells, each written as "row column row column". */
export type Join = readonly [number, number, number, number]

/** All borders between two big cells, from the upper or left cell to the other one. */
export const bordersOf = (cells: readonly Cell[]): Join[] =>
  cells.flatMap(([row, column]) =>
    (
      [
        [row, column + 1],
        [row + 1, column],
      ] as const
    ).flatMap((other) =>
      cells.some((cell) => sameCell(cell, other))
        ? [[row, column, ...other] as const]
        : []
    )
  )

/**
 * The way around a tree of big cells, one after the other through all small cells. Every
 * big cell holds four small ones. At a side without a branch the route runs along the side,
 * at a side with a branch it crosses to the next big cell. So every small cell has two
 * neighbours on the route. A tree gives one loop; other sets of joins may give several.
 */
export function routeAround(
  cells: readonly Cell[],
  joins: readonly Join[]
): Cell[][] {
  const joined = new Set(
    joins.flatMap(([a, b, c, d]) => [
      `${a} ${b} ${c} ${d}`,
      `${c} ${d} ${a} ${b}`,
    ])
  )
  /** The neighbour on the route on the left or right side, then the one above or below. */
  const links = ([row, column]: Cell): [Cell, Cell] => {
    const big = [row >> 1, column >> 1] as const
    const aside = column % 2 ? 1 : -1
    const ahead = row % 2 ? 1 : -1
    return [
      joined.has(`${big[0]} ${big[1]} ${big[0]} ${big[1] + aside}`)
        ? [row, column + aside]
        : [row - ahead, column],
      joined.has(`${big[0]} ${big[1]} ${big[0] + ahead} ${big[1]}`)
        ? [row + ahead, column]
        : [row, column - aside],
    ]
  }
  const small = cells
    .flatMap(([row, column]): Cell[] => [
      [2 * row, 2 * column],
      [2 * row, 2 * column + 1],
      [2 * row + 1, 2 * column],
      [2 * row + 1, 2 * column + 1],
    ])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const visited = new Set<string>()
  const loops: Cell[][] = []
  for (const start of small) {
    if (visited.has(start.join())) continue
    // The first cell of a loop has its neighbours to the right and below: go right.
    const loop: Cell[] = [start]
    let here = links(start).find(([row]) => row === start[0])!
    while (!sameCell(here, start)) {
      const last = loop.at(-1)!
      loop.push(here)
      const [a, b] = links(here)
      here = sameCell(a, last) ? b : a
    }
    for (const cell of loop) visited.add(cell.join())
    loops.push(loop)
  }
  return loops
}

/** Cells of a loop in which the robot turns. */
export const turnsOf = (loop: readonly Cell[]) =>
  loop.filter((_, i) => {
    const before = loop.at(i - 1)!
    const after = loop[(i + 1) % loop.length]!
    return before[0] !== after[0] && before[1] !== after[1]
  })

const joinsIn = (text: string) =>
  text
    .split(" ")
    .map((pair) => [...pair.replace("-", "")].map(Number) as unknown as Join)

/** Floors of big cells: the joins that the widget starts with leave three loops. */
export const SQUARE_FLOOR = cellsOf(3, 3)
export const SQUARE_START = joinsIn("00-01 02-12 10-11 10-20 11-12 21-22")
export const CUPBOARD: Cell = [1, 1]
export const CUPBOARD_FLOOR = cellsOf(3, 4, [CUPBOARD])
export const CUPBOARD_START = joinsIn(
  "00-01 00-10 01-02 02-03 10-20 12-13 12-22 13-23"
)

/** Two trees on the floor with the cupboard, one with few and one with many turns. */
export const FEW_TURNS = joinsIn(
  "00-01 00-10 01-02 02-03 03-13 10-20 12-13 20-21 21-22 22-23"
)
export const MANY_TURNS = joinsIn(
  "00-01 00-10 01-02 02-03 02-12 10-20 12-13 12-22 13-23 20-21"
)
