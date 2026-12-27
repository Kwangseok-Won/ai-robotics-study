import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { logAt, MathRouteLab, warehouseRoute } from "../src/math-route"

it("reaches the box by each of the 35 shortest paths exactly once", () => {
  const routes = Array.from({ length: 35 }, (_, i) => warehouseRoute(i + 1))
  expect(new Set(routes.map(({ steps }) => steps.join(""))).size).toBe(35)
  for (const [i, { steps, points }] of routes.entries()) {
    expect(steps).toHaveLength(7)
    expect(steps[0]).toBe(i < 15 ? "북" : "서")
    expect(points[0]).toEqual([4, 3])
    expect(points.at(-1)).toEqual([0, 0])
    let [w, n] = [4, 3]
    for (const [j, step] of steps.entries()) {
      if (step === "북") n--
      else w--
      expect(points[j + 1]).toEqual([w, n])
    }
  }
  expect(() => warehouseRoute(0)).toThrow(RangeError)
  expect(() => warehouseRoute(36)).toThrow(RangeError)
})

it("compares each base and verifies the reading on the sensor", () => {
  for (const base of [2, Math.E, 10]) {
    expect(logAt(1, base)).toBeCloseTo(0)
    expect(logAt(base, base)).toBeCloseTo(1)
    expect(logAt(0.5, base)).toBeCloseTo(-logAt(2, base))
  }
  expect(logAt(1000, 10)).toBeCloseTo(3)
  expect(logAt(8, 2)).toBeCloseTo(3)
  expect(logAt(8, Math.E)).toBeCloseTo(2.079, 3)
  expect(logAt(8, 10)).toBeCloseTo(0.903, 3)
})

it("renders the two visual examples with captions and accessible names", () => {
  const paths = renderToStaticMarkup(<MathRouteLab />)
  const curves = renderToStaticMarkup(<MathRouteLab mode="logs" />)
  for (const html of [paths, curves]) {
    expect(html).toMatch(/<svg [^>]*role="img"[^>]*aria-label=/)
    expect(html).toMatch(/<figcaption>.*?oldid=1338430455/)
    expect(html).not.toMatch(/NaN|Infinity/)
  }
  expect(paths).toContain("15번")
  expect(paths).toContain("16번")
  expect(paths).toContain("35번")
  expect(paths).toContain("35개 중 15개")
  expect(paths).toContain(">20</text>")
  expect(curves).toContain("2.079")
  expect(curves).toContain("0.903")
})
