import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { trigCircle } from "../src/trig-circle"

it("matches independently rotated axes, triangle ratios and inverse angles on the whole dial", () => {
  const rows = readFileSync(
    new URL("../fixtures/trig-circle.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(rows).toHaveLength(25 * 5)
  for (const row of rows) {
    const [degrees, r, ...expected] = row.split(",").map(Number)
    const q = trigCircle(degrees!, r!)
    expect([
      q.angle,
      q.cos,
      q.sin,
      q.x,
      q.y,
      q.tan,
      q.arc,
      q.asinDeg,
      q.bearingDeg,
    ]).toEqual(
      expected.map((v) => (Number.isNaN(v) ? null : expect.closeTo(v, 10)))
    )
  }
})

it("separates the mirrored tips and the undefined tangent from the zero-length case", () => {
  const left = trigCircle(150, 2)
  const right = trigCircle(30, 2)
  expect(left.y).toBeCloseTo(1, 12)
  expect(left.x).toBeCloseTo(-Math.sqrt(3), 12)
  expect(right.x).toBeCloseTo(Math.sqrt(3), 12)
  expect(right.arc).toBeCloseTo(Math.PI / 3, 12)
  expect(left.asinDeg).toBeCloseTo(right.asinDeg, 12)
  expect(left.bearingDeg).toBeCloseTo(150, 12)
  expect(trigCircle(330, 2).bearingDeg).toBeCloseTo(-30, 12)
  expect(trigCircle(90, 2)).toMatchObject({ tan: null, bearingDeg: 90 })
  expect(trigCircle(30, 0).bearingDeg).toBeNull()
  expect(trigCircle(360, 1)).toMatchObject({ bearingDeg: 0, arc: 2 * Math.PI })
  expect(() => trigCircle(30, -1)).toThrow(RangeError)
})
