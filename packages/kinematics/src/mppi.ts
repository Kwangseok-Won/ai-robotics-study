import { softmax } from "./norm-probability"

// Exact motion at 1 m/s from the origin, initially facing along +x.
function position(rate: number, seconds: number) {
  if (rate === 0) return { x: seconds, y: 0, angle: 0 }
  const angle = rate * seconds
  return {
    angle,
    x: Math.sin(angle) / rate,
    y: (2 * Math.sin(angle / 2) ** 2) / rate,
  }
}

const times = [0.5, 1, 1.5, 2]
const trace = (rate: number) =>
  Array.from({ length: 33 }, (_, i) => position(rate, i / 16))

// One unsmoothed update from zero nominal yaw rate with three fixed samples.
export function cornerPlan(turn: -1 | 0 | 1, lambda: number) {
  const costs = [1, 0, -1].map((rate) => {
    const cost = times.reduce((sum, t) => {
      const p = position(rate, t)
      const goal = position(turn, t)
      return sum + ((p.x - goal.x) ** 2 + (p.y - goal.y) ** 2)
    }, 0)
    return { rate, cost, path: trace(rate) }
  })
  const weights = softmax(
    costs.map((c) => -c.cost),
    lambda
  )
  const candidates = costs.map((c, i) => ({ ...c, weight: weights[i]! }))
  const rate = candidates.reduce((sum, c) => sum + c.rate * c.weight, 0)
  const frames = times.map((time) => {
    const mean = { x: 0, y: 0 }
    for (const candidate of candidates) {
      const p = position(candidate.rate, time)
      mean.x += p.x * candidate.weight
      mean.y += p.y * candidate.weight
    }
    return { time, pose: position(rate, time), mean }
  })
  return { candidates, rate, path: trace(rate), frames }
}
