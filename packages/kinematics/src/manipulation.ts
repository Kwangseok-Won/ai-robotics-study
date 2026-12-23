/**
 * Moving things without gripping them: Section 12.3 of Modern Robotics (Lynch and Park, May
 * 2017 preprint, pp. 494-501).
 *
 * Forces are multiples of the weight of the body (m g = 1), accelerations are multiples of g
 * and lengths are in metres, unless a comment says otherwise.
 */

import type { Vec2 } from "./camera"

/* ------------------------- A stick on two fingers -------------------------- */

/** Length of the stick of Example 12.10, in metres. */
export const STICK_LENGTH = 1

export interface FingerFriction {
  /** Kinetic friction coefficient at the left and at the right finger. */
  left: number
  right: number
  /** Static over kinetic friction coefficient, 1 or more, the same at both fingers. */
  ratio: number
}

export interface StickState {
  /** Positions of the two fingers and of the stick's centre of mass. */
  left: number
  right: number
  center: number
  /**
   * The finger that the stick does not slip on: "both" at rest, "neither" while the stick
   * slips on both fingers.
   */
  holds: "both" | "left" | "right" | "neither"
  /** What the right finger did last. */
  moved: "in" | "out" | null
  /** false once a finger has left the stick or has passed the centre of mass. */
  onFingers: boolean
}

/** Left finger near 10 cm, right finger near 60 cm, the centre of mass at 50 cm. */
export const STICK_START: StickState = {
  left: 0.1,
  right: 0.6,
  center: 0.5,
  holds: "both",
  moved: null,
  onFingers: true,
}

/** The right finger stops here, before the two fingers of the experiments touch. */
export const STICK_STOP = 0.14

/**
 * Share of the weight on each finger. The moments about the centre of mass cancel, so the
 * finger that is closer to it carries more.
 */
export function fingerLoads(stick: {
  left: number
  right: number
  center: number
}): { left: number; right: number } {
  const span = stick.right - stick.left
  return {
    left: (stick.right - stick.center) / span,
    right: (stick.center - stick.left) / span,
  }
}

/**
 * Moves the right finger slowly to `to` while the left one stays, Exercise 12.29. All forces
 * are in balance at each moment (12.32). `path` lists the places where the stick starts to
 * slip on another finger, with the first and the last place.
 *
 * Both fingers feel the same friction force, one to the left and one to the right. The stick
 * slips on the finger whose largest friction is smaller, and there the force is the kinetic
 * one. It goes on until that force has grown to the static limit of the other finger.
 */
export function moveRightFinger(
  start: StickState,
  to: number,
  friction: FingerFriction
): { stick: StickState; path: StickState[] } {
  const path = [start]
  if (!start.onFingers || to === start.right) return { stick: start, path }
  const { left } = start
  const moved = to < start.right ? "in" : "out"
  // The kinetic friction is equal at both fingers when (center - left) is this many times
  // (right - center).
  const balance = friction.left / friction.right
  let { right, center, holds } = start
  if (moved !== start.moved) {
    const surplus = center - left - balance * (right - center)
    if (Math.abs(surplus) > 1e-12) holds = surplus > 0 ? "right" : "left"
    // At a tie the stick may stay on either finger. Moving apart, this model keeps it on
    // the finger that stands still.
    else if (moved === "out") holds = "left"
    else holds = friction.ratio > 1 ? "right" : "neither"
  }
  const note = () => {
    const stick = {
      left,
      right,
      center,
      holds,
      moved,
      onFingers:
        center >= left &&
        center <= right &&
        right <= center + STICK_LENGTH / 2 &&
        left >= center - STICK_LENGTH / 2,
    } satisfies StickState
    path.push(stick)
    return stick
  }
  while (moved === "in") {
    if (holds === "neither") {
      center = left + ((to - left) * balance) / (1 + balance)
      break
    }
    // How far the finger moves before the other finger starts to slip.
    const travel =
      holds === "right"
        ? center - left - (balance / friction.ratio) * (right - center)
        : right - center - (center - left) / (balance * friction.ratio)
    if (right - travel <= to) {
      if (holds === "right") center -= right - to
      break
    }
    right -= travel
    if (holds === "right") center -= travel
    if (friction.ratio > 1) holds = holds === "right" ? "left" : "right"
    else holds = "neither"
    note()
  }
  // Moving apart, the finger that slips carries less and less, so nothing changes any more.
  if (moved === "out" && holds === "right") center += to - right
  right = to
  return { stick: note(), path }
}

/**
 * Largest acceleration that friction can give the stick towards the left finger while it
 * slips on both, over g: the right finger pulls it along and the left one holds it back.
 */
export function stickPull(
  stick: { left: number; right: number; center: number },
  friction: { left: number; right: number }
): number {
  const load = fingerLoads(stick)
  return friction.right * load.right - friction.left * load.left
}

/* ----------------------- A block on two moving fingers --------------------- */

/** Contact points of Example 12.9, seen from the centre of mass, and the block around it. */
export const CARRIED_BLOCK = {
  lower: [-3, -1] as Vec2,
  upper: [1, 1] as Vec2,
  corners: [
    [-4, -1],
    [1, -1],
    [1, 2],
    [-4, 2],
  ] as readonly Vec2[],
}

export interface CarriedBlock {
  /** The lower finger pushes up with the weight of the block. */
  normal: number
  /** Friction at the lower finger, positive to the right. */
  friction: number
  /** The upper finger has no friction and pushes to the left. */
  push: number
  /** true while the block can stay where it is on the fingers. */
  holds: boolean
}

/**
 * Forces that keep the block at rest on two fingers that accelerate to the left with
 * `acceleration`: the two components of Newton's law and the moments about the centre of mass.
 */
export function carriedBlock(acceleration: number, mu: number): CarriedBlock {
  const { lower, upper } = CARRIED_BLOCK
  const friction = (-lower[0] - upper[1] * acceleration) / (upper[1] - lower[1])
  const push = friction + acceleration
  return {
    normal: 1,
    friction,
    push,
    holds: Math.abs(friction) <= mu * (1 + 1e-12) && push >= 0,
  }
}

/** Smallest and largest acceleration to the left that hold the block. */
export function carryingRange(mu: number): [number, number] {
  const { lower, upper } = CARRIED_BLOCK
  const reach = mu * (upper[1] - lower[1])
  return [(-lower[0] - reach) / upper[1], (-lower[0] + reach) / upper[1]]
}

/**
 * k1, k2 and k3 of (12.33) for mu = 1 with a_x = -acceleration. F1 and F2 are the left and the
 * right edge of the friction cone, each a unit force, and F3 is the push of the upper finger.
 */
export function carryingWeights(
  acceleration: number
): [number, number, number] {
  const { friction, push } = carriedBlock(acceleration, 1)
  return [(1 - friction) / Math.SQRT2, (1 + friction) / Math.SQRT2, push]
}

/* ------------------------------ Linear program ----------------------------- */

/**
 * x >= 0 with A x = b and the smallest c . x, or null when no x fits. Simplex method in two
 * phases with Bland's rule, for the small and bounded problems of this file.
 */
export function linearProgram(
  c: readonly number[],
  A: readonly (readonly number[])[],
  b: readonly number[]
): number[] | null {
  const tol = 1e-10
  const rows = A.length
  const columns = c.length
  // One artificial variable for each row makes the first corner.
  const table = A.map((row, i) => {
    const sign = b[i]! < 0 ? -1 : 1
    return [
      ...row.map((v) => sign * v),
      ...b.map((_, k) => Number(k === i)),
      sign * b[i]!,
    ]
  })
  const basis = b.map((_, i) => columns + i)
  const last = columns + rows

  const pivot = (r: number, s: number) => {
    const row = table[r]!
    const p = row[s]!
    for (let k = 0; k <= last; k++) row[k] = row[k]! / p
    for (let i = 0; i < rows; i++) {
      const factor = i === r ? 0 : table[i]![s]!
      if (factor)
        for (let k = 0; k <= last; k++)
          table[i]![k] = table[i]![k]! - factor * row[k]!
    }
    basis[r] = s
  }
  /** Walks from corner to corner while the cost falls; only the first `count` may enter. */
  const minimise = (cost: readonly number[], count: number) => {
    for (;;) {
      const entering = Array.from({ length: count }, (_, s) => s).find((s) => {
        if (basis.includes(s)) return false
        let reduced = cost[s]!
        for (let i = 0; i < rows; i++)
          reduced -= cost[basis[i]!]! * table[i]![s]!
        return reduced < -tol
      })
      if (entering === undefined) return
      let leaving = -1
      for (let i = 0; i < rows; i++) {
        if (table[i]![entering]! <= tol) continue
        const step = table[i]![last]! / table[i]![entering]!
        const best =
          leaving < 0
            ? Infinity
            : table[leaving]![last]! / table[leaving]![entering]!
        if (
          step < best - tol ||
          (step <= best + tol && basis[i]! < (basis[leaving] ?? Infinity))
        )
          leaving = i
      }
      if (leaving < 0) throw new RangeError("the cost has no smallest value")
      pivot(leaving, entering)
    }
  }

  const artificial = [...c.map(() => 0), ...b.map(() => 1)]
  minimise(artificial, columns)
  let missing = 0
  for (let i = 0; i < rows; i++)
    if (basis[i]! >= columns) missing += table[i]![last]!
  if (missing > 1e-9) return null
  // An artificial variable that is still in the basis is zero: exchange it if possible.
  for (let i = 0; i < rows; i++) {
    if (basis[i]! < columns) continue
    const s = table[i]!.findIndex((v, k) => k < columns && Math.abs(v) > 1e-9)
    if (s >= 0) pivot(i, s)
  }
  minimise([...c, ...b.map(() => 0)], columns)
  const x = c.map(() => 0)
  basis.forEach((s, i) => {
    if (s < columns) x[s] = table[i]![last]!
  })
  return x
}

/* ------------------------ Stones that lean on each other ------------------- */

export interface Stone {
  corners: readonly Vec2[]
  center: Vec2
  /** Share of the weight of the whole assembly. */
  weight: number
}

export interface StoneContact {
  at: Vec2
  /** Unit normal into the stone `stone`. */
  normal: Vec2
  stone: number
  /** The stone on the other side, or null for the tray. */
  other: number | null
}

/** Area and centroid of a polygon with counterclockwise corners. */
function centroid(corners: readonly Vec2[]): { area: number; center: Vec2 } {
  let area = 0
  let x = 0
  let y = 0
  corners.forEach(([x1, y1], i) => {
    const [x2, y2] = corners[(i + 1) % corners.length]!
    const cross = x1 * y2 - x2 * y1
    area += cross / 2
    x += ((x1 + x2) * cross) / 6
    y += ((y1 + y2) * cross) / 6
  })
  return { area, center: [x / area, y / area] }
}

const H = Math.sqrt(3) / 2

/**
 * The arch of Example 12.11 from three equal trapezoids, the upper half of a hexagonal ring.
 * Lengths are multiples of the short side.
 */
export const ARCH: readonly Stone[] = [
  [
    [-2, 0],
    [-1, 0],
    [-0.5, H],
    [-1, 2 * H],
  ],
  [
    [1, 2 * H],
    [0.5, H],
    [1, 0],
    [2, 0],
  ],
  [
    [-0.5, H],
    [0.5, H],
    [1, 2 * H],
    [-1, 2 * H],
  ],
].map((corners) => ({
  corners: corners as unknown as readonly Vec2[],
  center: centroid(corners as unknown as readonly Vec2[]).center,
  weight: 1 / 3,
}))

/** The eight contact points: four on the tray, two on each joint of the upper stone. */
export const ARCH_CONTACTS: readonly StoneContact[] = [
  { at: [-2, 0], normal: [0, 1], stone: 0, other: null },
  { at: [-1, 0], normal: [0, 1], stone: 0, other: null },
  { at: [-0.5, H], normal: [-H, -0.5], stone: 0, other: 2 },
  { at: [-1, 2 * H], normal: [-H, -0.5], stone: 0, other: 2 },
  { at: [0.5, H], normal: [H, -0.5], stone: 1, other: 2 },
  { at: [1, 2 * H], normal: [H, -0.5], stone: 1, other: 2 },
  { at: [1, 0], normal: [0, 1], stone: 1, other: null },
  { at: [2, 0], normal: [0, 1], stone: 1, other: null },
]

export interface StoneForce {
  /** Along the normal of the contact. */
  normal: number
  /** Along the tangent, a quarter turn counterclockwise from the normal. */
  tangent: number
}

/**
 * Contact forces that let every stone follow the tray, which accelerates to the left, or null
 * when there are none: k >= 0 for the two edges of each friction cone and three equations for
 * each stone, Exercises 12.30 and 12.31. Of the many solutions this one keeps the forces as far
 * from the edges of their cones as it can.
 */
export function stoneForces(
  stones: readonly Stone[],
  contacts: readonly StoneContact[],
  mu: number,
  acceleration = 0
): StoneForce[] | null {
  const edges = contacts.flatMap(({ at, normal: [nx, ny], stone, other }) =>
    [1, -1].map((side) => {
      const fx = nx - side * mu * ny
      const fy = ny + side * mu * nx
      const wrench = [at[0] * fy - at[1] * fx, fx, fy]
      return stones.flatMap((_, i) =>
        wrench.map((v) => (i === stone ? v : i === other ? -v : 0))
      )
    })
  )
  // Each stone needs the wrench that carries its weight and accelerates it, about the origin.
  const needed = stones.flatMap(({ center: [x, y], weight }) => [
    weight * (x + y * acceleration),
    -weight * acceleration,
    weight,
  ])
  // Every k is this common margin plus a rest: the largest margin wins.
  const matrix = needed.map((_, i) => {
    const row = edges.map((edge) => edge[i]!)
    return [...row, row.reduce((sum, v) => sum + v, 0)]
  })
  const x = linearProgram([...edges.map(() => 0), -1], matrix, needed)
  if (!x) return null
  const margin = x[edges.length]!
  return contacts.map((_, i) => {
    const left = x[2 * i]! + margin
    const right = x[2 * i + 1]! + margin
    return { normal: left + right, tangent: mu * (left - right) }
  })
}

/**
 * Smallest friction coefficient with which the arch keeps together on a tray that accelerates
 * to the side, or Infinity when no friction is enough.
 */
export function archFriction(acceleration: number): number {
  let low = 0
  let high = 8
  if (!stoneForces(ARCH, ARCH_CONTACTS, high, acceleration)) return Infinity
  while (high - low > 1e-7) {
    const mu = (low + high) / 2
    if (stoneForces(ARCH, ARCH_CONTACTS, mu, acceleration)) high = mu
    else low = mu
  }
  return high
}

/** Largest acceleration of the tray that the arch survives, 0 when it cannot even stand. */
export function archAcceleration(mu: number): number {
  let low = 0
  let high = 4
  if (!stoneForces(ARCH, ARCH_CONTACTS, mu, low)) return 0
  while (high - low > 1e-7) {
    const a = (low + high) / 2
    if (stoneForces(ARCH, ARCH_CONTACTS, mu, a)) low = a
    else high = a
  }
  return low
}

/* ------------------------------ A cup on a tray ---------------------------- */

export interface Cup {
  /** Height of the centre of mass above the tray, in metres. */
  height: number
  /** Radius of the foot, in metres. */
  radius: number
  mu: number
}

/**
 * A cup on a tray with the horizontal acceleration `acceleration`. The force of the tray
 * points at the centre of mass, and its line starts `offset` metres behind the middle of the
 * foot. The cup slides when the offset exceeds mu times the height, and tips when it exceeds
 * the radius of the foot.
 */
export function cupOnTray(cup: Cup, acceleration: number) {
  const offset = cup.height * acceleration
  return {
    offset,
    slides: offset > cup.mu * cup.height * (1 + 1e-12),
    tips: offset > cup.radius * (1 + 1e-12),
  }
}
