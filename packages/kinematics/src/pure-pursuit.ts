/**
 * A car that steers towards a point ahead of it on its path (pure pursuit), worked out in
 * the order of Autoware's controller and moved by the vehicle model of its planning
 * simulator.
 *
 * The state is the midpoint of the rear axle, the heading phi and the steering angle psi of
 * the car-like robot in Modern Robotics section 13.3.1.3, equation (13.16). The curvature
 * towards the goal point is equation (4) of Snider, CMU-RI-TR-09-08.
 */

/** Sample vehicle in metres and radians: vehicle_info.param.yaml of Autoware. */
export const WHEELBASE = 2.79
export const TRACK = 1.64
export const WHEEL_RADIUS = 0.383
export const WHEEL_WIDTH = 0.235
export const FRONT_OVERHANG = 1
export const REAR_OVERHANG = 1.1
/** From the middle of the car to its side. */
export const HALF_WIDTH = TRACK / 2 + 0.128
export const MAX_STEER = 0.7
/** Its steering, in seconds and rad/s: simulator_model.param.yaml. */
export const STEER_DELAY = 0.24
export const STEER_LAG = 0.27
const STEER_RATE = 5
/** Seconds between two steps of the simulator. */
export const TICK = 0.025

/** Look-ahead rule: pure_pursuit.param.yaml of Autoware. */
export const LOOKAHEAD_MIN = 4.35
export const LOOKAHEAD_MAX = 15
export const PREVIEW_TIME = 2.4
const CURVATURE_RATIO = 120
const ERROR_RATIO = 3.6
const ERROR_THRESHOLD = 0.5
/** Metres between two path points, and from a point to its neighbours for the curvature. */
export const SPACING = 0.1
const CURVATURE_REACH = 4
/** A path point farther away than this, or turned more than 45 degrees, is not the nearest. */
export const LOST_DISTANCE = 3
const LOST_COSINE = Math.SQRT1_2
const SEARCH_REACH = Math.round(8 / SPACING)

export type Point = readonly [number, number]
export interface Pose {
  x: number
  y: number
  phi: number
}
export interface PathPoint extends Pose {
  /** Distance along the path. */
  s: number
}

const clamp = (value: number, low: number, high: number) =>
  Math.min(Math.max(value, low), high)

/** A point of the map in the frame of the car: metres ahead of the rear axle and to its left. */
export function toCar(pose: Pose, point: Point): Point {
  const dx = point[0] - pose.x
  const dy = point[1] - pose.y
  const cos = Math.cos(pose.phi)
  const sin = Math.sin(pose.phi)
  return [cos * dx + sin * dy, cos * dy - sin * dx]
}

/** Curvature of the circle that leaves the rear axle along the heading and meets the goal. */
export function pursuitCurvature(ahead: number, left: number) {
  return (2 * left) / (ahead * ahead + left * left)
}

/** Points on that circle from the rear axle to the goal, both in the frame of the map. */
export function arcTo(pose: Pose, goal: Point, parts = 16) {
  const [ahead, left] = toCar(pose, goal)
  const turn = 2 * Math.atan2(left, ahead)
  const chord = Math.hypot(ahead, left)
  return Array.from({ length: parts + 1 }, (_, i): Point => {
    const part = (turn * i) / parts
    const reach =
      Math.abs(turn) < 1e-6
        ? (chord * i) / parts
        : (chord * Math.sin(part / 2)) / Math.sin(turn / 2)
    const heading = pose.phi + part / 2
    return [
      pose.x + reach * Math.cos(heading),
      pose.y + reach * Math.sin(heading),
    ]
  })
}

/** Steering angle that drives the rear axle along a circle of this curvature. */
export const steerFor = (curvature: number) =>
  clamp(Math.atan(WHEELBASE * curvature), -MAX_STEER, MAX_STEER)

/** Curvature driven at a steering angle, tan(psi) / l. */
export const curvatureFor = (steer: number) => Math.tan(steer) / WHEELBASE

/** Left and right front wheel angle that share one centre of rotation (Figure 13.10). */
export function wheelAngles(curvature: number): Point {
  const turn = WHEELBASE * curvature
  const half = (TRACK / 2) * curvature
  return [Math.atan(turn / (1 - half)), Math.atan(turn / (1 + half))]
}

/** The three terms and the clamped sum of Autoware's look-ahead distance. */
export function lookaheadRule(speed: number, curvature: number, error: number) {
  const bySpeed = PREVIEW_TIME * Math.abs(speed)
  const byCurvature = -CURVATURE_RATIO * Math.abs(curvature)
  const byError =
    Math.abs(error) >= ERROR_THRESHOLD ? ERROR_RATIO * Math.abs(error) : 0
  return {
    bySpeed,
    byCurvature,
    byError,
    distance: clamp(
      bySpeed + byCurvature + byError,
      LOOKAHEAD_MIN,
      LOOKAHEAD_MAX
    ),
  }
}

/** Straight road along x, a left corner of 90 degrees, then a straight road along y. */
export function cornerPath(before: number, radius: number, after: number) {
  const arc = (radius * Math.PI) / 2
  const length = before + arc + after
  const points: PathPoint[] = []
  const count = Math.round(length / SPACING)
  for (let i = 0; i <= count; i++) {
    const s = (length * i) / count
    if (s <= before) points.push({ s, x: s, y: 0, phi: 0 })
    else if (s <= before + arc) {
      const phi = (s - before) / radius
      points.push({
        s,
        x: before + radius * Math.sin(phi),
        y: radius * (1 - Math.cos(phi)),
        phi,
      })
    } else
      points.push({
        s,
        x: before + radius,
        y: radius + (s - before - arc),
        phi: Math.PI / 2,
      })
  }
  return points
}

/** Path through these points along straight lines, for a plan that was recorded. */
export function pathThrough(points: readonly Point[]) {
  const path: PathPoint[] = []
  let start = 0
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1]!
    const [nextX, nextY] = points[i]!
    const length = Math.hypot(nextX - x, nextY - y)
    const phi = Math.atan2(nextY - y, nextX - x)
    while (path.length * SPACING < start + length) {
      const s = path.length * SPACING
      path.push({
        s,
        x: x + (s - start) * Math.cos(phi),
        y: y + (s - start) * Math.sin(phi),
        phi,
      })
    }
    start += length
  }
  return path
}

/**
 * Nearest path point within Autoware's limits, or -1 when the car has lost the path. A
 * moving car only needs to search near its last index: no point farther than 8 m along the
 * path can lie within 3 m of it.
 */
export function nearestIndex(
  path: readonly PathPoint[],
  pose: Pose,
  last?: number
) {
  const from = last === undefined ? 0 : Math.max(0, last - SEARCH_REACH)
  const to = last === undefined ? path.length : last + SEARCH_REACH
  let best = -1
  let least = LOST_DISTANCE * LOST_DISTANCE
  for (let i = from; i < to && i < path.length; i++) {
    const { x, y, phi } = path[i]!
    const square = (x - pose.x) ** 2 + (y - pose.y) ** 2
    if (square > least || (best >= 0 && square === least)) continue
    if (Math.cos(pose.phi - phi) < LOST_COSINE) continue
    best = i
    least = square
  }
  return best
}

/** Distance from the path, positive when the car is to its left. */
export function pathError(
  path: readonly PathPoint[],
  pose: Pose,
  near: number
) {
  const { x, y, phi } = path[near]!
  return Math.cos(phi) * (pose.y - y) - Math.sin(phi) * (pose.x - x)
}

/** Curvature of the circle through the nearest point and its neighbours 4 m away. */
export function curvatureAt(path: readonly PathPoint[], near: number) {
  const reach = Math.round(CURVATURE_REACH / SPACING)
  const a = path[near - reach]
  const b = path[near]
  const c = path[near + reach]
  if (!a || !b || !c) return 0
  const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
  const sides =
    Math.hypot(b.x - a.x, b.y - a.y) *
    Math.hypot(c.x - b.x, c.y - b.y) *
    Math.hypot(a.x - c.x, a.y - c.y)
  return (2 * cross) / sides
}

/** Where the look-ahead circle around the rear axle meets the path in front of the car. */
export function goalPoint(
  path: readonly PathPoint[],
  pose: Pose,
  near: number,
  distance: number
): Point | undefined {
  const cos = Math.cos(pose.phi)
  const sin = Math.sin(pose.phi)
  let next = near
  for (; next < path.length - 1; next++) {
    const dx = path[next]!.x - pose.x
    const dy = path[next]!.y - pose.y
    const ahead = cos * dx + sin * dy >= 0
    if (ahead && dx * dx + dy * dy > distance * distance) break
  }
  const end = path[next]!
  const start = path[Math.max(next - 1, 0)]!
  const length = Math.hypot(end.x - start.x, end.y - start.y)
  const ux = (end.x - start.x) / length
  const uy = (end.y - start.y) / length
  // Foot of the perpendicular from the rear axle, then along the segment to the circle.
  const along = ux * (pose.x - start.x) + uy * (pose.y - start.y)
  const footX = start.x + along * ux
  const footY = start.y + along * uy
  const aside = Math.hypot(pose.x - footX, pose.y - footY)
  if (aside > distance) return undefined
  const reach = Math.sqrt(distance * distance - aside * aside)
  return [footX + reach * ux, footY + reach * uy]
}

/**
 * What the controller works out from one pose: the nearest point, the look-ahead distance,
 * the goal and the steering command. Undefined when the path is lost.
 */
export function aimAt(
  path: readonly PathPoint[],
  pose: Pose,
  speed: number,
  lookahead: number | "rule",
  last?: number
) {
  const near = nearestIndex(path, pose, last)
  if (near < 0) return undefined
  const error = pathError(path, pose, near)
  const distance =
    lookahead === "rule"
      ? lookaheadRule(speed, curvatureAt(path, near), error).distance
      : lookahead
  const goal = goalPoint(path, pose, near, distance)
  if (!goal) return undefined
  return {
    near,
    error,
    lookahead: distance,
    goal,
    command: steerFor(pursuitCurvature(...toCar(pose, goal))),
  }
}

export interface CarState extends Pose {
  steer: number
}

/** One Runge-Kutta step of (13.16) at constant speed with a first-order steering lag. */
export function stepCar(
  state: CarState,
  command: number,
  speed: number,
  lag: number
): CarState {
  const rate = ({ phi, steer }: CarState): CarState => ({
    x: speed * Math.cos(phi),
    y: speed * Math.sin(phi),
    phi: (speed * Math.tan(steer)) / WHEELBASE,
    steer:
      lag > 0 ? clamp((command - steer) / lag, -STEER_RATE, STEER_RATE) : 0,
  })
  const shift = (k: CarState, h: number): CarState => ({
    x: state.x + h * k.x,
    y: state.y + h * k.y,
    phi: state.phi + h * k.phi,
    steer: state.steer + h * k.steer,
  })
  if (lag <= 0) state = { ...state, steer: command }
  const a = rate(state)
  const b = rate(shift(a, TICK / 2))
  const c = rate(shift(b, TICK / 2))
  const d = rate(shift(c, TICK))
  const mean = (key: keyof CarState) =>
    state[key] + (TICK / 6) * (a[key] + 2 * b[key] + 2 * c[key] + d[key])
  return {
    x: mean("x"),
    y: mean("y"),
    phi: mean("phi"),
    steer: mean("steer"),
  }
}

export interface PursuitOptions {
  speed: number
  /** Metres to look ahead, or Autoware's rule. */
  lookahead: number | "rule"
  /** Dead time and time constant of the steering in seconds. */
  delay?: number
  lag?: number
  /**
   * Steer from the pose that the commands still waiting lead to. Autoware's MPC controller
   * starts its prediction this way; its pure pursuit controller does not.
   */
  compensate?: boolean
  /** Metres to the left of the path at the start. */
  offset?: number
  seconds?: number
}

export interface PursuitSample extends CarState {
  t: number
  /** Where the controller saw the car: its pose, or the predicted one. */
  seen: Pose
  command: number
  lookahead: number
  goal: Point
  error: number
  near: number
}

/** Drives along a path until its last metres, the time limit, or until the path is lost. */
export function pursue(
  path: readonly PathPoint[],
  {
    speed,
    lookahead,
    delay = STEER_DELAY,
    lag = STEER_LAG,
    compensate = false,
    offset = 0,
    seconds = 60,
  }: PursuitOptions
) {
  const first = path[0]!
  const length = path.at(-1)!.s
  let state: CarState = {
    x: first.x - offset * Math.sin(first.phi),
    y: first.y + offset * Math.cos(first.phi),
    phi: first.phi,
    steer: 0,
  }
  const waiting = Array<number>(Math.round(delay / TICK)).fill(0)
  const samples: PursuitSample[] = []
  for (let k = 0; k * TICK <= seconds; k++) {
    const near = nearestIndex(path, state, samples.at(-1)?.near)
    if (near < 0) return { samples, lost: true }
    const seen = compensate
      ? waiting.reduce((next, steer) => stepCar(next, steer, speed, lag), state)
      : state
    const aim = aimAt(path, seen, speed, lookahead, near)
    if (!aim) return { samples, lost: true }
    samples.push({
      ...state,
      ...aim,
      t: k * TICK,
      seen,
      error: pathError(path, state, near),
      near,
    })
    if (path[near]!.s >= length - speed * TICK) break
    waiting.push(aim.command)
    state = stepCar(state, waiting.shift()!, speed, lag)
  }
  return { samples, lost: false }
}
