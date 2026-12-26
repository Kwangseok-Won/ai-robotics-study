import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import reference from "../../kinematics/fixtures/gaussian-fields.json"
import { FlowLab } from "../src/flow-lab"
import { formation, formationTable, velocity } from "../src/flow-math"

it("matches the Octave polygon and Modern Robotics rotation at all 81 settings", () => {
  expect(reference.flow).toHaveLength(243)
  for (const [a, b, t, x, y, area, div, curl] of reference.flow) {
    const state = formation(a!, b!, t!)
    expect(state.x).toBeCloseTo(x!, 12)
    expect(state.y).toBeCloseTo(y!, 12)
    expect(state.area).toBeCloseTo(area!, 12)
    expect(state.div).toBe(div)
    expect(state.curl).toBe(curl)
    for (const [i, [px, py]] of state.points.entries()) {
      const theta = state.angle + (i * Math.PI) / 2
      expect(px).toBeCloseTo(Math.cos(theta) * Math.exp(a! * t!), 12)
      expect(py).toBeCloseTo(Math.sin(theta) * Math.exp(a! * t!), 12)
    }
  }
})

it("uses the field as instantaneous velocity and divergence as fractional area rate", () => {
  const h = 1e-5
  for (const [a, b, t] of reference.flow) {
    const at = (offset: number) => formation(a!, b!, t! + offset)
    const current = at(0)
    const left = at(-h)
    const right = at(h)
    const [u, v] = velocity(a!, b!, current.x, current.y)
    expect((right.x - left.x) / (2 * h)).toBeCloseTo(u, 8)
    expect((right.y - left.y) / (2 * h)).toBeCloseTo(v, 8)
    expect((right.area - left.area) / (2 * h * current.area)).toBeCloseTo(
      current.div,
      8
    )
    expect((right.angle - left.angle) / h).toBeCloseTo(current.curl, 8)
  }
})

it("keeps the worked examples and 101-row sweep in step", () => {
  expect(velocity(0.5, 1, 1, 0)).toEqual([0.5, 1])
  expect(velocity(0.5, 1, 0, 1)).toEqual([-1, 0.5])
  expect(velocity(0.5, 1, 0, 0)).toEqual([0, 0])
  expect(velocity(0, -1, 1, 0)).toEqual([0, -1])
  const rows = formationTable(0.5, 1)
  expect(rows).toHaveLength(101)
  expect(rows[0]).toEqual([0, 2, 1, 0, 0])
  expect(rows[50]!.map((x) => x.toFixed(3))).toEqual([
    "0.500",
    "3.297",
    "1.127",
    "0.616",
    "0.500",
  ])
  for (const [i, [t, area, x, y, angle]] of rows.entries()) {
    expect(t).toBe(i / 100)
    expect(area).toBeCloseTo(2 * Math.exp(t!), 12)
    expect(Math.atan2(y!, x!)).toBeCloseTo(angle!, 12)
  }
  expect(formation(0, -1, 0.5).area).toBe(2)
  expect(formation(1, 0, 0.5).area).toBeCloseTo(5.437, 3)
  expect(formation(-1, 0, 0.5).area).toBeCloseTo(0.736, 3)
})

it("renders the complete default field and readouts without loading WebGL", () => {
  const html = renderToStaticMarkup(<FlowLab />)
  expect(html).toContain("3.297 m²")
  expect(html).toContain("(1.127, 0.616) m")
  expect(html).toContain("0.5000 rad")
  expect(html.match(/<line /g)).toHaveLength(24)
  expect(html).not.toMatch(/NaN|Infinity|<canvas/)
})
