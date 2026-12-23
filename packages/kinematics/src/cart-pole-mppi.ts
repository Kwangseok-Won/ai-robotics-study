/**
 * A cart that keeps a pole upright, for the lesson on MPPI and MuJoCo rollouts.
 *
 * Cart and pole are those of Gymnasium's InvertedPendulum-v5: masses, inertia, joint damping
 * and motor limit follow from its MJCF file (gymnasium/envs/mujoco/assets, version 1.4.0).
 *
 * The controller copies the settings of the legged robot in arXiv:2409.10469: a command
 * every 10 ms, rollouts of 40 steps of 10 ms, forces drawn at four knots and joined by a
 * cubic, and a temperature of 0.1. Like the code of its authors (jrapudg/RTWholeBodyMPPI),
 * it divides the costs by their spread before it turns them into weights.
 */

export const GRAVITY = 9.81

/** Mass of a capsule of water: a cylinder of this length with two half spheres. */
const capsule = (radius: number, length: number) =>
  1000 * Math.PI * radius * radius * (length + (4 / 3) * radius)

/** The file ends the pole 1 mm to the side of its hinge, 0.6 m above it. */
const TOP = [0.001, 0.6] as const
const POLE_RADIUS = 0.049
export const POLE_LENGTH = Math.hypot(...TOP)
/** Lean of the pole of the file when its hinge reads zero, in radians. */
const TILT = Math.atan2(...TOP)
export const CART_MASS = capsule(0.1, 0.2)
export const POLE_MASS = capsule(POLE_RADIUS, POLE_LENGTH)
/** Inertia of the pole about a horizontal axis through its centre, in kg m^2. */
export const POLE_INERTIA = (() => {
  const [r, length] = [POLE_RADIUS, POLE_LENGTH]
  const ends = capsule(r, 0)
  return (
    ((POLE_MASS - ends) * (3 * r * r + length * length)) / 12 +
    ends * (0.4 * r * r + length * length * 0.25 + 0.375 * length * r)
  )
})()
/** Of the rail in N s/m and of the hinge in N m s/rad. */
const DAMPING = 1
/** Newtons per unit of action: the gear of the motor. */
export const GEAR = 100
/** The action stays within 3, so the force stays within 300 N. */
export const ACTION_LIMIT = 3
export const FORCE_LIMIT = GEAR * ACTION_LIMIT
/** The episode ends when the hinge turns further than this, in radians. */
export const FALLEN = 0.2

/** Position of the cart, lean of the pole, and their rates: m, rad, m/s, rad/s. */
export type PoleState = [
  position: number,
  lean: number,
  speed: number,
  turning: number,
]

const ARM = POLE_MASS * (POLE_LENGTH / 2)
const FALL = ARM * GRAVITY
const CART_SIDE = CART_MASS + POLE_MASS
const POLE_SIDE = POLE_INERTIA + ARM * (POLE_LENGTH / 2)

/* ------------------------------ InvertedPendulum-v5 ------------------------------ */

/** Seconds of physics per call of step(): two steps of 0.02 s. */
export const ENV_STEP = 0.04
/** gymnasium.make cuts the episode off after this many calls. */
export const ENV_LIMIT = 1000
/** What reset(seed=0) returns. */
export const ENV_START: PoleState = [
  0.002739233746429086, -0.004604265724722594, -0.009180529521276107,
  -0.009669447289429419,
]

/** Rates of change of the state while a force acts. */
function rates([, lean, speed, turning]: PoleState, force: number): PoleState {
  const angle = lean + TILT
  const sin = Math.sin(angle)
  const link = ARM * Math.cos(angle)
  const push = force + ARM * sin * turning * turning - DAMPING * speed
  const tip = FALL * sin - DAMPING * turning
  const scale = 1 / (CART_SIDE * POLE_SIDE - link * link)
  return [
    speed,
    turning,
    (POLE_SIDE * push - link * tip) * scale,
    (CART_SIDE * tip - link * push) * scale,
  ]
}

/**
 * The step() of the environment: the fourth-order Runge-Kutta integrator of its file, twice.
 * The reward is 1 until the pole has fallen.
 */
export function envStep(state: Readonly<PoleState>, action: number) {
  const force = GEAR * Math.max(-ACTION_LIMIT, Math.min(ACTION_LIMIT, action))
  const h = ENV_STEP / 2
  let next: PoleState = [...state]
  for (let i = 0; i < 2; i++) {
    const from = next
    const ahead = (k: PoleState, time: number) =>
      from.map((value, j) => value + time * k[j]!) as PoleState
    const a = rates(from, force)
    const b = rates(ahead(a, h / 2), force)
    const c = rates(ahead(b, h / 2), force)
    const d = rates(ahead(c, h), force)
    next = from.map(
      (value, j) => value + (h / 6) * (a[j]! + 2 * b[j]! + 2 * c[j]! + d[j]!)
    ) as PoleState
  }
  const terminated = Math.abs(next[1]) > FALLEN
  return { state: next, reward: terminated ? 0 : 1, terminated }
}

/* ------------------------------------ Rollouts ----------------------------------- */

/** Seconds per step of a rollout, and between two commands. */
export const STEP = 0.01
/** Steps of a rollout: 0.4 s. */
export const STEPS = 40
/** The cart stops at this distance from the middle of its rail, in metres. */
export const RAIL = 1

const CART_EULER = CART_SIDE + STEP * DAMPING
const POLE_EULER = POLE_SIDE + STEP * DAMPING

/**
 * One step of 10 ms, in place, for a pole that stands exactly upright at zero. This is
 * MuJoCo's Euler integrator: new rates first, with the damping taken at the end of the
 * step, then positions from the new rates.
 */
export function advance(state: PoleState, force: number) {
  const sin = Math.sin(state[1])
  const link = ARM * Math.cos(state[1])
  const push = force + ARM * sin * state[3] * state[3] - DAMPING * state[2]
  const tip = FALL * sin - DAMPING * state[3]
  const scale = STEP / (CART_EULER * POLE_EULER - link * link)
  state[2] += (POLE_EULER * push - link * tip) * scale
  state[3] += (CART_EULER * tip - link * push) * scale
  state[0] += STEP * state[2]
  state[1] += STEP * state[3]
}

/** Weights of the squared position, lean and rates after each step. */
export const STAGE = [10, 50, 1, 1] as const
/** Weight of the squared force. */
export const EFFORT = 1e-4
/**
 * Weights of the state after the last step: the cost that LQR still expects from there. The
 * Riccati solution of the upright pole, from fixtures/make_cart_pole_mppi_fixtures.m.
 */
export const TERMINAL = [
  [1073.7451, 1326.846, 521.0905, 235.5192],
  [1326.846, 3806.5249, 1086.0713, 542.0427],
  [521.0905, 1086.0713, 425.109, 195.3397],
  [235.5192, 542.0427, 195.3397, 97.0661],
] as const

/**
 * Cost of holding each force for one step, from this state. A run of the pole calls this
 * thousands of times, so the loop repeats advance() on plain numbers: that is several times
 * faster than on an array, and gives the same digits.
 */
export function costOf(start: Readonly<PoleState>, forces: readonly number[]) {
  let [position, lean, speed, turning] = start
  let cost = 0
  for (let k = 0; k < forces.length; k++) {
    const force = forces[k]!
    const sin = Math.sin(lean)
    const link = ARM * Math.cos(lean)
    const push = force + ARM * sin * turning * turning - DAMPING * speed
    const tip = FALL * sin - DAMPING * turning
    const scale = STEP / (CART_EULER * POLE_EULER - link * link)
    speed += (POLE_EULER * push - link * tip) * scale
    turning += (CART_EULER * tip - link * push) * scale
    position += STEP * speed
    lean += STEP * turning
    cost +=
      STAGE[0] * position * position +
      STAGE[1] * lean * lean +
      STAGE[2] * speed * speed +
      STAGE[3] * turning * turning +
      EFFORT * force * force
  }
  const s = [position, lean, speed, turning]
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) cost += s[i]! * TERMINAL[i]![j]! * s[j]!
  return cost
}

/** Lean of the pole at the start and after each step. */
export function leansOf(start: Readonly<PoleState>, forces: readonly number[]) {
  const state: PoleState = [...start]
  return [
    state[1],
    ...forces.map((force) => {
      advance(state, force)
      return state[1]
    }),
  ]
}

/* -------------------------------------- MPPI ------------------------------------- */

/** Steps at which a force is drawn; a cubic joins the four values. */
export const KNOTS = [0, 13, 26, 39] as const
/** Standard deviation of the force at a knot, in newtons. */
export const NOISE = 20
export const TEMPERATURE = 0.1

// Four points fix one cubic, so each force is a fixed mix of the four knots. One row per
// knot, with its share in the force of every step.
const MIX = KNOTS.map((at, i) =>
  Float64Array.from({ length: STEPS }, (_, step) =>
    KNOTS.reduce<number>(
      (product, other, j) =>
        j === i ? product : (product * (step - other)) / (at - other),
      1
    )
  )
)

/** The forces of all steps from the four at the knots, within the limit of the motor. */
export function throughKnots(knots: readonly number[]) {
  const [a, b, c, d] = MIX as [
    Float64Array,
    Float64Array,
    Float64Array,
    Float64Array,
  ]
  const [p, q, r, s] = knots as [number, number, number, number]
  const forces: number[] = []
  for (let k = 0; k < STEPS; k++) {
    const force = a[k]! * p + b[k]! * q + c[k]! * r + d[k]! * s
    forces.push(Math.max(-FORCE_LIMIT, Math.min(FORCE_LIMIT, force)))
  }
  return forces
}

/** Standard normal numbers that repeat for the same seed (mulberry32, Box-Muller). */
export function gaussian(seed: number) {
  let state = seed >>> 0
  const uniform = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), state | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296
  }
  return () =>
    Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform())
}

export type Plan = { forces: number[]; cost: number }

/** Candidate plans around the nominal one, with their costs. */
export function samplePlans(
  start: Readonly<PoleState>,
  nominal: readonly number[],
  count: number,
  seed: number
): Plan[] {
  const normal = gaussian(seed)
  return Array.from({ length: count }, () => {
    const forces = throughKnots(
      KNOTS.map((at) => nominal[at]! + NOISE * normal())
    )
    return { forces, cost: costOf(start, forces) }
  })
}

/**
 * Equation (1) of the paper: exp(-(cost - lowest) / temperature), over their sum. The costs
 * first become 0 for the lowest and 1 for the highest, as in the authors' code.
 */
export function planWeights(costs: readonly number[], temperature: number) {
  const lowest = Math.min(...costs)
  const spread = Math.max(...costs) - lowest || 1
  const raw = costs.map((cost) =>
    Math.exp(-(cost - lowest) / spread / temperature)
  )
  const sum = raw.reduce((a, b) => a + b, 0)
  return raw.map((weight) => weight / sum)
}

/** Equation (2): the weighted mean of the plans, step by step. */
export function blendPlans(
  plans: readonly { forces: readonly number[] }[],
  weights: readonly number[]
) {
  const mean: number[] = Array(STEPS).fill(0)
  plans.forEach(({ forces }, i) => {
    for (let k = 0; k < STEPS; k++) mean[k]! += weights[i]! * forces[k]!
  })
  return mean
}

/** How many equally weighted plans would average as much: 1 to the number of plans. */
export const effectiveCount = (weights: readonly number[]) =>
  1 / weights.reduce((sum, weight) => sum + weight * weight, 0)

/* ----------------------------------- Late plans ---------------------------------- */

/** Numbers of plans per round that the lesson compares. */
export const COUNTS = [8, 15, 30, 60, 120, 240] as const

/**
 * Median time in ms of that many rollouts of 40 steps with MuJoCo's humanoid, by the number
 * of threads: the output of tools/rollout/speed.py on the learner's computer (Intel Core 5
 * 210H, plugged in, 2026-12-23).
 */
export const PLANNING_MS = {
  1: [16.2, 21.3, 42.8, 80.6, 169.3, 345.9],
  5: [4.4, 7, 14.4, 28.4, 54.1, 117.6],
  12: [3.1, 5.1, 9.2, 17.8, 37.6, 79.6],
} as const
export type Threads = keyof typeof PLANNING_MS

/** Ticks from the measurement to the command: it leaves at the next tick at the earliest. */
export const ticksLate = (milliseconds: number) =>
  Math.max(1, Math.ceil(milliseconds / (1000 * STEP)))

export const SECONDS = 6
/** A knock makes the pole turn faster by this much, in rad/s. */
export const KNOCK = 0.6
export const KNOCK_TIME = 2
export const START: Readonly<PoleState> = [0, 0.03, 0, 0]

export type BalanceSettings = {
  /** Plans per round. */
  count: number
  /** Ticks between the measurement and the command. */
  late: number
  seed: number
  /** Plan from the state predicted for the tick at which the new force starts. */
  ahead?: boolean
  temperature?: number
}

/**
 * Measure, plan, and send the first force of the plan once it is ready. Until then the
 * previous force stays on. The next round starts from a new measurement, around the rest
 * of the plan that was just sent.
 */
export function balance({
  count,
  late,
  seed,
  ahead = false,
  temperature = TEMPERATURE,
}: BalanceSettings) {
  const rounds: {
    tick: number
    start: PoleState
    /** The plan that the candidates vary. */
    nominal: number[]
    seed: number
    forces: number[]
  }[] = []
  const frames: { state: PoleState; force: number; round: number }[] = []
  const pole: PoleState = [...START]
  let nominal: number[] = Array(STEPS).fill(0)
  let fell = false
  for (let tick = 0; tick <= Math.round(SECONDS / STEP); tick++) {
    if (tick === Math.round(KNOCK_TIME / STEP)) pole[3] += KNOCK
    const state: PoleState = [...pole]
    fell = Math.abs(state[1]) > FALLEN || Math.abs(state[0]) > RAIL
    // The plan of the previous round is ready at this tick.
    const round = Math.floor(tick / late) - 1
    const force = rounds[round]?.forces[0] ?? 0
    frames.push({ state, force, round })
    if (fell) break
    if (tick % late === 0) {
      const roundSeed = 1000 * seed + rounds.length
      const start: PoleState = [...state]
      // Until the plan is ready, the force of now stays on. That much is known.
      if (ahead) for (let k = 0; k < late; k++) advance(start, force)
      const plans = samplePlans(start, nominal, count, roundSeed)
      const weights = planWeights(
        plans.map(({ cost }) => cost),
        temperature
      )
      const forces = blendPlans(plans, weights)
      rounds.push({ tick, start, nominal, seed: roundSeed, forces })
      nominal = forces.map((_, k) => forces[Math.min(STEPS - 1, k + late)]!)
    }
    advance(pole, force)
  }
  return { frames, rounds, fell }
}

/**
 * Of 20 runs (seeds 1 to 20), those in which the pole still stood after 6 s. The commands
 * were as late as the planning times above, and the plans started from the measured state
 * or from the one predicted for the moment of the command.
 */
export const HELD: Record<
  "measured" | "predicted",
  Record<Threads, readonly number[]>
> = {
  measured: {
    1: [5, 6, 0, 0, 0, 0],
    5: [15, 19, 19, 18, 0, 0],
    12: [15, 19, 20, 20, 2, 0],
  },
  predicted: {
    1: [7, 15, 18, 0, 0, 0],
    5: [16, 19, 20, 20, 20, 0],
    12: [16, 19, 20, 20, 20, 20],
  },
}
