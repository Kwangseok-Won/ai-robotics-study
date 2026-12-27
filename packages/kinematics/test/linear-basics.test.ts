import { readFileSync } from "node:fs"
import { it, expect } from "vitest"
import { observeAxes } from "../src/linear-basics"

it("recovers the minimum norm solution and the two eigenvalues for all sensor angles", () => {
  const rows = readFileSync(
    new URL("../fixtures/linear-basics.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(rows).toHaveLength(19 * 3)
  for (const row of rows) {
    const [degrees, bias, ...values] = row.split(",").map(Number)
    const q = observeAxes(degrees!, bias)
    expect([q.first, q.second, q.x, q.y, q.det, q.east, q.north]).toEqual(
      values.map((v) => expect.closeTo(v, 11))
    )
  }
})
it("amplifies opposite errors as the sensors align", () => {
  expect(observeAxes(30)).toMatchObject({
    first: expect.closeTo(Math.sqrt(3) + 0.6),
    second: expect.closeTo(Math.sqrt(3) - 0.6),
    y: expect.closeTo(1.2),
    east: expect.closeTo(1.5),
    north: expect.closeTo(0.5),
  })
  expect(observeAxes(5).y).toBeCloseTo(2.15, 2)
  expect(observeAxes(0)).toMatchObject({ x: 2, y: 0, first: 2.1, second: 1.9 })
  expect(observeAxes(90)).toMatchObject({ x: 0, y: 1.1 })
})
