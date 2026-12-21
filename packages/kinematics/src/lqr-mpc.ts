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

const startingGains = {
  positive: Math.SQRT1_2,
  negative: -Math.SQRT1_2,
  fast: 2,
  slow: 0.25,
}
export type GainStart = keyof typeof startingGains
export const maxGainUpdates = 4

/** Ideal velocity control, x(0) = 4 degrees, cost rate x² + 2v². */
export function jointGainStudy(start: GainStart, updates = 0) {
  if (
    !Object.hasOwn(startingGains, start) ||
    !Number.isInteger(updates) ||
    updates < 0 ||
    updates > maxGainUpdates ||
    (updates !== 0 && start !== "fast" && start !== "slow")
  ) {
    throw new RangeError(
      "Only the two positive trial gains can be updated, up to four times."
    )
  }
  let gain = startingGains[start]
  for (let j = 0; j < updates; j++) {
    // Evaluate the fixed policy, then use V/R as the new gain. No time advances.
    const value = (1 + 2 * gain * gain) / (2 * gain)
    gain = value / 2
  }
  const angles = Array.from(
    { length: 41 },
    (_, i) => 4 * Math.exp((-gain * i) / 40)
  )
  // The integral diverges for the other root, even though it solves the CARE.
  const errorCost = gain > 0 ? 8 / gain : Infinity
  const inputCost = gain > 0 ? 16 * gain : Infinity
  return {
    gain,
    speed: -4 * gain,
    angles,
    errorCost,
    inputCost,
    total: errorCost + inputCost,
  }
}

export const jointSensorStds: readonly number[] = [0.5, 1, 2]
export const jointLqgWeights: readonly number[] = [2, 6]

/** One unconstrained step with a direct angle reading and a fixed end cost. */
export function jointEstimateControl(y: number, sensorStd: number, r: number) {
  if (
    !Number.isInteger(y) ||
    y < 2 ||
    y > 6 ||
    !jointSensorStds.includes(sensorStd) ||
    !jointLqgWeights.includes(r)
  ) {
    throw new RangeError(
      "Use a reading of 2 to 6 degrees, sensor SD 0.5, 1 or 2, and input weight 2 or 6."
    )
  }
  const prior = 4
  const kalmanGain = 1 / (1 + sensorStd ** 2)
  const mean = prior + kalmanGain * (y - prior)
  const variance = 1 - kalmanGain

  const terminal = 2
  const controlGain = terminal / (r + terminal)
  const input = -controlGain * mean
  const rawInput = -controlGain * y
  return {
    prior,
    kalmanGain,
    mean,
    variance,
    controlGain,
    input,
    next: mean + input,
    rawInput,
    // Only the completed square differs between these two conditional costs.
    excessCost: (r + terminal) * (rawInput - input) ** 2,
  }
}

export const jointMoveLimits = [1, 2, 3] as const
type MoveLimit = (typeof jointMoveLimits)[number]

/**
 * Two moves, each with magnitude at most limit. All errors in this trial
 * are nonnegative. A null plan means no commands satisfy every constraint.
 */
export function limitedPlan(x: number, limit: number, exact: boolean) {
  if (![x, limit].every((v) => Number.isFinite(v) && v >= 0)) {
    throw new RangeError("Expected a finite nonnegative error and move limit.")
  }
  if (exact && x > 2 * limit) return null

  // With the terminal equality, b = -(x+a). Otherwise minimize over b
  // after choosing a: clipping *both* unconstrained commands would be wrong.
  const first = -Math.min(limit, exact ? (3 * x) / 5 : x / 2)
  const next = x + first
  const second = exact ? -next : -Math.min(limit, next / 2)
  return { x, ...plan(x, first, second, exact ? 0 : 2) }
}

/** Disturb only the first transition, after the controller commits to a. */
export function jointLimitTrial(
  limit: MoveLimit,
  exact: boolean,
  disturbance: 0 | 3
) {
  const initial = limitedPlan(4, limit, exact)
  const measured = initial ? initial.next + disturbance : null
  const revised = measured === null ? null : limitedPlan(measured, limit, exact)
  return { initial, measured, revised }
}

/** Minimize weightA (a - center)^2 + weightB b^2 subject to a + b = -2. */
export function jointSplit(effortOnly: boolean) {
  // For the full cost, 4 + 2a² + (2+a)² + 2b² = 20/3 + 3(a+2/3)² + 2b².
  const center = effortOnly ? 0 : -2 / 3
  const weightA = effortOnly ? 1 : 3
  const weightB = effortOnly ? 1 : 2
  const a = (weightA * center - 2 * weightB) / (weightA + weightB)
  const b = -2 - a
  const level = weightA * (a - center) ** 2 + weightB * b ** 2
  return {
    a,
    b,
    center,
    effort: a ** 2 + b ** 2,
    cost: plan(2, a, b, 0).cost,
    radiusA: Math.sqrt(level / weightA),
    radiusB: Math.sqrt(level / weightB),
  }
}

/** Known drift only on move one. Each command precedes a fresh symmetric shock. */
export function jointFeedback(d: number, sigma: number) {
  if (![-2, 0, 2].includes(d) || ![0, 1, 2].includes(sigma)) {
    throw new RangeError(
      "Choose a drift of -2, 0 or 2 and a noise size of 0, 1 or 2."
    )
  }
  // Use the deterministic plan from the shifted state for its inputs only.
  // The actual first state cost is 4² even when d is nonzero.
  const { first, second: planned } = jointLqr(4 + d)
  const shocks = sigma === 0 ? [0] : [-sigma, sigma]
  const cases = shocks.flatMap((w0) => {
    const x1 = 4 + first + d + w0
    const second = -x1 / 2
    const subtotal = 4 ** 2 + 2 * first ** 2 + x1 ** 2
    return shocks.map((w1) => {
      const feedbackEnd = x1 + second + w1
      const fixedEnd = x1 + planned + w1
      return {
        w0,
        w1,
        x1,
        second,
        feedbackEnd,
        fixedEnd,
        feedbackCost: subtotal + 2 * second ** 2 + 2 * feedbackEnd ** 2,
        fixedCost: subtotal + 2 * planned ** 2 + 2 * fixedEnd ** 2,
      }
    })
  })
  const mean = (key: "feedbackCost" | "fixedCost") =>
    cases.reduce((sum, outcome) => sum + outcome[key], 0) / cases.length
  return {
    first,
    planned,
    cases,
    feedbackMean: mean("feedbackCost"),
    fixedMean: mean("fixedCost"),
  }
}
