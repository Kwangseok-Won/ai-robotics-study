import {
  CELL,
  cellAt,
  cellIndex,
  descend,
  settle,
  uRoom,
  type Cell,
} from "@workspace/kinematics/harmonic-potential"

import type { Experiment, Point, Stroke } from "./spatial-types"

const ROOM = uRoom()
const FIELD = settle(ROOM).field
/** Metres of height between the goal and the highest cell. */
export const TOP = 3
/** Every fourth row and column of cells becomes a line of the surface. */
const EVERY = 4
const WALK = descend(ROOM, FIELD).path

/** How many powers of ten a cell lies below 1, from 0 at the goal. */
const depth = (u: number) => (u < 1 ? -Math.log10(1 - u) : 0)
const DEEPEST = Math.max(
  ...Array.from(FIELD, (u, i) => (ROOM.wall[i] ? 0 : depth(u)))
)

/**
 * Height of a cell in metres. With share 0 the height is the stored value, with share 1
 * the number of powers of ten between 1 - u and 1, both scaled to TOP.
 */
export function surfaceHeight(i: number, share: number): number {
  const u = FIELD[i]!
  return TOP * ((1 - share) * u + (share * depth(u)) / DEEPEST)
}

const on = ([x, y]: Cell, share: number): Point => [
  (x + 0.5) * CELL,
  (y + 0.5) * CELL,
  surfaceHeight(cellIndex(ROOM, [x, y]), share),
]

/** The lines of one row or column, broken where a wall stands. */
function surfaceLines(share: number): Stroke[] {
  const strokes: Stroke[] = []
  const add = (cells: Cell[]) => {
    let points: Point[] = []
    for (const cell of [...cells, null]) {
      if (cell && !ROOM.wall[cellIndex(ROOM, cell)]) {
        points.push(on(cell, share))
        continue
      }
      if (points.length > 1) strokes.push({ tone: "slate", points })
      points = []
    }
  }
  const along = Array.from({ length: ROOM.size }, (_, n) => n)
  for (let k = EVERY / 2; k < ROOM.size; k += EVERY) {
    add(along.map((x): Cell => [x, k]))
    add(along.map((y): Cell => [k, y]))
  }
  return strokes
}

const flat = (cells: Cell[], z: number): Point[] =>
  cells.map(([x, y]) => [(x + 0.5) * CELL, (y + 0.5) * CELL, z])
/** The middle line of the U wall, on the floor and at the height of the highest cell. */
const U_WALL: Cell[] = [
  [14, 27],
  [24, 27],
  [24, 12],
  [14, 12],
]
const WALLS: Stroke[] = [
  { tone: "violet", kind: "link", points: flat(U_WALL, TOP) },
  { tone: "violet", points: flat(U_WALL, 0) },
  ...U_WALL.map((cell): Stroke => ({
    tone: "violet",
    points: [...flat([cell], 0), ...flat([cell], TOP)],
  })),
  {
    tone: "violet",
    points: flat(
      [
        [0, 0],
        [39, 0],
        [39, 39],
        [0, 39],
        [0, 0],
      ],
      0
    ),
  },
]

const millimetres = (metres: number) =>
  metres < 0.001
    ? `${(metres * 1000).toFixed(3)} mm`
    : metres < 0.1
      ? `${(metres * 1000).toFixed(1)} mm`
      : `${(metres * 100).toFixed(1)} cm`

/** The settled map of means as a landscape: x east, y north, height up. */
export const harmonic: Experiment = {
  title: "이웃 평균 지도를 지형으로 보기",
  target: "출발 칸의 로봇",
  control: "높이에 섞는 로그 눈금",
  unit: "%",
  min: 0,
  max: 100,
  step: 5,
  initial: 0,
  presets: [0, 50, 100],
  at(percent) {
    const share = percent / 100
    const path = WALK.map((i) => on(cellAt(ROOM, i), share))
    const drop = path[0]![2] - path[1]![2]
    return {
      center: [5, 5, TOP / 2],
      radius: 7.6,
      focus: path[0]!,
      strokes: [
        ...surfaceLines(share),
        ...WALLS,
        { tone: "red", kind: "link", points: path },
      ],
      dots: [{ at: path.at(-1)!, tone: "teal", kind: "point" }],
      result: `출발 칸의 높이 ${path[0]![2].toFixed(3)} m · 첫걸음에 내려가는 높이 ${millimetres(drop)} · 길 ${WALK.length - 1}걸음`,
    }
  },
}
