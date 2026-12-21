import { jointLqr } from "./lqr-mpc"

/** Held angular velocities in degrees per second, one second each. */
export type VelocityPlan = readonly [number, number]

// Fixed for replay: Python random.Random(1818), successive gauss(0, 1)
// draws rounded to tenths. The unperturbed plan always comes first.
const firstDraws: VelocityPlan[] = [
  [1.3, 2.2],
  [-0.7, -0.1],
  [0.1, -0.6],
  [-2.3, -0.2],
]
const nextDraws: VelocityPlan[] = [
  [0.6, -0.8],
  [0.8, -0.8],
  [2.3, -0.9],
  [-0.6, 1.1],
]
const clip = (u: number) => Math.min(4, Math.max(-4, Math.round(10 * u) / 10))

export function sampleJoint<T extends { q1: number; q2: number }>(
  simulate: (plan: VelocityPlan) => T,
  count: number,
  scale: number,
  round: 1 | 2
) {
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > firstDraws.length + 1 ||
    ![0, 1, 2].includes(scale)
  ) {
    throw new RangeError("Expected 1 to 5 plans and a noise scale of 0, 1 or 2")
  }

  function search(nominal: VelocityPlan, draws: VelocityPlan[]) {
    const plans = [nominal]
    for (const [da, db] of draws.slice(0, count - 1)) {
      plans.push([clip(nominal[0] + scale * da), clip(nominal[1] + scale * db)])
    }
    const rows = plans.map((plan, index) => {
      const result = simulate(plan)
      const [a, b] = plan
      const cost = result.q1 ** 2 + result.q2 ** 2 + (a * a + b * b) / 4
      return { ...result, plan, index, cost }
    })
    const best = rows.reduce((old, next) => (next.cost < old.cost ? next : old))
    return { rows, best }
  }

  const { first, second } = jointLqr(4)
  const initial = search([first, second], firstDraws)
  return round === 1 ? initial : search(initial.best.plan, nextDraws)
}
