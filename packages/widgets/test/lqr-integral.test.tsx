import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import fixture from "../../kinematics/fixtures/lqr_cost_bridge.json"
import { leftCost, LqrIntegral } from "../src/lqr-integral"

it("matches Octave's left sums and shrinks the excess with each split", () => {
  let previous = Infinity
  for (const { n, left } of fixture.quadrature) {
    const { cells, sum } = leftCost(n)
    expect(cells).toHaveLength(n)
    expect(sum).toBe(left)
    expect(sum).toBeGreaterThan(fixture.exact)
    expect(sum).toBeLessThan(previous)
    previous = sum
  }
})

it("uses the height at the start of each interval", () => {
  expect(leftCost(2).cells).toEqual([
    { t: 0, height: 24, width: 0.5, area: 12 },
    { t: 0.5, height: 17, width: 0.5, area: 8.5 },
  ])
})

it("opens with one selectable rectangle and shows the exact integral and excess", () => {
  const html = renderToStaticMarkup(<LqrIntegral />)
  expect(html).toContain('aria-label="1번째 칸" aria-pressed="true"')
  expect(html).toContain("52/3 ≈ 17.3333")
  expect(html).toContain("≈ 6.6667")
  expect(html).toContain("16칸")
})
