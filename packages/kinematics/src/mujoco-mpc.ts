// Classroom ParticleFixed analogue. Each force is held for a whole Euler step.
export const dt = 0.2
export const goal = 0.25
export const planLabels = ["0", "A", "B", "C"] as const
export const examplePlans = [
  [0, 0, 0, 0, 0],
  [1, 1, 0, -1, -1],
  [1, 0, 0, 0, 0],
  [1, 1, 1, 1, 1],
] as const

export type Particle = { x: number; v: number }
export type Advance = (state: Particle, u: number) => Particle
const rest = { x: 0, v: 0 }
const integrate: Advance = (state, u) => {
  const v = state.v + dt * u
  return { x: state.x + dt * v, v }
}

export function rollout(
  plan: readonly number[],
  r = 0.1,
  initial: Particle = rest,
  advance: Advance = integrate
) {
  let positionCost = 0,
    speedCost = 0,
    forceCost = 0,
    total = 0
  let state = initial
  const steps = plan.map((u) => {
    state = advance(state, u)
    const { x, v } = state
    const position = 5 * (x - goal) ** 2
    const speed = 0.1 * v ** 2
    const force = r * u ** 2
    const stage = position + speed + force
    positionCost += position
    speedCost += speed
    forceCost += force
    total += stage
    return { x, v, u, stage, total }
  })
  return { steps, positionCost, speedCost, forceCost, total }
}

// Fixed seed per round so changing N preserves the prefix of perturbations.
// Box-Muller transforms pairs of uniform variates into standard normal samples.
function normalSampler(seed: number) {
  let state = seed
  function uniform() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return (state + 0.5) / 4294967296
  }
  return () =>
    Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform())
}

export type Settings = { count: number; sigma: number; push: boolean }
export const initialSettings: Settings = { count: 32, sigma: 0.6, push: false }
export const pushStep = 5
export const pushSpeed = 0.35

// Howell et al., Algorithm 4. Only the first action advances the real state.
// The remaining trajectory is a prediction, recomputed after the next reading.
export function samplingRun(
  { count, sigma, push }: Settings,
  advance: Advance = integrate
) {
  let state = rest
  let nominal: readonly number[] = examplePlans[0]
  return Array.from({ length: 20 }, (_, round) => {
    if (push && round === pushStep) state = { ...state, v: state.v + pushSpeed }
    const sample = normalSampler(2022 + round)
    const candidates = Array.from({ length: count }, (_, i) => {
      const plan =
        i === 0
          ? nominal
          : nominal.map((u) => Math.max(-1, Math.min(1, u + sigma * sample())))
      return { index: i, plan, ...rollout(plan, 0.1, state, advance) }
    })
    const best = candidates.reduce((a, b) => (b.total < a.total ? b : a))
    const frame = { state, candidates, best }
    const { x, v } = best.steps[0]!
    state = { x, v }
    nominal = [...best.plan.slice(1), best.plan.at(-1)!]
    return frame
  })
}
