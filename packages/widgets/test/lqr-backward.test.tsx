import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import rows from "../../kinematics/fixtures/lqr-horizon.json"
import { backwardPass, LqrBackward } from "../src/lqr-backward"

it.each([false, true])(
  "reconstructs the Octave qp solution, matched=%s",
  (matched) => {
    const row = rows.find(
      (r) => r.r === 2 && r.horizon === 2 && r.matched === matched
    )!
    const { plan, costs, total } = backwardPass(matched)
    for (const key of ["inputs", "states", "gains"] as const) {
      expect(plan[key]).toHaveLength(row[key].length)
      row[key].forEach((n, i) => expect(plan[key][i]).toBeCloseTo(n, 12))
    }
    expect(total).toBeCloseTo(row.cost, 12)
    for (const [k, p] of plan.values.entries()) {
      const remaining = costs.slice(k).reduce((a, b) => a + b, 0)
      expect(p * plan.states[k]! ** 2).toBeCloseTo(remaining, 12)
    }
  }
)

it("shows exact fractions including both stage costs and the terminal cost", () => {
  expect(backwardPass(false)).toMatchObject({
    p: ["5/3", "1", "0"],
    gain: ["1/3", "0"],
    x: ["4", "8/3", "8/3"],
    u: ["−4/3", "0"],
    cost: ["176/9", "64/9", "0"],
    sum: "80/3",
  })
  expect(backwardPass(true)).toMatchObject({
    p: ["2", "2", "2"],
    gain: ["1/2", "1/2"],
    x: ["4", "2", "1"],
    u: ["−2", "−1"],
    cost: ["24", "6", "2"],
    sum: "32",
  })
})

it("starts at the terminal coefficient with the two gains still unknown", () => {
  const html = renderToStaticMarkup(<LqrBackward />)
  expect(html).toContain('aria-pressed="true">P₂ = 0')
  expect(html).toContain("x₀ = 4°")
  expect(html).toContain("K₁ = ?")
  expect(html).toContain("K₀ = ?")
  expect(html).toContain("끝 비용 = 0 × x₂²")
})
