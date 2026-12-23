/**
 * Rewards that can be collected without doing the job: a boat race whose best score leaves
 * out the finish line, extra reward for coming closer to a goal, and the grid world of
 * Ng, Harada and Russell (1999), in which a robot learns with and without that reward.
 */

/**
 * Numbers in (0, 1) that repeat for the same whole seed from 1 up (the "minimal standard"
 * generator). Every product stays below 2 ** 53, so the remainder is exact, and the division
 * is much faster than the operator %.
 */
export function uniform(seed: number) {
  const prime = 2147483647
  let state = seed
  return () => {
    const product = 48271 * state
    state = product - Math.floor(product / prime) * prime
    return state / prime
  }
}

/* ------------------------------- Boat race ------------------------------- */

/**
 * The course in seconds: the boat moves at a constant speed. Buoys stand along the way to
 * the finish, three more on a circle beside it. A buoy comes back just before the boat has
 * gone around once.
 */
export const COURSE = {
  finish: 40,
  /** The circle starts here. */
  lagoon: 10,
  lap: 12,
  buoys: [4, 8, 13, 16, 19, 23, 26, 30, 33, 37],
  circle: [3, 7, 11],
  points: 10,
} as const

export interface Rules {
  /** Time limit in s, at least the time to the finish. */
  limit: number
  /** Points for crossing the finish line. */
  finish: number
  /** Points lost in each second. */
  perSecond: number
  /** Every further hit of the same buoy earns half as much as the one before. */
  fading: boolean
}

/** A buoy that the boat hits. */
export interface Hit {
  /** Seconds after the start. */
  at: number
  /** Place in COURSE.circle or COURSE.buoys. */
  buoy: number
  circle: boolean
  points: number
}

export interface Run {
  /** Complete laps on the circle. */
  laps: number
  finished: boolean
  seconds: number
  hits: Hit[]
  points: number
}

/** What a boat hits in `seconds` when it leaves the circle after `laps` (Infinity: never). */
function hitsOf(laps: number, seconds: number, fading: boolean): Hit[] {
  const { buoys, circle, lagoon, lap, points } = COURSE
  const way = buoys.map((place, buoy) => ({
    at: place <= lagoon ? place : place + laps * lap,
    buoy,
    circle: false,
    points,
  }))
  const around: Hit[] = []
  for (let round = 0; round < laps && lagoon + round * lap < seconds; round++)
    circle.forEach((place, buoy) =>
      around.push({
        at: lagoon + round * lap + place,
        buoy,
        circle: true,
        points: points * (fading ? 0.5 ** round : 1),
      })
    )
  return [...way, ...around]
    .filter(({ at }) => at <= seconds)
    .sort((a, b) => a.at - b.at)
}

/**
 * Everything the boat can do: finish after 0, 1, 2, ... laps, as many as the time allows, or
 * stay on the circle until the time is up (the last entry).
 */
export function races({ limit, finish, perSecond, fading }: Rules): Run[] {
  const most = Math.floor((limit - COURSE.finish) / COURSE.lap)
  const plans = Array.from({ length: most + 1 }, (_, laps) => laps)
  return [...plans, Infinity].map((plan) => {
    const finished = plan < Infinity
    const seconds = finished ? COURSE.finish + plan * COURSE.lap : limit
    const hits = hitsOf(plan, seconds, fading)
    return {
      laps: finished ? plan : Math.floor((limit - COURSE.lagoon) / COURSE.lap),
      finished,
      seconds,
      hits,
      points:
        hits.reduce((sum, hit) => sum + hit.points, 0) +
        (finished ? finish : 0) -
        perSecond * seconds,
    }
  })
}

/** The run with the most points; of equal runs the one that comes first in `races`. */
export const bestRun = (runs: readonly Run[]): Run =>
  runs.reduce((best, run) => (run.points > best.points + 1e-9 ? run : best))

/** Total of a reward that comes back after every `lap` steps for ever, discounted. */
export const forever = (reward: number, discount: number, lap: number) =>
  reward / (1 - discount ** lap)

/* -------------------------- Reward for coming closer -------------------------- */

/**
 * A robot drives on a circle whose middle is `distance` from the goal. It starts at the point
 * that is farthest from the goal. After `turn` radians: how far it came closer to the goal in
 * total, how far it went away from it in total, and how far from the goal it is.
 */
export function aroundCircle(distance: number, radius: number, turn: number) {
  const far = distance + radius
  const near = Math.abs(distance - radius)
  const laps = Math.floor(turn / (2 * Math.PI))
  const rest = turn - 2 * Math.PI * laps
  const now = Math.sqrt(
    distance ** 2 + radius ** 2 + 2 * distance * radius * Math.cos(rest)
  )
  const coming = rest <= Math.PI
  return {
    closer: laps * (far - near) + (coming ? far - now : far - near),
    away: laps * (far - near) + (coming ? 0 : now - near),
    now,
  }
}

/* -------------------------------- Grid world -------------------------------- */

/** Squares along one side. The robot starts in one corner, the goal is the opposite one. */
export const SIDE = 10
const CELLS = SIDE * SIDE
const GOAL = CELLS - 1
/** Right, up, left, down as steps in (column, row). */
export const MOVES = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
] as const
/** The robot goes where it wants with this probability, otherwise in a random direction. */
const SURE = 0.8
const EXPLORE = 0.1

/** The square after a move; walls stop the robot. */
export function moved(cell: number, move: number): number {
  const [right, up] = MOVES[move]!
  const column = (cell % SIDE) + right
  const row = Math.floor(cell / SIDE) + up
  return column < 0 || column >= SIDE || row < 0 || row >= SIDE
    ? cell
    : row * SIDE + column
}

/** Squares to the goal along the grid. */
export const stepsLeft = (cell: number) =>
  2 * (SIDE - 1) - (cell % SIDE) - Math.floor(cell / SIDE)

/**
 * Extra reward for a step, next to the -1 that each step costs:
 * - none
 * - half, full: the difference of a potential, -(squares to the goal) / 0.8, or half of it
 * - closer: 3 points for coming closer, nothing for going away
 */
export const HELP = ["none", "half", "full", "closer"] as const
export type Help = (typeof HELP)[number]
export const BONUS = 3

export function help(kind: Help, from: number, to: number): number {
  const gain = stepsLeft(from) - stepsLeft(to)
  if (kind === "none") return 0
  if (kind === "closer") return gain > 0 ? BONUS : 0
  return (kind === "half" ? 0.5 : 1) * (gain / SURE)
}

export interface Lessons {
  runs: number
  trials: number
  /** How far one step moves an action value towards what the robot just saw. */
  rate: number
  seed: number
  /** A trial ends after this many steps even without the goal. */
  most: number
}

/** Where each action of each square leads, and the reward for it. */
function world(kind: Help) {
  const to = new Int32Array(4 * CELLS)
  const reward = new Float64Array(4 * CELLS)
  for (let cell = 0; cell < CELLS; cell++)
    for (let move = 0; move < 4; move++) {
      const next = moved(cell, move)
      to[4 * cell + move] = next
      reward[4 * cell + move] = -1 + help(kind, cell, next)
    }
  return { to, reward }
}

/**
 * Learns with Sarsa as in the paper: no discount and one random action in ten (the paper uses
 * the learning rate 0.02). Returns the steps of each trial, averaged over the runs, and the
 * action values of the last run (four for each square).
 */
export function learn(kind: Help, { runs, trials, rate, seed, most }: Lessons) {
  const random = uniform(seed)
  const { to, reward } = world(kind)
  const steps = new Float64Array(trials)
  let values = new Float64Array(4 * CELLS)
  const choose = (cell: number) => {
    if (random() < EXPLORE) return Math.floor(4 * random())
    let best = -Infinity
    let count = 0
    let choice = 0
    for (let move = 0; move < 4; move++) {
      const value = values[4 * cell + move]!
      if (value > best) {
        best = value
        count = 1
        choice = move
      } else if (value === best) {
        // Equal values: each of them is as likely as the others.
        count++
        if (random() * count < 1) choice = move
      }
    }
    return choice
  }
  for (let run = 0; run < runs; run++) {
    values = new Float64Array(4 * CELLS)
    for (let trial = 0; trial < trials; trial++) {
      let cell = 0
      let move = choose(cell)
      let count = 0
      while (cell !== GOAL && count < most) {
        const way = random() < SURE ? move : Math.floor(4 * random())
        const next = to[4 * cell + way]!
        const index = 4 * cell + move
        let target = reward[4 * cell + way]!
        if (next !== GOAL) {
          move = choose(next)
          target += values[4 * next + move]!
        }
        values[index]! += rate * (target - values[index]!)
        cell = next
        count++
      }
      steps[trial]! += count / runs
    }
  }
  return { steps: Array.from(steps), values: Array.from(values) }
}

/** Mean steps to the goal from every square for a robot that already knows the best way. */
export function bestSteps(): number[] {
  let steps = new Array<number>(CELLS).fill(0)
  for (;;) {
    const next = steps.map((_, cell) => {
      if (cell === GOAL) return 0
      const four = MOVES.map((_, move) => steps[moved(cell, move)]!)
      const mean = four.reduce((sum, value) => sum + value, 0) / 4
      return 1 + SURE * Math.min(...four) + (1 - SURE) * mean
    })
    const change = Math.max(...next.map((value, cell) => value - steps[cell]!))
    steps = next
    if (change < 1e-12) return steps
  }
}

/** The best action of each square, or null where several are equally good. */
export const wants = (values: readonly number[]) =>
  Array.from({ length: CELLS }, (_, cell) => {
    const four = values.slice(4 * cell, 4 * cell + 4)
    const best = Math.max(...four)
    return four.filter((value) => value === best).length > 1
      ? null
      : four.indexOf(best)
  })

/** The squares of a test drive: always the best action, but the floor is as slippery as before. */
export function drive(
  values: readonly number[],
  { seed, most }: { seed: number; most: number }
): number[] {
  const random = uniform(seed)
  const best = wants(values)
  const path = [0]
  while (path.length <= most && path.at(-1) !== GOAL) {
    const cell = path.at(-1)!
    const move =
      random() < SURE ? (best[cell] ?? null) : Math.floor(4 * random())
    path.push(moved(cell, move ?? Math.floor(4 * random())))
  }
  return path
}
