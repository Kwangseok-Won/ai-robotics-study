import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { parallax } from "../src/parallax"

it("matches the intersection of two Octave rays, including sub-arcsecond sight lines", () => {
  const rows = readFileSync(
    new URL("../fixtures/parallax.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(rows.length).toBe(90)
  for (const row of rows) {
    const [scale, n, d] = row.split(",").map(Number) as [number, number, number]
    expect(parallax(n, scale === 36000).depth / d).toBeCloseTo(1, 10)
  }
  expect(parallax(30, false).depth).toBeCloseTo(Math.sqrt(3), 10)
  expect(parallax(1, true).parsecs).toBeCloseTo(10, 9)
})
