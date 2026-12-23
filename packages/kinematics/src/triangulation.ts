/**
 * Triangles that locate things: a pillar from two bearings (ASA), a robot from two or three
 * ranges (trilateration), a landmark from one range and one angle (SSA), the gap between two
 * neighbouring range readings (SAS) in single precision, and the closest points of two lines of
 * sight. Lengths in metres, angles in radians.
 */

export type Point = readonly [number, number]
export type Point3 = readonly [number, number, number]

/* ------------------------- Two bearings (ASA) ------------------------- */

/**
 * The point that two cameras at (-l/2, 0) and (l/2, 0) see under the interior angles alpha and
 * beta, measured from the baseline. Law of sines: the third angle is pi - alpha - beta, so the
 * side from the first camera is l sin(beta) / sin(alpha + beta), and the height is that side
 * times sin(alpha). null when the two rays never meet (alpha + beta >= pi).
 */
export function bearingFix(
  baseline: number,
  alpha: number,
  beta: number
): Point | null {
  if (!(alpha + beta < Math.PI)) return null
  const side = (baseline * Math.sin(beta)) / Math.sin(alpha + beta)
  return [-baseline / 2 + side * Math.cos(alpha), side * Math.sin(alpha)]
}

/** The angle under which each camera sees a pillar straight ahead of the middle of the baseline. */
export function baseAngle(distance: number, baseline: number): number {
  return Math.atan2(distance, baseline / 2)
}

/**
 * Where the pillar can stand when each of the two angles may be wrong by up to `tolerance`. The
 * two wedges overlap in a quadrilateral with the corners near, left, far and right. If the two
 * outer rays never meet, the region is open and `far` is null.
 */
export function bearingRegion(
  distance: number,
  baseline: number,
  tolerance: number
) {
  const alpha = baseAngle(distance, baseline)
  const near = bearingFix(baseline, alpha - tolerance, alpha - tolerance)!
  const left = bearingFix(baseline, alpha + tolerance, alpha - tolerance)!
  const right = bearingFix(baseline, alpha - tolerance, alpha + tolerance)!
  const far = bearingFix(baseline, alpha + tolerance, alpha + tolerance)
  return {
    alpha,
    /** The third angle of the triangle, at the pillar. */
    apex: Math.PI - 2 * alpha,
    near,
    left,
    right,
    far,
    /** Farthest and nearest distance that agree with the measurement. */
    range: [near[1], far ? far[1] : Infinity] as [number, number],
    length: far ? far[1] - near[1] : Infinity,
  }
}

/**
 * The largest distance at which the region of bearingRegion is still closed: beyond it the two
 * outer rays are parallel or run apart. From alpha + tolerance = pi / 2.
 */
export function closingDistance(baseline: number, tolerance: number): number {
  return baseline / 2 / Math.tan(tolerance)
}

/**
 * How fast the computed distance changes with one of the two angles, in metres per radian, for a
 * pillar straight ahead: the derivative of l sin(a) sin(b) / sin(a + b) with respect to a at
 * a = b, which is d^2 / l + l / 4.
 */
export function distanceSlope(distance: number, baseline: number): number {
  return (distance * distance) / baseline + baseline / 4
}

/* ---------------------- Ranges (trilateration) ----------------------- */

/** Landmarks of the range exercise and of the MuJoCo lab. */
export const LANDMARKS: readonly Point[] = [
  [0, 0],
  [4, 0],
  [0, 3],
]

export function rangesTo(
  [x, y]: Point,
  landmarks: readonly Point[] = LANDMARKS
): number[] {
  return landmarks.map(([lx, ly]) => Math.hypot(x - lx, y - ly))
}

/**
 * The two points with the distances d1 and d2 from the landmarks (0, 0) and (a, 0). Subtracting
 * the two circle equations leaves x = (a^2 + d1^2 - d2^2) / (2 a), then y = +-sqrt(d1^2 - x^2).
 * Returns the one with y >= 0; the other one is its mirror image (x, -y). null when the circles
 * do not meet.
 */
export function twoRangeFix(a: number, d1: number, d2: number): Point | null {
  const x = (a * a + d1 * d1 - d2 * d2) / (2 * a)
  const square = d1 * d1 - x * x
  if (square < 0) return null
  return [x, Math.sqrt(square)]
}

/**
 * The point from the distances to three landmarks. Subtracting the first circle equation from
 * the other two leaves two linear equations, 2 (Li - L1) . p = d1^2 - di^2 + |Li|^2 - |L1|^2,
 * solved here by Cramer's rule. With exact distances this is the point itself.
 */
export function threeRangeFix(
  distances: readonly number[],
  landmarks: readonly Point[] = LANDMARKS
): Point {
  const [l1, l2, l3] = landmarks as [Point, Point, Point]
  const [d1, d2, d3] = distances as [number, number, number]
  const norm = ([x, y]: Point) => x * x + y * y
  const a11 = 2 * (l2[0] - l1[0])
  const a12 = 2 * (l2[1] - l1[1])
  const a21 = 2 * (l3[0] - l1[0])
  const a22 = 2 * (l3[1] - l1[1])
  const b1 = d1 * d1 - d2 * d2 + norm(l2) - norm(l1)
  const b2 = d1 * d1 - d3 * d3 + norm(l3) - norm(l1)
  const det = a11 * a22 - a12 * a21
  return [(b1 * a22 - a12 * b2) / det, (a11 * b2 - b1 * a21) / det]
}

/** The angle at p between the directions to two landmarks. */
export function angleBetween(p: Point, l1: Point, l2: Point): number {
  const u: Point = [l1[0] - p[0], l1[1] - p[1]]
  const v: Point = [l2[0] - p[0], l2[1] - p[1]]
  return Math.atan2(
    Math.abs(u[0] * v[1] - u[1] * v[0]),
    u[0] * v[0] + u[1] * v[1]
  )
}

/**
 * The place that a robot at `robot` works out when its first distance is measured `error` too
 * long, with two or with three landmarks, and how far that place is from the robot. With two
 * landmarks the robot is taken to know that it stands on the side y >= 0.
 */
export function rangeFix(robot: Point, error: number, count: 2 | 3) {
  const d = rangesTo(robot)
  d[0]! += error
  const fix =
    count === 2 ? twoRangeFix(LANDMARKS[1]![0], d[0]!, d[1]!) : threeRangeFix(d)
  return {
    distances: d,
    fix,
    shift: fix ? Math.hypot(fix[0] - robot[0], fix[1] - robot[1]) : null,
  }
}

/* --------------------- One range and one angle (SSA) --------------------- */

/**
 * The robot is r1 away from landmark 1 and sees landmark 2 under the angle rho beside it; the
 * map says that the landmarks are d apart. The possible distances to landmark 2 are the positive
 * roots of r2^2 - 2 r1 cos(rho) r2 + r1^2 - d^2 = 0 (law of cosines), in rising order: none,
 * one or two.
 */
export function rangeAndAngle(r1: number, rho: number, d: number): number[] {
  return sightCrossings(r1, rho, d).filter((r2) => r2 > 1e-9)
}

/**
 * All places where the circle of radius d about landmark 1 meets the line of sight to landmark
 * 2, as signed distances from the robot. A negative one lies behind the robot.
 */
export function sightCrossings(r1: number, rho: number, d: number): number[] {
  const height = r1 * Math.sin(rho)
  const foot = r1 * Math.cos(rho)
  const square = d * d - height * height
  // The circle of radius d touches the line of sight.
  if (Math.abs(square) < 1e-9) return [foot]
  if (square < 0) return []
  const half = Math.sqrt(square)
  return [foot - half, foot + half]
}

/* ------------------- The gap between two readings (SAS) ------------------- */

const f = Math.fround

/**
 * The third side in single precision with the law of cosines as it is usually written,
 * c^2 = a^2 + b^2 - 2 a b cos(gamma). Every operation is rounded to float32.
 */
export function gapCosine32(a: number, b: number, gamma: number): number {
  a = f(a)
  b = f(b)
  const cos = f(Math.cos(f(gamma)))
  const squares = f(f(a * a) + f(b * b))
  return f(Math.sqrt(f(squares - f(f(f(2 * a) * b) * cos))))
}

/**
 * The same side from c^2 = (a - b)^2 + 4 a b sin^2(gamma / 2), in single precision. Nothing large
 * is subtracted here.
 */
export function gapHalfAngle32(a: number, b: number, gamma: number): number {
  a = f(a)
  b = f(b)
  const sin = f(Math.sin(f(f(gamma) / 2)))
  const difference = f(a - b)
  const second = f(f(f(f(4 * a) * b) * sin) * sin)
  return f(Math.sqrt(f(f(difference * difference) + second)))
}

/**
 * The same side with the law of tangents and the law of sines, in single precision:
 * tan((beta - alpha) / 2) = (b - a) / (b + a) cot(gamma / 2), alpha = (pi - gamma - (beta - alpha)) / 2,
 * c = a sin(gamma) / sin(alpha).
 */
export function gapTangent32(a: number, b: number, gamma: number): number {
  a = f(a)
  b = f(b)
  gamma = f(gamma)
  const ratio = f(f(b - a) / f(b + a))
  const delta = f(2 * f(Math.atan(f(ratio / f(Math.tan(f(gamma / 2)))))))
  const alpha = f(f(f(f(Math.PI) - gamma) - delta) / 2)
  return f(f(a * f(Math.sin(gamma))) / f(Math.sin(alpha)))
}

/** The side in double precision from the same float32 inputs, with the form that keeps its digits. */
export function gapReference(a: number, b: number, gamma: number): number {
  a = f(a)
  b = f(b)
  const sin = Math.sin(f(gamma) / 2)
  return Math.sqrt((a - b) * (a - b) + 4 * a * b * sin * sin)
}

/**
 * How many digits at the start of `value` equal those of `reference`, both written with the same
 * number of decimals. Zeros in front of the first other digit do not count.
 */
export function sameDigits(value: string, reference: string): number {
  let count = 0
  let started = false
  for (let i = 0; i < Math.min(value.length, reference.length); i++) {
    if (value[i] !== reference[i]) break
    if (value[i] === ".") continue
    if (value[i] !== "0") started = true
    if (started) count++
  }
  return count
}

/** The number of leading characters that `value` shares with `reference`. */
export function sharedPrefix(value: string, reference: string): number {
  let i = 0
  while (i < value.length && i < reference.length && value[i] === reference[i])
    i++
  return i
}

/* ---------------------- Two lines of sight in space ---------------------- */

const sub = (a: Point3, b: Point3): Point3 => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
]
const dot = (a: Point3, b: Point3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const along = (c: Point3, u: Point3, s: number): Point3 => [
  c[0] + s * u[0],
  c[1] + s * u[1],
  c[2] + s * u[2],
]

/**
 * The points of the lines c1 + s u1 and c2 + t u2 that are closest to each other. The segment
 * between them is perpendicular to both lines, which gives two equations with dot products.
 * `mid` is the middle of that segment and `gap` its length.
 */
export function closestOnLines(c1: Point3, u1: Point3, c2: Point3, u2: Point3) {
  const w = sub(c1, c2)
  const a = dot(u1, u1)
  const b = dot(u1, u2)
  const c = dot(u2, u2)
  const d = dot(u1, w)
  const e = dot(u2, w)
  const det = a * c - b * b
  const s = (b * e - c * d) / det
  const t = (a * e - b * d) / det
  const p1 = along(c1, u1, s)
  const p2 = along(c2, u2, t)
  const mid: Point3 = [
    (p1[0] + p2[0]) / 2,
    (p1[1] + p2[1]) / 2,
    (p1[2] + p2[2]) / 2,
  ]
  return { p1, p2, mid, gap: Math.hypot(...sub(p1, p2)) }
}

/** The two cameras and the ball of the 3D view. */
export const SIGHT = {
  cameras: [
    [-0.25, 0, 1],
    [0.25, 0, 1],
  ] as [Point3, Point3],
  ball: [0, 3, 1] as Point3,
}

/**
 * The second camera of SIGHT points `error` radians away from the ball, towards the upper right
 * as that camera sees it. Returns both directions and what closestOnLines makes of them.
 */
export function sightWithError(error: number) {
  const [c1, c2] = SIGHT.cameras
  const unit = (v: Point3): Point3 => {
    const n = Math.hypot(...v)
    return [v[0] / n, v[1] / n, v[2] / n]
  }
  const u1 = unit(sub(SIGHT.ball, c1))
  const u2 = unit(sub(SIGHT.ball, c2))
  // To the right of the line of sight (horizontal), and upwards at a right angle to both.
  const right = unit([u2[1], -u2[0], 0])
  const up: Point3 = [
    right[1] * u2[2] - right[2] * u2[1],
    right[2] * u2[0] - right[0] * u2[2],
    right[0] * u2[1] - right[1] * u2[0],
  ]
  const k = Math.SQRT1_2 * Math.sin(error)
  const turned: Point3 = [
    Math.cos(error) * u2[0] + k * (right[0] + up[0]),
    Math.cos(error) * u2[1] + k * (right[1] + up[1]),
    Math.cos(error) * u2[2] + k * (right[2] + up[2]),
  ]
  const closest = closestOnLines(c1, u1, c2, turned)
  return {
    u1,
    u2: turned,
    ...closest,
    miss: Math.hypot(...sub(closest.mid, SIGHT.ball)),
  }
}
