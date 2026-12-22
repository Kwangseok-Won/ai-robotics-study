/**
 * CHOMP: a path that runs through obstacles is pushed out of them one update after another,
 * while a string through its points keeps it smooth.
 *
 * The equation numbers are those of Zucker et al., "CHOMP: Covariant Hamiltonian
 * optimization for motion planning", International Journal of Robotics Research 32 (9-10),
 * 2013, pp. 1164-1193. A path takes the time 1. With n points between its two ends the time
 * from one point to the next is h = 1 / (n + 1).
 */

import { CSPACE_OBSTACLES } from "./cspace"

/** The place of a disc robot in metres, or the joint angles of an arm in radians. */
export type Config = readonly number[]
/** The points of a path between its start and its goal. */
export type Path = readonly Config[]
type Vec2 = readonly [number, number]

/** A round obstacle: centre and radius in metres. */
export interface Disc {
  x: number
  y: number
  r: number
}

/** The centre of one disc of the robot's body. */
export interface BodyPoint {
  x: number
  y: number
  /** Columns of the Jacobian: how the centre moves with each coordinate of the robot. */
  columns: readonly Vec2[]
}

export interface Problem {
  start: Config
  goal: Config
  obstacles: readonly Disc[]
  /** Radius of the discs that stand for the body of the robot. */
  radius: number
  /** Distance in metres at which the obstacle cost begins. */
  epsilon: number
  /** Weight of the smoothness cost: how tight the string is. */
  lambda: number
  body: (q: Config) => BodyPoint[]
  /** Where the robot comes closest to an obstacle on the way between two points of a path. */
  between: (from: Config, to: Config) => Closest
}

export interface Closest {
  /** Signed distance from the robot to the nearest obstacle. */
  D: number
  q: Config
}

/* ------------------------------- One point -------------------------------- */

/** Cost of a body point at the signed distance D from the nearest obstacle, equation (21). */
export function obstacleCost(D: number, epsilon: number): number {
  if (D < 0) return epsilon / 2 - D
  if (D > epsilon) return 0
  return ((D - epsilon) * (D - epsilon)) / (2 * epsilon)
}

/** Slope of that cost over D. Its size is the strength of the push away from the obstacle. */
export function costSlope(D: number, epsilon: number): number {
  if (D < 0) return -1
  if (D > epsilon) return 0
  return (D - epsilon) / epsilon
}

/** A cost that only knows whether the robot touches. It is flat, so it pushes nowhere. */
export const touchCost = (D: number) => (D < 0 ? 1 : 0)

/**
 * Signed distance from the edge of a disc of this radius to the nearest obstacle, and the
 * unit vector that points away from that obstacle. Negative when the two overlap.
 */
export function signedDistance(
  x: number,
  y: number,
  obstacles: readonly Disc[],
  radius: number
) {
  let D = Infinity
  let away: Vec2 = [0, 0]
  for (const obstacle of obstacles) {
    const dx = x - obstacle.x
    const dy = y - obstacle.y
    const reach = Math.sqrt(dx * dx + dy * dy)
    if (reach - obstacle.r - radius < D) {
      D = reach - obstacle.r - radius
      away = reach > 0 ? [dx / reach, dy / reach] : [0, 0]
    }
  }
  return { D, away }
}

/* --------------------------------- Robots --------------------------------- */

type Setting = Omit<Problem, "body" | "between">

/** The point of the segment ab next to an obstacle, less the thickness around the segment. */
function segmentDistance(
  [ax, ay]: Vec2,
  [bx, by]: Vec2,
  obstacles: readonly Disc[],
  thickness: number
): Closest {
  const ux = bx - ax
  const uy = by - ay
  const uu = ux * ux + uy * uy
  let closest: Closest = { D: Infinity, q: [ax, ay] }
  for (const { x, y, r } of obstacles) {
    const s = uu === 0 ? 0 : ((x - ax) * ux + (y - ay) * uy) / uu
    const on = Math.min(1, Math.max(0, s))
    const q: Vec2 = [ax + on * ux, ay + on * uy]
    const dx = q[0] - x
    const dy = q[1] - y
    const D = Math.sqrt(dx * dx + dy * dy) - r - thickness
    if (D < closest.D) closest = { D, q }
  }
  return closest
}

/** A disc that drives over the floor. Its two coordinates are its centre. */
export function discRobot(setting: Setting): Problem {
  return {
    ...setting,
    body: ([x, y]) => [
      {
        x: x!,
        y: y!,
        columns: [
          [1, 0],
          [0, 1],
        ],
      },
    ],
    between: (from, to) =>
      segmentDistance(
        [from[0]!, from[1]!],
        [to[0]!, to[1]!],
        setting.obstacles,
        setting.radius
      ),
  }
}

/** Both links of the planar arm in metres, and half of their thickness. */
export const ARM_LINKS: Vec2 = [1, 1]
export const LINK_RADIUS = 0.05
/** Centres of the body discs of a link, as parts of its length. */
const SPOTS = [0.2, 0.4, 0.6, 0.8, 1]

/** Shoulder, elbow and hand of the planar arm at the joint angles q. */
export function armJoints([q1, q2]: Config): [Vec2, Vec2, Vec2] {
  const elbow: Vec2 = [
    ARM_LINKS[0] * Math.cos(q1!),
    ARM_LINKS[0] * Math.sin(q1!),
  ]
  const angle = q1! + q2!
  return [
    [0, 0],
    elbow,
    [
      elbow[0] + ARM_LINKS[1] * Math.cos(angle),
      elbow[1] + ARM_LINKS[1] * Math.sin(angle),
    ],
  ]
}

/** Smallest distance from the two links to the obstacles in one pose. */
export function linkDistance(q: Config, obstacles: readonly Disc[]) {
  const [shoulder, elbow, hand] = armJoints(q)
  return Math.min(
    segmentDistance(shoulder, elbow, obstacles, LINK_RADIUS).D,
    segmentDistance(elbow, hand, obstacles, LINK_RADIUS).D
  )
}

/** A planar arm with two rotating joints. Five discs cover each link. */
export function planarArm(setting: Setting): Problem {
  return {
    ...setting,
    body(q) {
      const [shoulder, elbow, hand] = armJoints(q)
      const on = (from: Vec2, to: Vec2, joints: Vec2[]) =>
        SPOTS.map((part) => {
          const x = from[0] + part * (to[0] - from[0])
          const y = from[1] + part * (to[1] - from[1])
          // A joint at (a, b) turns the point (x, y) with the velocity (-(y - b), x - a).
          const turned = joints.map(([a, b]): Vec2 => [-(y - b), x - a])
          return { x, y, columns: [turned[0]!, turned[1] ?? ([0, 0] as Vec2)] }
        })
      return [
        ...on(shoulder, elbow, [shoulder]),
        ...on(elbow, hand, [shoulder, elbow]),
      ]
    },
    between(from, to) {
      let closest: Closest = { D: Infinity, q: from }
      for (let i = 0; i <= 10; i++) {
        const q = from.map((angle, k) => angle + (i / 10) * (to[k]! - angle))
        const D = linkDistance(q, setting.obstacles)
        if (D < closest.D) closest = { D, q }
      }
      return closest
    },
  }
}

/* ---------------------------------- Paths --------------------------------- */

/**
 * n points at equal distances on the straight line from start to goal. `bend` moves them
 * aside by up to that much, most in the middle.
 */
export function straightPath(
  { start, goal }: Problem,
  n: number,
  bend: Config = start.map(() => 0)
): Path {
  return Array.from({ length: n }, (_, i) => {
    const part = (i + 1) / (n + 1)
    // Rounded, so that Node.js and the browser start from the same digits.
    const side = Math.round(Math.sin(Math.PI * part) * 1e12) / 1e12
    return start.map((a, k) => a + part * (goal[k]! - a) + side * bend[k]!)
  })
}

/** The path with its two ends. */
export const whole = ({ start, goal }: Problem, path: Path): Config[] => [
  start,
  ...path,
  goal,
]

/** Where the robot comes closest to an obstacle on the path, also between its points. */
export function closest(problem: Problem, path: Path) {
  const q = whole(problem, path)
  return path
    .map((_, t) => problem.between(q[t + 1]!, q[t + 2]!))
    .reduce(
      (best, next) => (next.D < best.D ? next : best),
      problem.between(q[0]!, q[1]!)
    )
}

/** Its signed distance from that obstacle: the path is free when this is positive. */
export const clearance = (problem: Problem, path: Path) =>
  closest(problem, path).D

export interface Costs {
  /** Obstacle cost, equation (3), and smoothness cost, equation (2), without its weight. */
  obstacle: number
  smooth: number
  /** Equation (1): obstacle + lambda * smooth. */
  total: number
  /** Smallest signed distance at the points of the path only. */
  nearest: number
  length: number
}

/** The costs of a path as sums over its points, with central differences for the speed. */
export function costs(problem: Problem, path: Path): Costs {
  const q = whole(problem, path)
  const n = path.length
  let smooth = 0
  let length = 0
  for (let t = 0; t <= n; t++) {
    let step = 0
    q[t]!.forEach((a, k) => {
      const change = q[t + 1]![k]! - a
      step += change * change
    })
    smooth += step
    length += Math.sqrt(step)
  }
  smooth *= (n + 1) / 2
  const bodies = q.map(problem.body)
  let obstacle = 0
  let nearest = Infinity
  for (let t = 1; t <= n; t++)
    bodies[t]!.forEach(({ x, y }, u) => {
      const { D } = signedDistance(x, y, problem.obstacles, problem.radius)
      nearest = Math.min(nearest, D)
      const after = bodies[t + 1]![u]!
      const before = bodies[t - 1]![u]!
      const vx = after.x - before.x
      const vy = after.y - before.y
      obstacle +=
        (obstacleCost(D, problem.epsilon) * Math.sqrt(vx * vx + vy * vy)) / 2
    })
  return {
    obstacle,
    smooth,
    total: obstacle + problem.lambda * smooth,
    nearest,
    length,
  }
}

/* -------------------------------- Gradients ------------------------------- */

const zeros = (rows: number, columns: number) =>
  Array.from({ length: rows }, () => Array<number>(columns).fill(0))

/**
 * How the total cost changes with each coordinate of each point, divided by h: the exact
 * derivative of the sums in `costs`. It goes to the gradient of the papers as n grows.
 */
export function gradient(problem: Problem, path: Path): number[][] {
  const { epsilon, lambda, obstacles, radius } = problem
  const q = whole(problem, path)
  const n = path.length
  const bodies = q.map(problem.body)
  const size = bodies[0]!.length
  // Cost, unit vector of the motion and push of every body point. The two ends have none.
  const cost = zeros(n + 2, size)
  const ux = zeros(n + 2, size)
  const uy = zeros(n + 2, size)
  const px = zeros(n + 2, size)
  const py = zeros(n + 2, size)
  for (let t = 1; t <= n; t++)
    bodies[t]!.forEach(({ x, y }, u) => {
      const { D, away } = signedDistance(x, y, obstacles, radius)
      const vx = bodies[t + 1]![u]!.x - bodies[t - 1]![u]!.x
      const vy = bodies[t + 1]![u]!.y - bodies[t - 1]![u]!.y
      const speed = Math.sqrt(vx * vx + vy * vy)
      const slope = costSlope(D, epsilon)
      cost[t]![u] = obstacleCost(D, epsilon)
      ux[t]![u] = speed > 0 ? vx / speed : 0
      uy[t]![u] = speed > 0 ? vy / speed : 0
      px[t]![u] = (speed * slope * away[0]) / 2
      py[t]![u] = (speed * slope * away[1]) / 2
    })
  return path.map((point, i) => {
    const t = i + 1
    // The string pulls each point towards the middle between its neighbours.
    const g = point.map(
      (value, k) =>
        -lambda * (n + 1) * (q[t + 1]![k]! - 2 * value + q[t - 1]![k]!)
    )
    bodies[t]!.forEach(({ columns }, u) => {
      const before = cost[t - 1]![u]!
      const after = cost[t + 1]![u]!
      const x =
        px[t]![u]! + (before * ux[t - 1]![u]! - after * ux[t + 1]![u]!) / 2
      const y =
        py[t]![u]! + (before * uy[t - 1]![u]! - after * uy[t + 1]![u]!) / 2
      // The transposed Jacobian turns a push at the body into a push on the joints.
      columns.forEach(([cx, cy], k) => {
        g[k]! += cx * x + cy * y
      })
    })
    return g.map((value) => value * (n + 1))
  })
}

/**
 * The gradient as the papers write it, equations (11) and (12): string, push across the
 * motion and curvature, with central differences for the velocity and the acceleration.
 */
export function paperGradient(problem: Problem, path: Path): number[][] {
  const q = whole(problem, path)
  const rate = path.length + 1
  const bodies = q.map(problem.body)
  return path.map((point, i) => {
    const t = i + 1
    const g = point.map(
      (value, k) =>
        -problem.lambda *
        rate *
        rate *
        (q[t + 1]![k]! - 2 * value + q[t - 1]![k]!)
    )
    bodies[t]!.forEach(({ x, y, columns }, u) => {
      const after = bodies[t + 1]![u]!
      const before = bodies[t - 1]![u]!
      const vx = (rate * (after.x - before.x)) / 2
      const vy = (rate * (after.y - before.y)) / 2
      const speed = Math.sqrt(vx * vx + vy * vy)
      if (speed === 0) return
      const across = (a: number, b: number): Vec2 => {
        const along = (a * vx + b * vy) / (speed * speed)
        return [a - along * vx, b - along * vy]
      }
      const { D, away } = signedDistance(
        x,
        y,
        problem.obstacles,
        problem.radius
      )
      const c = obstacleCost(D, problem.epsilon)
      const slope = costSlope(D, problem.epsilon)
      const [nx, ny] = across(slope * away[0], slope * away[1])
      const [ax, ay] = across(
        rate * rate * (after.x - 2 * x + before.x),
        rate * rate * (after.y - 2 * y + before.y)
      )
      const gx = speed * nx - (c * ax) / speed
      const gy = speed * ny - (c * ay) / speed
      columns.forEach(([cx, cy], k) => {
        g[k]! += cx * gx + cy * gy
      })
    })
    return g
  })
}

/* --------------------------------- Updates -------------------------------- */

/**
 * How far the points of a string between two nails move when these pushes act on them:
 * T x = push, where T has 2 on its diagonal and -1 next to it. Two passes, n steps each.
 */
export function shareWithNeighbors(push: readonly number[]): number[] {
  const n = push.length
  const right = Array<number>(n).fill(0)
  const x = Array<number>(n).fill(0)
  for (let i = 0; i < n; i++) {
    const pivot = i > 0 ? 2 - right[i - 1]! : 2
    right[i] = 1 / pivot
    x[i] = (push[i]! + (i > 0 ? x[i - 1]! : 0)) / pivot
  }
  for (let i = n - 2; i >= 0; i--) x[i]! += right[i]! * x[i + 1]!
  return x
}

/** One update with the covariant gradient, equation (19) with alpha for 1 / eta. */
export function covariantStep(
  path: Path,
  g: readonly (readonly number[])[],
  alpha = 1
): Path {
  const h = 1 / (path.length + 1)
  const moves = path[0]!.map((_, k) =>
    shareWithNeighbors(g.map((row) => row[k]!))
  )
  return path.map((point, t) =>
    point.map((value, k) => value - alpha * h * h * moves[k]![t]!)
  )
}

/** One update that moves every point by its own gradient only, equation (10). */
export function plainStep(
  path: Path,
  g: readonly (readonly number[])[],
  size: number
): Path {
  return path.map((point, t) =>
    point.map((value, k) => value - size * g[t]![k]!)
  )
}

/**
 * Up to `count` covariant updates. An update that would not lower the total cost is halved
 * until it does. The run ends early when even a tiny one does not help.
 */
export function improve(problem: Problem, path: Path, count: number) {
  const paths = [path]
  const values = [costs(problem, path)]
  while (paths.length <= count) {
    const now = paths.at(-1)!
    const g = gradient(problem, now)
    let alpha = 1
    let next: Path | null = null
    for (let tries = 0; tries < 30 && !next; tries++, alpha /= 2) {
      const tried = covariantStep(now, g, alpha)
      const value = costs(problem, tried)
      if (value.total < values.at(-1)!.total) {
        next = tried
        values.push(value)
      }
    }
    if (!next) break
    paths.push(next)
  }
  return { paths, costs: values }
}

/** Number of the first path that touches nothing, or -1. */
export const firstFree = (problem: Problem, paths: readonly Path[]) =>
  paths.findIndex((path) => clearance(problem, path) > 0)

/**
 * Updates of fixed size until the path touches nothing, at most `most`. The plain update
 * takes half of the largest step h^2 / (2 lambda) that keeps a string from swinging.
 */
export function updatesUntilFree(
  problem: Problem,
  n: number,
  way: "alone" | "together",
  most = 300
) {
  const h = 1 / (n + 1)
  let path = straightPath(problem, n)
  for (let count = 0; count <= most; count++) {
    if (clearance(problem, path) > 0) return count
    const g = gradient(problem, path)
    path =
      way === "alone"
        ? plainStep(path, g, (h * h) / (4 * problem.lambda))
        : covariantStep(path, g)
  }
  return -1
}

/** Height of the path where it passes x, between two of its points. */
export function heightAt(problem: Problem, path: Path, x: number) {
  const q = whole(problem, path)
  const t = Math.max(
    1,
    q.findIndex((point) => point[0]! >= x)
  )
  const [ax, ay] = q[t - 1]!
  const [bx, by] = q[t]!
  return ay! + ((x - ax!) / (bx! - ax!)) * (by! - ay!)
}

/* --------------------------------- Scenes --------------------------------- */

const floor = { start: [1, 0], goal: [8.1, 0], epsilon: 0.5, lambda: 0.02 }

/** Two poles stand in the straight way of a disc robot. */
export const twoPoles: Problem = discRobot({
  ...floor,
  radius: 0.3,
  obstacles: [
    { x: 2.9, y: 0.4, r: 0.9 },
    { x: 6.2, y: -0.4, r: 0.9 },
  ],
})

/** The gap between two poles is 0.6 m wide and the robot 0.8 m. */
export const narrowGap: Problem = discRobot({
  ...floor,
  radius: 0.4,
  obstacles: [
    { x: 4, y: 1.2, r: 0.9 },
    { x: 4, y: -1.2, r: 0.9 },
  ],
})

/** Three points of a point robot next to one pole: small enough to work out by hand. */
export const threePoints: Problem = discRobot({
  start: [0, 0],
  goal: [4, 0],
  obstacles: [{ x: 2, y: 0.5, r: 1 }],
  radius: 0,
  epsilon: 0.5,
  lambda: 0.1,
})

const degrees = (...angles: number[]) =>
  angles.map((angle) => (angle * Math.PI) / 180)

/** The arm of the C-Space lesson folds its forearm past the disk B. */
export const foldingArm = (shoulder = 120): Problem =>
  planarArm({
    start: degrees(shoulder, 60),
    goal: degrees(shoulder, 170),
    obstacles: CSPACE_OBSTACLES,
    radius: 0.12,
    epsilon: 0.2,
    lambda: 0.02,
  })
