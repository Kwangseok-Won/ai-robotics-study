/**
 * One ideal joint, measured in degrees relative to a fixed target.
 * Each interval changes the angle by u. The stage cost is x² + 2u².
 */
export type JointControlMode = "matched" | "short" | "pause"

function plan(x: number, first: number, second: number, terminal: number) {
  const next = x + first
  const end = next + second
  const cost =
    x * x +
    2 * first * first +
    next * next +
    2 * second * second +
    terminal * end * end
  return { first, second, next, end, cost }
}

/** Two moves of the infinite-horizon LQR, with no forced stop. */
export function jointLqr(x: number) {
  return plan(x, -x / 2, -x / 4, 2)
}

/**
 * Two-step finite-horizon solution, computed backwards. The forced stop
 * belongs to absolute interval 1 and leaves the horizon after that interval.
 */
export function jointMpc(x: number, mode: JointControlMode, step: number) {
  const terminal = mode === "short" ? 0 : 2
  const pauseNext = mode === "pause" && step === 0
  const pauseNow = mode === "pause" && step === 1
  const secondGain = pauseNext ? 0 : terminal / (2 + terminal)
  // The cost remaining at x1 is (1 + 2*K1² + p*(1-K1)²) * x1².
  const remaining = 1 + 2 * secondGain ** 2 + terminal * (1 - secondGain) ** 2
  const first = pauseNow ? 0 : (-remaining * x) / (2 + remaining)
  const second = -secondGain * (x + first)
  return plan(x, first, second, terminal)
}

/** Apply only the first move. Compare both controllers from the same state. */
export function jointControlFrame(
  initial: number,
  mode: JointControlMode,
  step: number
) {
  if (!Number.isInteger(step) || step < 0 || step > 4) {
    throw new RangeError("The exercise spans steps 0 through 4.")
  }
  let x = initial
  let previousSecond: number | null = null
  for (let k = 0; k < step; k++) {
    const previous = jointMpc(x, mode, k)
    x = previous.next
    previousSecond = previous.second
  }
  return { x, previousSecond, lqr: jointLqr(x), mpc: jointMpc(x, mode, step) }
}

export const jointInputWeights = [2, 6, 12] as const
export const maxJointHorizon = 6

/**
 * One finite LQR plan starting at 4 degrees. The end time stays fixed.
 * With A = B = Q = 1, the positive Riccati fixed point solves P² - P - R = 0.
 */
export function jointLqrHorizon(
  r: (typeof jointInputWeights)[number],
  horizon: number,
  matched: boolean
) {
  if (!Number.isInteger(horizon) || horizon < 1 || horizon > maxJointHorizon) {
    throw new RangeError("Choose one to six control intervals.")
  }
  const fixedPoint = (1 + Math.sqrt(1 + 4 * r)) / 2
  const infiniteGain = fixedPoint / (r + fixedPoint)
  const terminal = matched ? fixedPoint : 0

  // P[k+1] determines the action at k, not the other way around.
  const gains: number[] = []
  const values = [terminal]
  let p = terminal
  for (let k = horizon - 1; k >= 0; k--) {
    const gain = p / (r + p)
    gains[k] = gain
    p = 1 + r * gain
    values.unshift(p)
  }
  const states = [4]
  const inputs = gains.map((gain, k) => {
    const x = states[k]!
    const u = gain === 0 ? 0 : -gain * x
    states.push(x + u)
    return u
  })
  return { infiniteGain, terminal, gains, values, states, inputs }
}
