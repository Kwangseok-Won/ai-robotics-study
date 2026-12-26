/** A two-step delivery. Only the first decision is sampled from the policy. */
export type Route = "upper" | "lower"
export const GAMMA = 0.9
export const PRIZE = 4
export const RETURN = GAMMA * PRIZE
const OLD_P = 0.5

export function upperProbability(theta: number) {
  return 1 / (1 + Math.exp(-theta))
}

export function chooseRoute(p: number, draw: number): Route {
  return draw < p ? "upper" : "lower"
}

type Stop = "s" | "u" | "d"
type Observation = { from: Stop; to: Stop | null; reward: number }
type Values = Record<Stop, number>

/** The learner sees just one transition, without a route map or a reward table. */
export function tdStep(
  before: Values,
  event: Observation,
  gamma: number,
  alpha = 0.5
) {
  const { from, to, reward } = event
  const next = to === null ? 0 : before[to]
  const target = reward + gamma * next
  const delta = target - before[from]
  const after = { ...before, [from]: before[from] + alpha * delta }
  return { event, before, next, target, delta, after }
}

export function replay(routes: readonly Route[], gamma = GAMMA) {
  const history: ReturnType<typeof tdStep>[] = []
  let values: Values = { s: 0, u: 0, d: 0 }
  for (const route of routes) {
    const stop = route === "upper" ? "u" : "d"
    const first = tdStep(values, { from: "s", to: stop, reward: 0 }, gamma)
    const last = tdStep(
      first.after,
      { from: stop, to: null, reward: stop === "u" ? PRIZE : 0 },
      gamma
    )
    history.push(first, last)
    values = last.after
  }
  return history
}

/** REINFORCE with either zero or an exact, fixed state baseline. */
export function policyStep(
  theta: number,
  route: Route,
  centered = true,
  eta = 0.5
) {
  const p = upperProbability(theta)
  const expected = RETURN * p
  const baseline = centered ? expected : 0
  const upper = route === "upper"
  const gain = upper ? RETURN : 0
  const advantage = gain - baseline
  const score = (upper ? 1 : 0) - p
  const gradient = score * advantage
  const thetaNew = theta + eta * gradient
  return {
    p,
    expected,
    baseline,
    gain,
    score,
    advantage,
    gradient,
    thetaNew,
    pNew: upperProbability(thetaNew),
    exactGradient: RETURN * p * (1 - p),
  }
}

/** The ratio is clipped before multiplication. A negative advantage reverses the ordering. */
export function clipSample(ratio: number, advantage: number, epsilon: number) {
  const bounded = Math.max(1 - epsilon, Math.min(1 + epsilon, ratio))
  const raw = ratio * advantage
  const limited = bounded * advantage
  return { ratio, advantage, raw, limited, value: Math.min(raw, limited) }
}

/** One upper and one lower sample from the same frozen, equiprobable policy. */
export function batchAt(p: number, epsilon = 0.2) {
  const upper = clipSample(p / OLD_P, RETURN * (1 - OLD_P), epsilon)
  const lower = clipSample((1 - p) / (1 - OLD_P), -RETURN * OLD_P, epsilon)
  const raw = (upper.raw + lower.raw) / 2
  const mean = (upper.value + lower.value) / 2
  return { p, upper, lower, raw, mean }
}

export function batchSweep(epsilon: number) {
  return Array.from({ length: 99 }, (_, i) => {
    const { p, upper, lower, raw, mean } = batchAt((i + 1) / 100, epsilon)
    return [p, mean, raw, upper.value, lower.value]
  })
}

/**
 * In this symmetric batch both terms flatten at the same p. At the kink
 * choose the flat-side subgradient. No entropy bonus or value loss here.
 */
export function epochs(eta: number, epsilon = 0.2) {
  let plain = 0,
    clipped = 0
  return Array.from({ length: 9 }, (_, step) => {
    const p = upperProbability(clipped)
    const q = upperProbability(plain)
    const boundary = OLD_P * (1 + epsilon)
    const gradient = p >= boundary ? 0 : RETURN * p * (1 - p)
    const state = {
      step,
      p,
      q,
      boundary,
      gradient,
      theta: clipped,
      objective: batchAt(p, epsilon).mean,
    }
    clipped += eta * gradient
    plain += eta * RETURN * q * (1 - q)
    return state
  })
}
