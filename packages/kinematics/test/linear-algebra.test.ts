import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { buttonPlane, planeMotion } from "../src/linear-algebra"

it("matches the redundant and independent commands in all 243 Octave cases", () => {
  const rows = readFileSync(
    new URL("../fixtures/linear-algebra.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(rows).toHaveLength(9 * 9 * 3)
  for (const row of rows) {
    const [c, d, t, ...rest] = row.split(",").map(Number)
    const result = planeMotion(c!, d!, t!)
    expect([...result.command, ...result.point, result.residual]).toEqual(
      rest.slice(0, 7)
    )
    const plane = buttonPlane(t!)
    const [i, j] = plane.coordinates(c!, d!)
    expect([
      plane.rank,
      ...plane.second,
      ...planeMotion(i, j, 0).point,
    ]).toEqual(rest.slice(7))
  }
})

it("changes the route but keeps the point, including the closed loop", () => {
  expect(planeMotion(2, 1, 0).point).toEqual([5, 10, 4])
  expect(planeMotion(2, 1, 1)).toEqual({
    command: [1, 0, 1],
    point: [5, 10, 4],
    residual: 0,
  })
  expect(planeMotion(0, 0, 1)).toEqual({
    command: [-1, -1, 1],
    point: [0, 0, 0],
    residual: 0,
  })
  expect(planeMotion(1, 1, 0).point).toEqual([3, 7, 3])
  expect(planeMotion(-1, 0.5, 0).point).toEqual([-1.5, -1, 0])
})

it("loses a direction only when the two buttons coincide", () => {
  const halfway = buttonPlane(0.5)
  expect(halfway.rank).toBe(2)
  expect(halfway.second).toEqual([1.5, 3.5, 1.5])
  expect(halfway.coordinates(-1, 2)).toEqual([0, 1])
  const line = buttonPlane(1)
  expect(line.rank).toBe(1)
  expect(line.coordinates(1, -1)).toEqual([0, 0])
  expect(line.coordinates(2, 0)).toEqual(line.coordinates(0, 2))
})
