/**
 * Hamiltonian mechanics for the lesson hamiltonian-mechanics: a pendulum, its phase plane,
 * three integrators, and a load on a crane cable. Units are kg, m, s and rad. The angle of
 * the pendulum is 0 when it hangs straight down, and the potential energy is 0 there.
 */

export const GRAVITY = 9.81

/** A point mass on a rod without mass. */
export interface Pendulum {
  mass: number
  length: number
}

/** The pendulum of the lesson: its inertia is 1 kg m^2, so p and the speed have equal numbers. */
export const PENDULUM: Pendulum = { mass: 1, length: 1 }

/** One point of the phase plane: the angle and its momentum p = m l^2 thetaDot. */
export interface PhaseState {
  theta: number
  p: number
}

const inertia = ({ mass, length }: Pendulum) => mass * length ** 2
/** m g l, the largest torque of gravity. */
const pull = ({ mass, length }: Pendulum) => mass * GRAVITY * length

/* ------------------------- Energy, momentum, tangent ------------------------- */

/** P(theta) = m g l (1 - cos theta). */
export function potentialEnergy(theta: number, pendulum = PENDULUM): number {
  return pull(pendulum) * (1 - Math.cos(theta))
}

/** L(theta, thetaDot) = m l^2 thetaDot^2 / 2 - P(theta). */
export function lagrangian(
  theta: number,
  speed: number,
  pendulum = PENDULUM
): number {
  return (inertia(pendulum) * speed ** 2) / 2 - potentialEnergy(theta, pendulum)
}

/**
 * The tangent to L over the speed: its slope is the momentum p = dL/dthetaDot, and it
 * meets the vertical axis at L - p thetaDot = -H.
 */
export function tangentOfLagrangian(
  theta: number,
  speed: number,
  pendulum = PENDULUM
): { slope: number; intercept: number } {
  const slope = inertia(pendulum) * speed
  return {
    slope,
    intercept: lagrangian(theta, speed, pendulum) - slope * speed,
  }
}

/** H(theta, p) = p^2 / (2 m l^2) + m g l (1 - cos theta). */
export function hamiltonian(
  { theta, p }: PhaseState,
  pendulum = PENDULUM
): number {
  return p ** 2 / (2 * inertia(pendulum)) + potentialEnergy(theta, pendulum)
}

/** The gradient of H in the phase plane: dH/dtheta = m g l sin theta and dH/dp = p / (m l^2). */
export function energyGradient({ theta, p }: PhaseState): PhaseState {
  return {
    theta: pull(PENDULUM) * Math.sin(theta),
    p: p / inertia(PENDULUM),
  }
}

/**
 * Hamilton's equations with viscous friction and the torque of a motor:
 * thetaDot = dH/dp, pDot = -dH/dtheta - b thetaDot + tau.
 */
export function rates(state: PhaseState, friction = 0, torque = 0): PhaseState {
  const gradient = energyGradient(state)
  return {
    theta: gradient.p,
    p: -gradient.theta - friction * gradient.p + torque,
  }
}

/** The energy that a pendulum needs to stand on top: 2 m g l. */
export function borderEnergy(pendulum = PENDULUM): number {
  return 2 * pull(pendulum)
}

/** The momentum at the bottom that is just enough to reach the top. */
export function borderMomentum(pendulum = PENDULUM): number {
  return Math.sqrt(2 * inertia(pendulum) * borderEnergy(pendulum))
}

/** The largest angle of a swing with the energy H, or null when the pendulum turns over. */
export function swingAngle(energy: number): number | null {
  if (energy >= borderEnergy()) return null
  return 2 * Math.asin(Math.sqrt(energy / borderEnergy()))
}

/** Arithmetic-geometric mean. */
function agm(a: number, b: number): number {
  for (let i = 0; i < 40 && Math.abs(a - b) > 1e-15 * a; i++)
    [a, b] = [(a + b) / 2, Math.sqrt(a * b)]
  return a
}

/**
 * Time of one swing there and back, or of one full turn when the energy exceeds 2 m g l.
 * It is infinite on the border between both.
 */
export function period(energy: number): number {
  const { length } = PENDULUM
  const share = energy / borderEnergy()
  if (share === 1) return Infinity
  if (share < 1)
    return (
      (2 * Math.PI * Math.sqrt(length / GRAVITY)) / agm(1, Math.sqrt(1 - share))
    )
  const bottom = Math.sqrt((4 * GRAVITY * share) / length)
  return (2 * Math.PI) / agm(bottom, bottom * Math.sqrt(1 - 1 / share))
}

/**
 * The line H = energy in the phase plane, from -pi to pi. A swing is one closed line. From
 * the border energy on there are two lines, the upper one first.
 */
export function energyContour(energy: number, segments = 72): PhaseState[][] {
  const top = borderMomentum()
  const k = Math.sqrt(energy / borderEnergy())
  if (k < 1)
    return [
      Array.from({ length: segments + 1 }, (_, i) => {
        const u = (2 * Math.PI * i) / segments
        return {
          theta: 2 * Math.asin(k * Math.sin(u)),
          p: top * k * Math.cos(u),
        }
      }),
    ]
  const upper = Array.from({ length: segments + 1 }, (_, i) => {
    const theta = -Math.PI + (2 * Math.PI * i) / segments
    return {
      theta,
      p: top * Math.sqrt(Math.max(0, k ** 2 - Math.sin(theta / 2) ** 2)),
    }
  })
  return [upper, upper.map(({ theta, p }) => ({ theta, p: -p }))]
}

/* ------------------------------- Integrators -------------------------------- */

export type Step = (
  state: PhaseState,
  h: number,
  friction?: number,
  torque?: number
) => PhaseState

/** Both lines use the old state (Modern Robotics, page 299). */
export const explicitEuler: Step = (state, h, friction = 0, torque = 0) => {
  const now = rates(state, friction, torque)
  return { theta: state.theta + h * now.theta, p: state.p + h * now.p }
}

/** The momentum first, then the angle with the new momentum. */
export const semiImplicitEuler: Step = (state, h, friction = 0, torque = 0) => {
  const p = state.p + h * rates(state, friction, torque).p
  return { theta: state.theta + h * rates({ theta: state.theta, p }).theta, p }
}

/** The classical Runge-Kutta method with four evaluations of the torque per step. */
export const rungeKutta4: Step = (state, h, friction = 0, torque = 0) => {
  const move = (by: PhaseState, time: number): PhaseState => ({
    theta: state.theta + time * by.theta,
    p: state.p + time * by.p,
  })
  const k1 = rates(state, friction, torque)
  const k2 = rates(move(k1, h / 2), friction, torque)
  const k3 = rates(move(k2, h / 2), friction, torque)
  const k4 = rates(move(k3, h), friction, torque)
  return {
    theta:
      state.theta +
      (h / 6) * (k1.theta + 2 * k2.theta + 2 * k3.theta + k4.theta),
    p: state.p + (h / 6) * (k1.p + 2 * k2.p + 2 * k3.p + k4.p),
  }
}

/** The motion itself: Runge-Kutta steps of at most 10 ms, wrong only far behind the shown digits. */
export const trueMotion: Step = (state, h, friction = 0, torque = 0) => {
  const parts = Math.ceil(h / 0.01 - 1e-9)
  for (let i = 0; i < parts; i++)
    state = rungeKutta4(state, h / parts, friction, torque)
  return state
}

export interface Sample extends PhaseState {
  t: number
  energy: number
}

export interface Run {
  samples: Sample[]
  /** Angles at which the pendulum turned back, in order. */
  turns: number[]
  /** Whether the pendulum went over the top. The run ends there. */
  over: boolean
  lowest: number
  highest: number
}

/** Repeats one step until the time is up or the pendulum has gone over the top. */
export function simulate(
  step: Step,
  start: PhaseState,
  h: number,
  duration: number,
  friction = 0
): Run {
  const energy = hamiltonian(start)
  const samples: Sample[] = [{ ...start, t: 0, energy }]
  const turns: number[] = []
  let [lowest, highest] = [energy, energy]
  let over = false
  const count = Math.round(duration / h)
  for (let k = 1; k <= count && !over; k++) {
    const before = samples[k - 1]!
    const state = step(before, h, friction)
    const sample = { ...state, t: k * h, energy: hamiltonian(state) }
    if (before.p * state.p < 0)
      turns.push(
        Math.abs(state.theta) > Math.abs(before.theta)
          ? state.theta
          : before.theta
      )
    lowest = Math.min(lowest, sample.energy)
    highest = Math.max(highest, sample.energy)
    over = Math.abs(state.theta) >= Math.PI
    samples.push(sample)
  }
  return { samples, turns, over, lowest, highest }
}

/**
 * The energy that the semi-implicit method keeps far better than H itself:
 * H - (h / 2) (p / (m l^2)) m g l sin theta, the first correction in h.
 */
export function correctedEnergy(state: PhaseState, h: number): number {
  const gradient = energyGradient(state)
  return hamiltonian(state) - (h / 2) * gradient.p * gradient.theta
}

/* ---------------------------- A patch of states ----------------------------- */

/** The edge of a rectangle in the phase plane, counterclockwise, `perSide` points on each side. */
export function patchEdge(
  center: PhaseState,
  half: PhaseState,
  perSide: number
): PhaseState[] {
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const
  return corners.flatMap(([x, y], side) => {
    const [nextX, nextY] = corners[(side + 1) % 4]!
    return Array.from({ length: perSide }, (_, i) => {
      const s = i / perSide
      return {
        theta: center.theta + half.theta * (x + s * (nextX - x)),
        p: center.p + half.p * (y + s * (nextY - y)),
      }
    })
  })
}

/** Moves every state by the same rule. Entry k holds the states after k steps. */
export function movePatch(
  states: PhaseState[],
  step: Step,
  h: number,
  count: number,
  friction = 0
): PhaseState[][] {
  const frames = [states]
  for (let k = 1; k <= count; k++)
    frames.push(frames[k - 1]!.map((state) => step(state, h, friction)))
  return frames
}

/** Area inside a closed line of states. */
export function enclosedArea(states: PhaseState[]): number {
  let twice = 0
  for (let i = 0; i < states.length; i++) {
    const a = states[i]!
    const b = states[(i + 1) % states.length]!
    twice += a.theta * b.p - b.theta * a.p
  }
  return Math.abs(twice) / 2
}

/** How far the states lie apart in the angle and in the momentum. */
export function spread(states: PhaseState[]): PhaseState {
  const width = (values: number[]) => Math.max(...values) - Math.min(...values)
  return {
    theta: width(states.map(({ theta }) => theta)),
    p: width(states.map(({ p }) => p)),
  }
}

/** One explicit Euler step multiplies the area around a state by 1 + h^2 (g / l) cos theta. */
export function explicitAreaFactor(theta: number, h: number): number {
  return 1 + (h ** 2 * GRAVITY * Math.cos(theta)) / PENDULUM.length
}

/* ------------------- A motor that never changes its torque ------------------- */

/** Friction of the joint that such a motor turns, in N m s. */
export const JOINT_FRICTION = 1

/** m g l: gravity resists the motor with at most this torque. */
export const LARGEST_PULL = pull(PENDULUM)

/**
 * The two angles at which gravity is as strong as the motor. A small error dies out at the
 * lower one and grows at the upper one. Null when the motor is stronger at every angle.
 */
export function balanceAngles(
  torque: number
): { holds: number; tips: number } | null {
  if (Math.abs(torque) >= LARGEST_PULL) return null
  const holds = Math.asin(torque / LARGEST_PULL)
  return { holds, tips: Math.PI - holds }
}

export type Fate =
  | {
      turns: false
      /** The angle at which the joint comes to rest, between -pi and pi. */
      angle: number
      /** How often it has passed the top before, less the times it came back. */
      passes: number
    }
  | {
      turns: true
      /** Time of one full turn, and the momenta between which the joint goes on. */
      period: number
      slowest: number
      fastest: number
    }

/**
 * What becomes of the joint in the end: it rests at an angle, or it turns for ever. The
 * torque must not be negative.
 */
export function fateOf(
  start: PhaseState,
  torque: number,
  friction = JOINT_FRICTION
): Fate {
  const h = 0.01
  let state = start
  for (let i = 0; i < 6000; i++) {
    const change = rates(state, friction, torque)
    if (Math.abs(change.theta) < 1e-6 && Math.abs(change.p) < 1e-6) break
    state = rungeKutta4(state, h, friction, torque)
  }
  if (Math.abs(rates(state).theta) < 1e-5) {
    const angle = wrapAngle(state.theta)
    const passes = Math.round((state.theta - angle) / (2 * Math.PI))
    return { turns: false, angle, passes }
  }
  // After a minute friction has wiped out the start, and every turn is like the last one.
  const goal = state.theta + 2 * Math.PI
  let [slowest, fastest, steps] = [state.p, state.p, 0]
  while (state.theta < goal && steps < 6000) {
    state = rungeKutta4(state, h, friction, torque)
    slowest = Math.min(slowest, state.p)
    fastest = Math.max(fastest, state.p)
    steps++
  }
  const late = (state.theta - goal) / rates(state).theta
  return { turns: true, period: steps * h - late, slowest, fastest }
}

/** The same angle between -pi and pi. */
export const wrapAngle = (theta: number) =>
  theta - 2 * Math.PI * Math.floor((theta + Math.PI) / (2 * Math.PI))

/**
 * The starting states that end at rest at the lower balance angle, as one closed line. It
 * follows the two paths that lead into the upper balance angle backward in time until the
 * momentum leaves the range from `low` to `high`; the same region repeats every full turn.
 * "all" when every start ends at rest, null when no angle balances the torque.
 */
export function restRegion(
  torque: number,
  friction: number,
  low: number,
  high: number
): PhaseState[] | "all" | null {
  const balance = balanceAngles(torque)
  if (!balance) return null
  // How fast small errors around the upper angle die out along these two paths.
  const slope = LARGEST_PULL * Math.cos(balance.holds)
  const rate = -friction / 2 - Math.sqrt(friction ** 2 / 4 + slope)
  const backward = (side: -1 | 1) => {
    let state = { theta: balance.tips + side * 1e-4, p: side * 1e-4 * rate }
    const line = [state]
    while (state.p > low && state.p < high) {
      state = rungeKutta4(state, -0.01, friction, torque)
      const last = line.at(-1)!
      // Points about 1.5 px apart on a map of 46 px per radian and 14 px per unit.
      if (Math.hypot(3 * (state.theta - last.theta), state.p - last.p) > 0.1)
        line.push(state)
    }
    return [...line, state]
  }
  const left = backward(-1)
  if (left.at(-1)!.p >= high) return "all"
  return [...left.reverse(), { theta: balance.tips, p: 0 }, ...backward(1)]
}

/* ------------------------------ Side examples ------------------------------- */

/**
 * A bead without friction on a straight horizontal wire that a motor turns about one end.
 * It starts at rest on the wire. H = m (rDot^2 - rate^2 r^2) / 2 stays constant, the energy
 * grows by the work of the motor.
 */
export function beadOnWire(
  t: number,
  { mass, rate, start }: { mass: number; rate: number; start: number }
): { r: number; hamiltonian: number; energy: number } {
  const r = start * Math.cosh(rate * t)
  const along = (mass * (start * rate * Math.sinh(rate * t)) ** 2) / 2
  const around = (mass * (rate * r) ** 2) / 2
  return { r, hamiltonian: along - around, energy: along + around }
}

/** What a momentum observer with the gain K (1/s) shows t seconds after a push began. */
export function observedPush(push: number, gain: number, t: number): number {
  return push * (1 - Math.exp(-gain * t))
}

/* ------------------------------- Crane load --------------------------------- */

/** 1 kg on a cable of 2 m, let go 30 degrees from the vertical: 1 m from the axis. */
export const CRANE = { mass: 1, length: 2, start: Math.PI / 6 } as const

/** Angular momentum about the vertical axis with which the load runs on a level circle. */
export const CIRCLE_MOMENTUM =
  CRANE.mass *
  CRANE.length *
  Math.sin(CRANE.start) *
  Math.sqrt(
    GRAVITY * CRANE.length * Math.sin(CRANE.start) * Math.tan(CRANE.start)
  )

/** Position from the hook, z up, and velocity. */
export interface LoadSample {
  at: [number, number, number]
  velocity: [number, number, number]
}

/** H of the load: kinetic energy plus m g times the height above the lowest point. */
export function loadEnergy({ at, velocity }: LoadSample): number {
  const [vx, vy, vz] = velocity
  return (
    CRANE.mass *
    ((vx ** 2 + vy ** 2 + vz ** 2) / 2 + GRAVITY * (at[2] + CRANE.length))
  )
}

/**
 * The other turning height, as an angle from the vertical, when the load starts sideways:
 * H and the angular momentum are the same at both heights, which leaves a quadratic in
 * cos theta.
 */
export function otherAngle(momentum: number): number {
  const { mass, length, start } = CRANE
  const speed = momentum / (mass * length * Math.sin(start))
  const s = speed ** 2 / (GRAVITY * length)
  return Math.acos((-s + Math.sqrt(s ** 2 + 16 - 8 * s * Math.cos(start))) / 4)
}

/**
 * The motion of the load after a sideways push with the given angular momentum about the
 * vertical axis. The cable pulls towards the hook just hard enough to keep its length.
 */
export function loadTrack(
  momentum: number,
  duration: number,
  h = 0.01
): LoadSample[] {
  const { mass, length, start } = CRANE
  type Six = [number, number, number, number, number, number]
  const change = ([x, y, z, vx, vy, vz]: Six): Six => {
    const hold = (vx ** 2 + vy ** 2 + vz ** 2 - GRAVITY * z) / length ** 2
    return [vx, vy, vz, -hold * x, -hold * y, -hold * z - GRAVITY]
  }
  const plus = (a: Six, b: Six, by: number) =>
    a.map((value, i) => value + by * b[i]!) as Six
  let q: Six = [
    length * Math.sin(start),
    0,
    -length * Math.cos(start),
    0,
    momentum / (mass * length * Math.sin(start)),
    0,
  ]
  const track: LoadSample[] = []
  const count = Math.round(duration / h)
  for (let k = 0; k <= count; k++) {
    track.push({
      at: [q[0], q[1], q[2]],
      velocity: [q[3], q[4], q[5]],
    })
    const k1 = change(q)
    const k2 = change(plus(q, k1, h / 2))
    const k3 = change(plus(q, k2, h / 2))
    const k4 = change(plus(q, k3, h))
    q = q.map(
      (value, i) =>
        value + (h / 6) * (k1[i]! + 2 * k2[i]! + 2 * k3[i]! + k4[i]!)
    ) as Six
  }
  return track
}
