import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { railMotion } from "../src/rotating-frames"

it("matches Cartesian finite differences of the Octave Modern Robotics rotations", () => {
  const rows = readFileSync(
    new URL("../fixtures/rotating-frames.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(rows).toHaveLength(153)
  for (const row of rows) {
    const n = row.split(",").map(Number)
    const f = railMotion(n[0]!, n[1], n[2], n[3], n[4])
    expect([f.radialSpeed, f.transverseSpeed, f.radial, f.transverse]).toEqual(
      n.slice(5).map((x) => expect.closeTo(x, 7))
    )
  }
})

it("requires inward force to maintain slide speed but none for a free radial slide", () => {
  const driven = railMotion(1)
  expect([driven.radial, driven.transverse]).toEqual([-2, 2])
  expect(railMotion(1, 1, 2, 0, 2).radial).toBe(0)
  expect(railMotion(-1).coriolis).toBe(-2)
  expect(railMotion(1, -1).coriolis).toBe(-2)
  expect(railMotion(1, 0).radial).toBeCloseTo(0)
  expect(railMotion(0).coriolis).toBe(0)
})
