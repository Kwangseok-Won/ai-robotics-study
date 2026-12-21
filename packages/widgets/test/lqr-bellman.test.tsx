import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { jointCost } from "@workspace/kinematics/osqp"
import data from "../../kinematics/fixtures/lqr_cost_bridge.json"
import { choices, LqrBellman } from "../src/lqr-bellman"

it("scores every first move and its optimal continuation against Octave", () => {
  expect(choices).toHaveLength(data.plans.length)
  for (const [i, c] of choices.entries()) {
    const { b, ...expected } = data.plans[i]!
    expect(c).toMatchObject(expected)
    expect(c.b).toBeCloseTo(b, 12)
    expect(jointCost(c.a, c.b)).toBe(c.total)
    expect(c.total).toBe(32 + 4 * (c.a + 2) ** 2)
  }
})
it("opens at the greedy decision without a 3D renderer", () => {
  const html = renderToStaticMarkup(<LqrBellman />)
  expect(html).toContain("0°에서 16")
  expect(html).not.toContain("data-osqp-surface")
})
