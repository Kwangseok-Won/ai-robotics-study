import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { checkPlane, PlaneIntersectionLab } from "../src/plane-intersection"

it("matches the third equation at each selectable height on the first two planes", () => {
  for (let height = -1; height <= 3; height += 0.5) {
    const point = checkPlane("point", height)
    expect(point.trace).toBeNull()
    expect(point.match).toBe(height === 1)
    expect(checkPlane("line", height).match).toBe(true)
    expect(checkPlane("none", height).match).toBe(false)
  }
})

it("clips both vertical traces to the visible rectangle without changing their equations", () => {
  for (const [mode, rhs] of [
    ["line", 5],
    ["none", 6],
  ] as const) {
    const { trace } = checkPlane(mode, 1)
    expect(trace).toHaveLength(2)
    for (const [x, y] of trace!) {
      expect(x + y).toBe(rhs)
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThanOrEqual(4)
      expect(y).toBeGreaterThanOrEqual(1)
      expect(y).toBeLessThanOrEqual(5)
    }
  }
})

it("starts on the first button's target with the original figure cited", () => {
  const html = renderToStaticMarkup(<PlaneIntersectionLab />)
  expect(html).toContain("(2, 3, 1)")
  expect(html).toContain("z = 1")
  expect(html).toContain("oldid=1392074793")
  expect(html).not.toMatch(/NaN|Infinity/)
})
