import { readFileSync } from "node:fs"
import { it, expect } from "vitest"
import {
  laserColumn,
  laserSpaces,
  laserProjection,
  equivalentCommand,
} from "../src/laser-spaces"

it("reconstructs the four laser directions from the independent columns", () => {
  expect(([0, 1, 2, 3] as const).map(laserColumn)).toEqual([
    [2, 3, 1],
    [1, 4, 2],
    [3, 7, 3],
    [0, 0, -1],
  ])
  expect(laserSpaces(2)).toEqual({ rank: 2, nullity: 0, leftNullity: 1 })
  expect(laserSpaces(3)).toEqual({ rank: 2, nullity: 1, leftNullity: 1 })
  expect(laserSpaces(4)).toEqual({ rank: 3, nullity: 1, leftNullity: 0 })
})

it("matches Octave least squares and pseudoinverse along both sliders", () => {
  const rows = readFileSync(
    new URL("../fixtures/laser-spaces.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(rows).toHaveLength(41)
  for (const row of rows) {
    const [t, ...expected] = row.split(",").map(Number)
    const { trial, error } = laserProjection(t!)
    const { point, command, cost, dot } = equivalentCommand(t!)
    expect([...trial, error, ...command, cost]).toEqual(
      expected.map((n) => expect.closeTo(n, 12))
    )
    expect(point).toEqual([5, 10, 4].map((n) => expect.closeTo(n, 12)))
    expect(dot).toBeCloseTo(3 * (t! - 1), 12)
    expect(cost).toBeCloseTo(2 + 3 * (t! - 1) ** 2, 12)
  }
})
it("finds the nearest point and the shortest command in their own spaces", () => {
  const { c, d, point, error, minimum } = laserProjection(1)
  expect([c, d, ...point]).toEqual(
    [-11, 12, -10, 15, 13].map((n) => expect.closeTo(n / 38, 12))
  )
  expect(minimum).toBeCloseTo(5 / Math.sqrt(38), 12)
  expect(error).toBe(minimum)
  expect(laserProjection(0).error).toBe(1)
  expect(laserProjection(2).error).toBeCloseTo(1, 12)
  expect(equivalentCommand(1)).toMatchObject({
    command: [1, 0, 1],
    cost: 2,
    dot: 0,
  })
})
