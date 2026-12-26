import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import reference from "../../kinematics/fixtures/gaussian-fields.json"
import { BasisLab, basisAt } from "../src/basis-lab"

it("matches Octave for all three grids, including the two transformation laws", () => {
  expect(reference.basis.map((row) => row[0])).toEqual([1, 2, 4])
  for (const [s, ...values] of reference.basis) {
    const { vx, rx, gradientX, delta, xx, xy, yy, variance } = basisAt(s!)
    expect([vx, rx, gradientX, delta, xx, xy, yy, variance]).toEqual(values)
    expect(s! * vx).toBe(2)
    expect(gradientX * s! * s!).toBe(rx)
  }
})

it("keeps four temperature errors and their population variance invariant", () => {
  for (const s of [1, 2, 4]) {
    const { points, variance, rx, ry } = basisAt(s)
    expect(points.map((p) => [s * p.x, p.y])).toEqual([
      [1, 1],
      [-1, -1],
      [1, 0],
      [-1, 0],
    ])
    expect(points.map((p) => p.change)).toEqual([1, -1, 3, -3])
    expect(
      points.reduce((sum, p) => sum + p.change * p.change, 0) / points.length
    ).toBe(variance)
    expect(points.reduce((sum, p) => sum + rx * p.x + ry * p.y, 0)).toBe(0)
  }
})

it("renders the default two-metre grid and projected temperature", () => {
  const html = renderToStaticMarkup(<BasisLab />)
  expect(html).toContain("가로 한 칸이 2 m입니다.")
  expect(html).toContain("20 °C에서 24 °C")
  expect(html).toContain("온도 차 6 × 1 − 2 × 1 = 4 °C")
  expect(html).not.toMatch(/NaN|Infinity|undefined/)
})
