/**
 * Dynamic window approach (DWA) for the lesson on choosing (v, ω) commands.
 *
 * The search follows 동적창.py from section 14.5 of the course book
 * (파이썬 완전 백과사전 vol. 3, playideas/python-book, build-src/vol3/v3c14), so
 * the widget reproduces the velocity-space figure on page 81 of the learner's deck
 * and the numbers of b09_dwa_fan.py:
 *
 * 1. a grid of nV × nW candidates inside the dynamic window, the velocities
 *    reachable from the current (v, ω) within one control period;
 * 2. every candidate is rolled out for `horizon` seconds with the same Euler steps
 *    as the book (turn first, then move);
 * 3. a candidate is discarded when its body touches an obstacle point during the
 *    rollout, or passes closer than its braking distance v² / (2 a_v);
 * 4. the others are scored by the distance from the rollout's end to the goal,
 *    the clearance (capped) and the speed, and the best one is the command.
 *
 * arcDistanceToContact gives the quantity that the original paper's admissibility
 * test uses instead (Fox, Burgard and Thrun 1997, Eq. 14): the distance travelled
 * along the whole circular arc of a constant (v, ω) until the body first touches an
 * obstacle. advanceUnicycle moves the robot exactly along that arc, the motion of
 * the unicycle model of Modern Robotics Eq. (13.18) with constant inputs.
 *
 * Velocities: v in m/s, ω in rad/s, positive ω turns left (counterclockwise).
 */
import type { Vec2 } from "./camera"

/** x, y in metres and heading θ in radians. */
export type DwaPose = readonly [number, number, number]

export interface DwaRobot {
  /** Translational velocity limits (m/s); together with wMax the space V_s. */
  vMin: number
  vMax: number
  /** Rotational velocity limit (rad/s): ω in [-wMax, wMax]. */
  wMax: number
  /** Acceleration limits (m/s², rad/s²). accV also brakes in the safety test. */
  accV: number
  accW: number
  /** Control period (s): the window holds what these accelerations reach in it. */
  period: number
  /** Rollout length and step (s). */
  horizon: number
  rollStep: number
  /** Body radius (m): clearance is measured from a disk of this radius. */
  bodyRadius: number
  /** Only obstacle points closer than this to the robot are used (m). */
  sensorRange: number
  /** Clearance above this adds nothing to the score (m). */
  clearanceCap: number
  /** Candidate grid inside the window. */
  nV: number
  nW: number
  /** Score = -goal × end distance + clearance × min(clearance, cap) + speed × v. */
  weights: { goal: number; clearance: number; speed: number }
}

/** The values of 동적창.py. */
export const DECK_DWA: DwaRobot = {
  vMin: 0,
  vMax: 0.5,
  wMax: 1.5,
  accV: 1.0,
  accW: 3.0,
  period: 0.1,
  horizon: 1.5,
  rollStep: 0.1,
  bodyRadius: 0.2,
  sensorRange: 3.0,
  clearanceCap: 0.5,
  nV: 7,
  nW: 15,
  weights: { goal: 1.0, clearance: 0.6, speed: 0.4 },
}

/** The scene of b09_dwa_fan.py: pillar ahead, goal 2.5 m ahead on the x axis. */
export const DECK_DWA_SCENE = {
  pillarCenter: [1.1, 0.05] as Vec2,
  pillarRadius: 0.25,
  pillarPoints: 40,
  goal: [2.5, 0] as Vec2,
  start: [0, 0, 0] as DwaPose,
  v0: 0.4,
  w0: 0,
}

/** Obstacle points on a circle, as the book samples the pillar (no repeated end). */
export function circlePoints(
  center: Vec2,
  radius: number,
  count: number
): Vec2[] {
  const out: Vec2[] = []
  const step = (2 * Math.PI) / count
  for (let k = 0; k < count; k++) {
    const a = k * step
    out.push([
      center[0] + radius * Math.cos(a),
      center[1] + radius * Math.sin(a),
    ])
  }
  return out
}

/** numpy.linspace(start, stop, num): k × step + start, with the last value = stop. */
export function dwaLinspace(
  start: number,
  stop: number,
  num: number
): number[] {
  if (num < 1) return []
  if (num === 1) return [start]
  const step = (stop - start) / (num - 1)
  const out: number[] = []
  for (let k = 0; k < num; k++)
    out.push(k === num - 1 ? stop : k * step + start)
  return out
}

export interface DwaWindow {
  vLo: number
  vHi: number
  wLo: number
  wHi: number
}

/**
 * The dynamic window V_d (paper Eq. 15) around the current velocity, clipped to
 * the possible velocities V_s: [v - a_v·Δt, v + a_v·Δt] × [ω - a_ω·Δt, ω + a_ω·Δt].
 */
export function dynamicWindow(
  robot: DwaRobot,
  v: number,
  w: number
): DwaWindow {
  return {
    vLo: Math.max(robot.vMin, v - robot.accV * robot.period),
    vHi: Math.min(robot.vMax, v + robot.accV * robot.period),
    wLo: Math.max(-robot.wMax, w - robot.accW * robot.period),
    wHi: Math.min(robot.wMax, w + robot.accW * robot.period),
  }
}

/** Number of rollout steps; the book rounds horizon / rollStep. */
export function rolloutSteps(robot: DwaRobot): number {
  return Math.round(robot.horizon / robot.rollStep)
}

/**
 * The book's rollout of a constant (v, ω): each step turns by ω·dt first and then
 * moves v·dt along the new heading. Returns the poses after each step (the start
 * pose is not included), as 후보_굴리기 does.
 */
export function dwaRollout(
  robot: DwaRobot,
  pose: DwaPose,
  v: number,
  w: number
): DwaPose[] {
  const steps = rolloutSteps(robot)
  const dt = robot.rollStep
  let [x, y, th] = pose
  const out: DwaPose[] = []
  for (let k = 0; k < steps; k++) {
    th = th + w * dt
    x = x + v * Math.cos(th) * dt
    y = y + v * Math.sin(th) * dt
    out.push([x, y, th])
  }
  return out
}

/** Obstacle points that the book's DWA uses: closer than sensorRange to the robot. */
export function nearbyObstacles(
  robot: DwaRobot,
  pose: DwaPose,
  obstacles: readonly Vec2[]
): Vec2[] {
  return obstacles.filter((p) => {
    const dx = p[0] - pose[0]
    const dy = p[1] - pose[1]
    return Math.sqrt(dx * dx + dy * dy) < robot.sensorRange
  })
}

/** Smallest distance from the rollout poses to the points, minus the body radius. */
export function rolloutClearance(
  robot: DwaRobot,
  path: readonly DwaPose[],
  points: readonly Vec2[]
): number {
  if (points.length === 0) return robot.sensorRange
  let best2 = Infinity
  for (const p of path) {
    for (const o of points) {
      const dx = p[0] - o[0]
      const dy = p[1] - o[1]
      const d2 = dx * dx + dy * dy
      if (d2 < best2) best2 = d2
    }
  }
  // Math.sqrt is monotonic and correctly rounded, so one root of the
  // smallest square equals the smallest of the roots bit for bit.
  return Math.sqrt(best2) - robot.bodyRadius
}

/** Distance needed to stop from speed v with deceleration a: v² / (2a). */
export function brakingDistance(v: number, a: number): number {
  return (v * v) / (2 * a)
}

/** Fastest speed that can stop within distance d: √(2 a d) (0 for d ≤ 0). */
export function stoppableSpeed(d: number, a: number): number {
  return Math.sqrt(2 * a * Math.max(d, 0))
}

export interface DwaCandidate {
  /** Position in the book's order: iw × nV + iv (numpy meshgrid, then ravel). */
  index: number
  iv: number
  iw: number
  v: number
  w: number
  path: DwaPose[]
  /** Smallest body-to-obstacle distance during the rollout (m). */
  clearance: number
  /** The body touches an obstacle point during the rollout (clearance ≤ 0). */
  collides: boolean
  /** No touch, but v > √(2 a_v · clearance): passes too close for its speed. */
  tooClose: boolean
  feasible: boolean
  /** Distance from the rollout's last pose to the goal (m). */
  endDistance: number
  /** The three weighted terms and their sum, before discarding. */
  goalTerm: number
  clearanceTerm: number
  speedTerm: number
  rawScore: number
  /** rawScore for feasible candidates, -Infinity for discarded ones. */
  score: number
}

export interface DwaResult {
  window: DwaWindow
  vs: number[]
  ws: number[]
  candidates: DwaCandidate[]
  /** Index of the chosen candidate, -1 when every candidate is discarded. */
  best: number
  blocked: boolean
  /** The command: the best candidate, or (0, 0) when blocked, as 동적창.py returns. */
  command: { v: number; w: number }
  collisions: number
  tooClose: number
  /** Obstacle points that were used (within sensorRange). */
  used: Vec2[]
}

/** One DWA decision, the same computation as dwa() in 동적창.py. */
export function dwaDecide(
  robot: DwaRobot,
  pose: DwaPose,
  v: number,
  w: number,
  goal: Vec2,
  obstacles: readonly Vec2[]
): DwaResult {
  const window = dynamicWindow(robot, v, w)
  const vs = dwaLinspace(window.vLo, window.vHi, robot.nV)
  const ws = dwaLinspace(window.wLo, window.wHi, robot.nW)
  const used = nearbyObstacles(robot, pose, obstacles)
  const { goal: kGoal, clearance: kClear, speed: kSpeed } = robot.weights
  const candidates: DwaCandidate[] = []
  let best = -1
  let bestScore = -Infinity
  let collisions = 0
  let tooCloseCount = 0
  for (let iw = 0; iw < ws.length; iw++) {
    for (let iv = 0; iv < vs.length; iv++) {
      const cv = vs[iv]!
      const cw = ws[iw]!
      const path = dwaRollout(robot, pose, cv, cw)
      const clearance = rolloutClearance(robot, path, used)
      const collides = !(clearance > 0)
      const feasible = !collides && cv <= stoppableSpeed(clearance, robot.accV)
      const tooClose = !collides && !feasible
      const end = path[path.length - 1] ?? pose
      const ex = end[0] - goal[0]
      const ey = end[1] - goal[1]
      const endDistance = Math.sqrt(ex * ex + ey * ey)
      const goalTerm = -kGoal * endDistance
      const clearanceTerm = kClear * Math.min(clearance, robot.clearanceCap)
      const speedTerm = kSpeed * cv
      const rawScore = goalTerm + clearanceTerm + speedTerm
      const score = feasible ? rawScore : -Infinity
      if (collides) collisions++
      if (tooClose) tooCloseCount++
      const index = candidates.length
      if (feasible && score > bestScore) {
        bestScore = score
        best = index
      }
      candidates.push({
        index,
        iv,
        iw,
        v: cv,
        w: cw,
        path,
        clearance,
        collides,
        tooClose,
        feasible,
        endDistance,
        goalTerm,
        clearanceTerm,
        speedTerm,
        rawScore,
        score,
      })
    }
  }
  const blocked = best < 0
  const chosen = blocked ? undefined : candidates[best]
  return {
    window,
    vs,
    ws,
    candidates,
    best,
    blocked,
    command: chosen ? { v: chosen.v, w: chosen.w } : { v: 0, w: 0 },
    collisions,
    tooClose: tooCloseCount,
    used,
  }
}

/** Below this |ω| (rad/s) a command moves straight, as in the book's 이동도구.py. */
export const DWA_STRAIGHT_EPS = 1e-9

/**
 * Pose after holding (v, ω) for dt seconds: the exact solution of Modern Robotics
 * Eq. (13.18) with constant inputs, a circle of radius v/ω (a line when ω = 0).
 * The heading is not wrapped.
 */
export function advanceUnicycle(
  pose: DwaPose,
  v: number,
  w: number,
  dt: number
): DwaPose {
  const [x, y, th] = pose
  if (Math.abs(w) < DWA_STRAIGHT_EPS) {
    return [x + v * dt * Math.cos(th), y + v * dt * Math.sin(th), th]
  }
  const r = v / w
  const th2 = th + w * dt
  return [
    x + r * (Math.sin(th2) - Math.sin(th)),
    y - r * (Math.cos(th2) - Math.cos(th)),
    th2,
  ]
}

/** Wrap an angle to [-π, π). */
export function wrapAngle(a: number): number {
  const twoPi = 2 * Math.PI
  return ((((a + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI
}

/**
 * dist(v, ω) of the paper's admissibility test (Fox, Burgard and Thrun 1997, Eq. 14):
 * the distance travelled along the whole circle of the constant command (or along
 * the ray when ω = 0) until the body of radius `radius` first touches an obstacle
 * point. 0 when it already touches one, Infinity when it never comes that close.
 */
export function arcDistanceToContact(
  pose: DwaPose,
  v: number,
  w: number,
  obstacles: readonly Vec2[],
  radius: number
): number {
  const [x, y, th] = pose
  let best = Infinity
  for (const p of obstacles) {
    const rx = p[0] - x
    const ry = p[1] - y
    if (Math.sqrt(rx * rx + ry * ry) <= radius) return 0
  }
  if (v <= 0) return best
  if (Math.abs(w) < DWA_STRAIGHT_EPS) {
    const cx = Math.cos(th)
    const cy = Math.sin(th)
    for (const p of obstacles) {
      const rx = p[0] - x
      const ry = p[1] - y
      const along = rx * cx + ry * cy
      const perp2 = rx * rx + ry * ry - along * along
      const gap = radius * radius - perp2
      if (gap < 0) continue
      const s = along - Math.sqrt(gap)
      if (s >= 0 && s < best) best = s
    }
    return best
  }
  const r = v / w
  const rad = Math.abs(r)
  // Centre of the circle; the polar angle of the robot about it changes at rate ω.
  const mx = x - r * Math.sin(th)
  const my = y + r * Math.cos(th)
  const phi0 = Math.atan2(y - my, x - mx)
  const sign = w > 0 ? 1 : -1
  const twoPi = 2 * Math.PI
  for (const p of obstacles) {
    const dx = p[0] - mx
    const dy = p[1] - my
    const d = Math.sqrt(dx * dx + dy * dy)
    if (d === 0) continue // the circle keeps distance rad > radius from it (checked above)
    const c = (rad * rad + d * d - radius * radius) / (2 * rad * d)
    if (c > 1) continue
    const alpha = c <= -1 ? Math.PI : Math.acos(c)
    const phiP = Math.atan2(dy, dx)
    // Angle to travel from phi0 to phiP in the direction of motion, in [0, 2π).
    const delta = (((sign * (phiP - phi0)) % twoPi) + twoPi) % twoPi
    const u = delta - alpha
    const s = rad * (u > 0 ? u : 0)
    if (s < best) best = s
  }
  return best
}

export interface DwaState {
  cycle: number
  pose: DwaPose
  v: number
  w: number
}

export interface DwaCycleResult {
  decision: DwaResult
  next: DwaState
}

/**
 * One control cycle: decide from the current state, then hold the command for one
 * period. The robot is assumed to reach the command (it lies inside the window).
 */
export function dwaCycle(
  robot: DwaRobot,
  state: DwaState,
  goal: Vec2,
  obstacles: readonly Vec2[]
): DwaCycleResult {
  const decision = dwaDecide(
    robot,
    state.pose,
    state.v,
    state.w,
    goal,
    obstacles
  )
  const { v, w } = decision.command
  return {
    decision,
    next: {
      cycle: state.cycle + 1,
      pose: advanceUnicycle(state.pose, v, w, robot.period),
      v,
      w,
    },
  }
}

/** Distance from the body (disk of radius bodyRadius) at a pose to the nearest point. */
export function bodyClearance(
  robot: DwaRobot,
  pose: DwaPose,
  obstacles: readonly Vec2[]
): number {
  let best = Infinity
  for (const o of obstacles) {
    const dx = pose[0] - o[0]
    const dy = pose[1] - o[1]
    const d = Math.sqrt(dx * dx + dy * dy)
    if (d < best) best = d
  }
  return best - robot.bodyRadius
}

export interface DwaRun {
  states: DwaState[]
  /** Discarded candidates at each decision (states[k] → states[k + 1]). */
  discarded: number[]
  blocked: boolean[]
  arrived: boolean
  /** Smallest body clearance over the visited poses (m). */
  minClearance: number
}

/** Repeat dwaCycle until the robot is within arriveRadius of the goal. */
export function simulateDwa(
  robot: DwaRobot,
  start: DwaState,
  goal: Vec2,
  obstacles: readonly Vec2[],
  maxCycles: number,
  arriveRadius: number
): DwaRun {
  const states: DwaState[] = [start]
  const discarded: number[] = []
  const blocked: boolean[] = []
  let minClearance = bodyClearance(robot, start.pose, obstacles)
  let state = start
  let arrived = false
  for (let k = 0; k < maxCycles; k++) {
    const { decision, next } = dwaCycle(robot, state, goal, obstacles)
    discarded.push(decision.collisions + decision.tooClose)
    blocked.push(decision.blocked)
    states.push(next)
    state = next
    minClearance = Math.min(
      minClearance,
      bodyClearance(robot, next.pose, obstacles)
    )
    const gx = next.pose[0] - goal[0]
    const gy = next.pose[1] - goal[1]
    if (Math.sqrt(gx * gx + gy * gy) < arriveRadius) {
      arrived = true
      break
    }
  }
  return { states, discarded, blocked, arrived, minClearance }
}
