import { readFileSync } from "node:fs"
import { expect, it } from "vitest"

import { sensorResidual, vmlsContour, vmlsLoss } from "../src/projection-lab"

it("checks the orthogonal projection onto the 0° sensors' common direction", () => {
  for (const x of [1.8, 2, 2.2]) {
    const { dot, squared } = sensorResidual(x)
    expect(dot).toBeCloseTo(2 * (x - 2), 12)
    expect(squared).toBeCloseTo(2 * (x - 2) ** 2 + 0.02, 12)
  }
})

it("recreates the VMLS example from each of the three original equations", () => {
  expect(vmlsLoss([0.5, -0.5])).toBe(1)
  expect(vmlsLoss([0, 0])).toBe(2)
  expect(vmlsLoss([1 / 3, -1 / 3])).toBeCloseTo(2 / 3, 12)
  for (const level of [1 / 3, 1, 2, 3, 4]) {
    for (let i = 0; i < 120; i++) {
      const point = vmlsContour(level, (2 * Math.PI * i) / 120)
      expect(vmlsLoss(point)).toBeCloseTo(level + 2 / 3, 11)
      expect(Math.max(...point.map(Math.abs))).toBeLessThan(1.5)
    }
  }
})

it("matches Octave for each selectable point in both figures", () => {
  const rows = readFileSync(
    new URL("../fixtures/projection-lab.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(rows).toHaveLength(3)
  for (const row of rows) {
    const [x, a, b, dot, squared, u, v, loss] = row.split(",").map(Number)
    const r = sensorResidual(x!)
    expect(r.a).toBeCloseTo(a!, 12)
    expect(r.b).toBeCloseTo(b!, 12)
    expect(r.dot).toBeCloseTo(dot!, 12)
    expect(r.squared).toBeCloseTo(squared!, 12)
    expect(vmlsLoss([u!, v!])).toBeCloseTo(loss!, 12)
  }
})
