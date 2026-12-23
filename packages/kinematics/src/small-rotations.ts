/**
 * Turning a vector in many small steps: the first-order step that makes it grow, the steps that
 * keep its length, the errors of the small-angle approximation, the angle-sum formulas read off
 * a product of two rotations, and the odometry of a robot with two wheels (Modern Robotics
 * Section 13.4). Angles in radians, lengths in metres.
 */

export type Vec2 = readonly [number, number]

/** How one step turns the arrow. */
export type StepRule = "simple" | "normalized" | "half" | "exact"

/**
 * One step by the angle d.
 * - simple: sin d = d and cos d = 1, the tip moves by d at a right angle to the arrow.
 * - normalized: the simple step, then the old length again.
 * - half: with u = d / 2 the matrix ((1 - u^2) I + 2 u J) / (1 + u^2), an exact rotation by
 *   2 arctan(d / 2) (the tangent half-angle formulas with tan(angle / 2) = u).
 * - exact: the rotation matrix of d.
 */
export function rotationStep([x, y]: Vec2, d: number, rule: StepRule): Vec2 {
  if (rule === "simple") return [x - d * y, y + d * x]
  if (rule === "normalized") {
    const shrink = 1 / Math.sqrt(1 + d * d)
    return [(x - d * y) * shrink, (y + d * x) * shrink]
  }
  if (rule === "half") {
    const u = d / 2
    const even = (1 - u * u) / (1 + u * u)
    const odd = (2 * u) / (1 + u * u)
    return [even * x - odd * y, odd * x + even * y]
  }
  const c = Math.cos(d)
  const s = Math.sin(d)
  return [c * x - s * y, s * x + c * y]
}

/** Factor by which one step changes the length: sqrt(1 + d^2) for the simple step, else 1. */
export function stepGrowth(d: number, rule: StepRule): number {
  return rule === "simple" ? Math.sqrt(1 + d * d) : 1
}

/** Angle by which one step really turns the arrow. */
export function stepAngle(d: number, rule: StepRule): number {
  if (rule === "exact") return d
  if (rule === "half") return 2 * Math.atan(d / 2)
  return Math.atan(d)
}

export interface Turn {
  /** Angle of one step. */
  step: number
  /** The arrow before the first step and after each step. */
  points: Vec2[]
  /** Its length at the same moments. */
  lengths: number[]
  /** The angle it has turned by, counted on through full turns. */
  angles: number[]
}

/** Turns the arrow (1, 0) by `total` in `steps` equal steps. */
export function turnBySteps(
  total: number,
  steps: number,
  rule: StepRule
): Turn {
  const step = total / steps
  const points: Vec2[] = [[1, 0]]
  const lengths = [1]
  const angles = [0]
  let point: Vec2 = [1, 0]
  for (let i = 1; i <= steps; i++) {
    const next = rotationStep(point, step, rule)
    // The angle between the old and the new arrow, from their cross and dot products.
    const turned = Math.atan2(
      point[0] * next[1] - point[1] * next[0],
      point[0] * next[0] + point[1] * next[1]
    )
    point = next
    points.push(point)
    lengths.push(Math.hypot(point[0], point[1]))
    angles.push(angles[i - 1]! + turned)
  }
  return { step, points, lengths, angles }
}

/** Length after `steps` simple steps of the angle d: (1 + d^2)^(steps / 2). */
export function lengthAfter(d: number, steps: number): number {
  return Math.exp((steps / 2) * Math.log1p(d * d))
}

/** Number of simple steps of the angle d after which the arrow is `factor` times as long. */
export function stepsUntil(d: number, factor: number): number {
  return (2 * Math.log(factor)) / Math.log1p(d * d)
}

export type Approximation = "sine" | "tangent" | "cosineOne" | "cosineSquare"

/** The value that the approximation puts in the place of the function, for the angle x. */
export function approximate(kind: Approximation, x: number): number {
  if (kind === "sine" || kind === "tangent") return x
  return kind === "cosineOne" ? 1 : 1 - (x * x) / 2
}

/** The function itself. */
export function trueValue(kind: Approximation, x: number): number {
  if (kind === "sine") return Math.sin(x)
  if (kind === "tangent") return Math.tan(x)
  return Math.cos(x)
}

/**
 * Error of a small-angle approximation as a part of the true value, never negative:
 * sin x = x, tan x = x, cos x = 1 and cos x = 1 - x^2 / 2.
 */
export function smallAngleError(kind: Approximation, x: number): number {
  const exact = trueValue(kind, x)
  return Math.abs(approximate(kind, x) - exact) / Math.abs(exact)
}

/** Angle below 90 degrees at which the error reaches `tolerance`, by bisection. */
export function smallAngleLimit(kind: Approximation, tolerance: number) {
  let low = 0
  let high = kind === "cosineSquare" ? 1.2 : 1.5
  for (let i = 0; i < 60; i++) {
    const middle = (low + high) / 2
    if (smallAngleError(kind, middle) < tolerance) low = middle
    else high = middle
  }
  return (low + high) / 2
}

export interface AngleSum {
  /** The arrow (1, 0) turned by a: the new first axis. */
  first: Vec2
  /** That axis turned by a quarter: the new second axis. */
  second: Vec2
  /** cos b along the first axis. */
  foot: Vec2
  /** The arrow turned by a and then by b: foot plus sin b along the second axis. */
  point: Vec2
  /** The four products of the angle-sum formulas. */
  cosCos: number
  sinSin: number
  sinCos: number
  cosSin: number
  /** cos(a + b) and sin(a + b) straight from the functions, to compare with `point`. */
  direct: Vec2
  /** cos a + cos b: what adding the cosines gives instead of the cosine of the sum. */
  cosinesAdded: number
}

/**
 * The first column of R(a) R(b). The point (cos b, sin b) keeps these coordinates in the frame
 * that has turned by a, so it is cos b (cos a, sin a) + sin b (-sin a, cos a):
 * cos(a + b) = cos a cos b - sin a sin b and sin(a + b) = sin a cos b + cos a sin b.
 */
export function angleSum(a: number, b: number): AngleSum {
  const ca = Math.cos(a)
  const sa = Math.sin(a)
  const cb = Math.cos(b)
  const sb = Math.sin(b)
  return {
    first: [ca, sa],
    second: [-sa, ca],
    foot: [cb * ca, cb * sa],
    point: [ca * cb - sa * sb, sa * cb + ca * sb],
    cosCos: ca * cb,
    sinSin: sa * sb,
    sinCos: sa * cb,
    cosSin: ca * sb,
    direct: [Math.cos(a + b), Math.sin(a + b)],
    cosinesAdded: ca + cb,
  }
}

/** Wheel radius and half the distance between the wheels of the robot of the lesson, in m. */
export const WHEEL_RADIUS = 0.05
export const HALF_TRACK = 0.15

/**
 * Equation (13.34): the turn and the way of the chassis from the turns of the left and the
 * right wheel, omega = r (right - left) / (2 d) and v = r (left + right) / 2.
 */
export function chassisMotion(
  left: number,
  right: number,
  radius = WHEEL_RADIUS,
  halfTrack = HALF_TRACK
) {
  return {
    omega: (radius * (right - left)) / (2 * halfTrack),
    way: (radius * (left + right)) / 2,
  }
}

/** The wheel turns that carry the chassis by `omega` along a circle of radius `curve`. */
export function wheelTurns(
  curve: number,
  omega: number,
  radius = WHEEL_RADIUS,
  halfTrack = HALF_TRACK
): { left: number; right: number } {
  return {
    left: ((curve - halfTrack) * omega) / radius,
    right: ((curve + halfTrack) * omega) / radius,
  }
}

/** Which direction and which length one straight piece of the odometry gets. */
export type OdometryRule = "start" | "middle" | "exact"

/**
 * Displacement in the frame of the chassis for the way `way` and the turn `omega`.
 * - start: straight ahead, sin omega = omega and cos omega = 1.
 * - middle: the way along the direction in the middle of the step, omega / 2.
 * - exact: equation (13.35) with v_by = 0, which is the chord: its length is
 *   way sin(omega / 2) / (omega / 2) and its direction omega / 2. Written with
 *   1 - cos omega = 2 sin^2(omega / 2), so that small turns keep their digits.
 */
export function chassisStep(
  way: number,
  omega: number,
  rule: OdometryRule
): Vec2 {
  if (rule === "start") return [way, 0]
  const half = omega / 2
  if (rule === "middle") return [way * Math.cos(half), way * Math.sin(half)]
  if (omega === 0) return [way, 0]
  const chord = (way * Math.sin(half)) / half
  return [chord * Math.cos(half), chord * Math.sin(half)]
}

export interface Pose {
  x: number
  y: number
  phi: number
}

/** Equation (13.36): the step of the chassis turned into the fixed frame and added. */
export function odometryStep(
  pose: Pose,
  way: number,
  omega: number,
  rule: OdometryRule
): Pose {
  const [dx, dy] = chassisStep(way, omega, rule)
  const c = Math.cos(pose.phi)
  const s = Math.sin(pose.phi)
  return {
    x: pose.x + c * dx - s * dy,
    y: pose.y + s * dx + c * dy,
    phi: pose.phi + omega,
  }
}

/**
 * Drives a left turn of `total` along a circle of radius `curve`, starting at the origin and
 * heading along x, and adds the wheel readings in `steps` pieces.
 */
export function driveArc(
  curve: number,
  total: number,
  steps: number,
  rule: OdometryRule
) {
  const omega = total / steps
  const turns = wheelTurns(curve, omega)
  const { way } = chassisMotion(turns.left, turns.right)
  const believed: Pose[] = [{ x: 0, y: 0, phi: 0 }]
  for (let i = 0; i < steps; i++)
    believed.push(odometryStep(believed[i]!, way, omega, rule))
  const actual: Pose[] = believed.map((_, i) => ({
    x: curve * Math.sin(i * omega),
    y: curve * (1 - Math.cos(i * omega)),
    phi: i * omega,
  }))
  const end = believed[steps]!
  const goal = actual[steps]!
  return {
    omega,
    way,
    turns,
    believed,
    actual,
    /** Distance between the believed and the actual place at the end. */
    error: Math.hypot(end.x - goal.x, end.y - goal.y),
  }
}

/** (1 - cos w) / w as it is written in equation (13.35). Loses its digits for small w. */
export function versineDirect(w: number): number {
  return (1 - Math.cos(w)) / w
}

/** The same value from the half angle, 2 sin^2(w / 2) / w. Keeps its digits. */
export function versineHalf(w: number): number {
  const s = Math.sin(w / 2)
  return (2 * s * s) / w
}

export type Vec3 = readonly [number, number, number]
export type Mat3 = [Vec3, Vec3, Vec3]

const multiply = (a: Mat3, b: Mat3): Mat3 =>
  a.map((row) =>
    [0, 1, 2].map(
      (j) => row[0] * b[0][j]! + row[1] * b[1][j]! + row[2] * b[2][j]!
    )
  ) as unknown as Mat3

/** The matrix [w] with [w] p = w x p (Modern Robotics equation (3.30)). */
export function skew([x, y, z]: Vec3): Mat3 {
  return [
    [0, -z, y],
    [z, 0, -x],
    [-y, x, 0],
  ]
}

/** R after `steps` first-order steps R <- R (I + [axis] d), starting from the identity. */
export function firstOrderFrame(axis: Vec3, d: number, steps: number): Mat3 {
  const w = skew(axis)
  const once = w.map((row, i) =>
    row.map((value, j) => (i === j ? 1 : 0) + d * value)
  ) as unknown as Mat3
  let frame: Mat3 = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
  for (let i = 0; i < steps; i++) frame = multiply(frame, once)
  return frame
}

/** Rodrigues' formula (3.51): the rotation by `angle` about the unit vector `axis`. */
export function rotationAbout(axis: Vec3, angle: number): Mat3 {
  const w = skew(axis)
  const ww = multiply(w, w)
  const s = Math.sin(angle)
  const c = 1 - Math.cos(angle)
  return w.map((row, i) =>
    row.map((value, j) => (i === j ? 1 : 0) + s * value + c * ww[i]![j]!)
  ) as unknown as Mat3
}

export const column = (m: Mat3, j: number): Vec3 => [
  m[0][j]!,
  m[1][j]!,
  m[2][j]!,
]

export function determinant(m: Mat3): number {
  const [a, b, c] = m
  return (
    a[0] * (b[1] * c[2] - b[2] * c[1]) -
    a[1] * (b[0] * c[2] - b[2] * c[0]) +
    a[2] * (b[0] * c[1] - b[1] * c[0])
  )
}

/** Lengths of the three columns, angles between them (xy, xz, yz) and the determinant. */
export function frameShape(m: Mat3) {
  const columns = [0, 1, 2].map((j) => column(m, j))
  const lengths = columns.map(([x, y, z]) => Math.sqrt(x * x + y * y + z * z))
  const between = (i: number, j: number) => {
    const [a, b] = [columns[i]!, columns[j]!]
    const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    return Math.acos(dot / (lengths[i]! * lengths[j]!))
  }
  return {
    lengths,
    angles: [between(0, 1), between(0, 2), between(1, 2)],
    determinant: determinant(m),
  }
}

/**
 * Turns the arrow (1, 0) once for every gyro reading (rad/s) taken every `dt` seconds.
 * Returns the arrow after each reading.
 */
export function integrateGyro(
  rates: readonly number[],
  dt: number,
  rule: StepRule
): Vec2[] {
  const arrows: Vec2[] = [[1, 0]]
  rates.forEach((rate, i) =>
    arrows.push(rotationStep(arrows[i]!, rate * dt, rule))
  )
  return arrows
}
