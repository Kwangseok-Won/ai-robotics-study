/**
 * Scenes for the passages of the potential field lesson whose pictures may not be
 * copied: walls and a U of round posts (Columbia slides 16-17, McGill report sections 3
 * and 5) and three disks seen from two starts (the video of Modern Robotics 10.6). The
 * sources give no sizes, so every position and size here is the lesson's own.
 */
import { diskField, type Disk, type FieldPoint } from "./potential-field"

/** Steepest descent: a tenth of the force, at most 0.1 long, so no step jumps a post. */
function descend(q: FieldPoint, force: FieldPoint): FieldPoint {
  const scale = Math.min(0.1, 0.1 / Math.hypot(...force))
  return [q[0] + scale * force[0], q[1] + scale * force[1]]
}

const apart = (a: FieldPoint, b: FieldPoint) =>
  Math.hypot(a[0] - b[0], a[1] - b[1])

/* --------------------------- Walls and the U shape --------------------------- */

const post = (x: number, y: number): Disk => ({ center: [x, y], radius: 0.25 })
/** Posts that touch each other, centred on the line y = 0. */
const wall = (x: number, count: number) =>
  Array.from({ length: count }, (_, i) => post(x, 0.5 * i - 0.25 * (count - 1)))

export const trapStart: FieldPoint = [1, 0.5]
export const trapGoal: FieldPoint = [8.1, 0]
export const trapShapes = {
  short: wall(5, 3),
  long: wall(5, 9),
  // The closed side faces the goal and the opening faces the start.
  cup: [
    ...wall(6, 7),
    ...[5.5, 5, 4.5, 4, 3.5].flatMap((x) => [post(x, 1.5), post(x, -1.5)]),
  ],
} satisfies Record<string, Disk[]>
export type TrapShape = keyof typeof trapShapes

/** The robot counts as stuck when STALL_STEPS steps move it less than STALL_MOVE. */
export const STALL_STEPS = 20
export const STALL_MOVE = 0.02
/** Size of the helper force, and how far the robot looks for a clear direction. */
export const PUSH_FORCE = 2
export const VIEW_RANGE = 3
export const ARRIVAL = 0.1
export const STEP_LIMIT = 600

/** Distance to the first post in a direction, or VIEW_RANGE if none is that near. */
function viewDistance(q: FieldPoint, angle: number, disks: readonly Disk[]) {
  const dx = Math.cos(angle)
  const dy = Math.sin(angle)
  let nearest = VIEW_RANGE
  for (const { center, radius } of disks) {
    const u = center[0] - q[0]
    const v = center[1] - q[1]
    const along = u * dx + v * dy
    const across = u * dy - v * dx
    if (along <= 0 || Math.abs(across) >= radius) continue
    nearest = Math.min(
      nearest,
      along - Math.sqrt(radius * radius - across * across)
    )
  }
  return nearest
}

/**
 * Direction of the helper force in degrees. The robot looks around in steps of 10
 * degrees and takes the direction with the longest view. Of several it takes the one
 * nearest to the direction of the goal.
 */
export function clearHeading(
  q: FieldPoint,
  goal: FieldPoint,
  disks: readonly Disk[]
): number {
  const toGoal = Math.atan2(goal[1] - q[1], goal[0] - q[0])
  let best = { heading: 0, view: -1, turn: 0 }
  for (let heading = 0; heading < 360; heading += 10) {
    const angle = (heading * Math.PI) / 180
    const view = viewDistance(q, angle, disks)
    const turn = -Math.cos(angle - toGoal)
    if (view > best.view || (view === best.view && turn < best.turn))
      best = { heading, view, turn }
  }
  return best.heading
}

export interface TrapTrace {
  points: FieldPoint[]
  /** Each helper push: the step at which it starts and its direction in degrees. */
  pushes: { step: number; heading: number }[]
  status: "goal" | "stuck" | "limit"
}

/**
 * Follow the field from trapStart. When the robot is stuck, the plain method (pushSteps
 * 0) ends. Otherwise a helper force toward the clear direction acts for pushSteps steps.
 */
export function traceTrap(shape: TrapShape, pushSteps: number): TrapTrace {
  const disks = trapShapes[shape]
  let q = trapStart
  const points = [q]
  const pushes: TrapTrace["pushes"] = []
  let pushEnd = 0
  for (let step = 0; ; step++) {
    if (apart(q, trapGoal) < ARRIVAL) return { points, pushes, status: "goal" }
    if (step === STEP_LIMIT) return { points, pushes, status: "limit" }
    if (
      step >= pushEnd + STALL_STEPS &&
      apart(q, points[step - STALL_STEPS]!) < STALL_MOVE
    ) {
      if (!pushSteps) return { points, pushes, status: "stuck" }
      pushes.push({ step, heading: clearHeading(q, trapGoal, disks) })
      pushEnd = step + pushSteps
    }
    let [fx, fy] = diskField(q, trapGoal, disks).force
    if (step < pushEnd) {
      const angle = (pushes[pushes.length - 1]!.heading * Math.PI) / 180
      fx += PUSH_FORCE * Math.cos(angle)
      fy += PUSH_FORCE * Math.sin(angle)
    }
    q = descend(q, [fx, fy])
    points.push(q)
  }
}

/* ------------------------- Three disks and two starts ------------------------- */

export const startGoal: FieldPoint = [0, 0]
export const startDisks: readonly Disk[] = [
  { center: [-2.5, 1], radius: 0.5 },
  { center: [-2.5, -1], radius: 0.5 },
  { center: [2, -2], radius: 1.5 },
]

/** Equation (10.3) of the textbook: every obstacle acts at every distance. */
export const startField = (q: FieldPoint) =>
  diskField(q, startGoal, startDisks, Infinity)

export const insideDisk = (q: FieldPoint) =>
  startDisks.some(({ center, radius }) => apart(q, center) <= radius + 1e-9)

/** Follow the field until the force vanishes. */
export function traceStart(start: FieldPoint): FieldPoint[] {
  const points = [start]
  for (let q = start; ;) {
    const { force } = startField(q)
    if (Math.hypot(...force) < 1e-6 || points.length > 1000) return points
    q = descend(q, force)
    points.push(q)
  }
}

/**
 * Whether a start ends in the trap left of the small disks. The trap is 1.584 high and
 * the lowest way out of it 1.857, so a path below 1.8 cannot leave the hollow it is in.
 * The three passes out of the trap lie at x = -2.61 and at y = 1.413 and -1.419.
 */
export function endsInTrap(start: FieldPoint): boolean {
  for (let q = start; ;) {
    const { force, potential } = startField(q)
    if (potential < 1.8) return q[0] < -2.61 && Math.abs(q[1]) < 1.41
    q = descend(q, force)
  }
}

/** The number between `inside` and `outside` at which the test changes. */
function boundary(
  inside: number,
  outside: number,
  test: (value: number) => boolean
) {
  for (let i = 0; i < 14; i++) {
    const middle = (inside + outside) / 2
    if (test(middle)) inside = middle
    else outside = middle
  }
  return (inside + outside) / 2
}

/** Outline of all starts with x >= -5 that end in the trap, in drawing order. */
export function trapBasin(): FieldPoint[] {
  const columns = Array.from({ length: 20 }, (_, i) => -5 + 0.1 * i)
  const edge = (side: 1 | -1) =>
    columns.map((x): FieldPoint => [
      x,
      side * boundary(0, 4, (y) => endsInTrap([x, side * y])),
    ])
  const pass = [0.4, 0.2, 0, -0.2, -0.4].map((y): FieldPoint => [
    boundary(-3, -2, (x) => endsInTrap([x, y])),
    y,
  ])
  // The disks cover the lines to their centers.
  return [
    ...edge(1),
    startDisks[0]!.center,
    ...pass,
    startDisks[1]!.center,
    ...edge(-1).reverse(),
  ]
}

/* -------------------------------- Contour lines ------------------------------- */

/**
 * The height as a function that is nearly linear next to a disk, where the potential
 * itself grows without limit: 1 / sqrt(P) outside, negative inside. Linear
 * interpolation then finds the contour lines on a coarse grid.
 */
function flatness(q: FieldPoint): number {
  const depth = Math.max(
    ...startDisks.map(({ center, radius }) => radius - apart(q, center))
  )
  if (depth > -1e-9) return -depth / Math.sqrt(0.15)
  return 1 / Math.sqrt(startField(q).potential)
}

/** Two Newton steps along the slope, which put an interpolated point on its level. */
function settle(q: FieldPoint, level: number): FieldPoint {
  for (let i = 0; i < 2; i++) {
    const { potential, force } = startField(q)
    const slope = Math.hypot(...force)
    const t = Math.max(-0.1, Math.min(0.1, (potential - level) / slope)) / slope
    q = [q[0] + t * force[0], q[1] + t * force[1]]
  }
  return q
}

/** Drop the points of a line that lie within `tolerance` of the simplified line. */
function simplify(line: FieldPoint[], tolerance: number): FieldPoint[] {
  const [a, b] = [line[0]!, line[line.length - 1]!]
  const length = apart(a, b)
  let far = 0
  let most = tolerance
  line.forEach((p, i) => {
    const off = length
      ? Math.abs(
          (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
        ) / length
      : apart(p, a)
    if (off > most) [far, most] = [i, off]
  })
  if (!far) return [a, b]
  return [
    ...simplify(line.slice(0, far + 1), tolerance).slice(0, -1),
    ...simplify(line.slice(far), tolerance),
  ]
}

/**
 * Contour lines of the three-disk field on the square [-5, 5]^2, one list of lines per
 * level: marching squares on a grid of 0.2, then each point is moved onto its level.
 * Closed lines repeat their first point.
 */
export function startContours(levels: readonly number[]): FieldPoint[][][] {
  const cells = 50
  const at = (i: number) => -5 + (10 * i) / cells
  const grid = Array.from({ length: cells + 1 }, (_, j) =>
    Array.from({ length: cells + 1 }, (_, i) => flatness([at(i), at(j)]))
  )
  return levels.map((level) => {
    const threshold = 1 / Math.sqrt(level)
    // Each crossed edge of the grid, named by its node and direction, holds a point
    // and the crossed edges that the line joins it to.
    const nodes = new Map<string, { point: FieldPoint; joined: string[] }>()
    const cross = (i: number, j: number, along: "x" | "y") => {
      const a = grid[j]![i]! - threshold
      const b =
        (along === "x" ? grid[j]![i + 1]! : grid[j + 1]![i]!) - threshold
      if (a > 0 === b > 0) return []
      const key = `${i} ${j} ${along}`
      const t = a / (a - b)
      if (!nodes.has(key))
        nodes.set(key, {
          point: along === "x" ? [at(i + t), at(j)] : [at(i), at(j + t)],
          joined: [],
        })
      return [key]
    }
    for (let j = 0; j < cells; j++)
      for (let i = 0; i < cells; i++) {
        const keys = [
          ...cross(i, j, "x"),
          ...cross(i + 1, j, "y"),
          ...cross(i, j + 1, "x"),
          ...cross(i, j, "y"),
        ]
        for (let n = 0; n + 1 < keys.length; n += 2) {
          nodes.get(keys[n]!)!.joined.push(keys[n + 1]!)
          nodes.get(keys[n + 1]!)!.joined.push(keys[n]!)
        }
      }
    const lines: FieldPoint[][] = []
    const walk = (first: string) => {
      const line = [nodes.get(first)!.point]
      for (let key = first; ;) {
        const to = nodes.get(key)!.joined.pop()
        if (!to) break
        const { point, joined } = nodes.get(to)!
        joined.splice(joined.indexOf(key), 1)
        line.push(point)
        key = to
      }
      if (line.length < 2) return
      const settled = line.map((q) => settle(q, level))
      // Both ends of a closed line stay the very same point.
      if (line[line.length - 1] === line[0])
        settled[settled.length - 1] = settled[0]!
      lines.push(simplify(settled, 0.01))
    }
    // Lines that leave the square first, from one end to the other, then closed ones.
    for (const [key, { joined }] of nodes) if (joined.length === 1) walk(key)
    for (const key of nodes.keys()) walk(key)
    return lines
  })
}
