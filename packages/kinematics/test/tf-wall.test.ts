import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { tfWall } from "../src/tf-wall"

const csv = readFileSync(
  new URL("../fixtures/tf-wall.csv", import.meta.url),
  "utf8"
)
const rows = csv
  .trim()
  .split("\n")
  .map((line) => line.split(",").map(Number))
it("checks both time policies at all three delays against Modern Robotics", () => {
  expect(rows).toHaveLength(6)
  rows.forEach((row, i) => {
    const delay = Math.floor(i / 2) / 2
    const latest = i % 2
    const { lookup, base, sensor, range, displayed, error } = tfWall(
      delay,
      latest ? "latest" : "stamp"
    )
    expect([
      delay,
      latest,
      lookup,
      base,
      sensor,
      range,
      displayed,
      error,
    ]).toEqual(row)
  })
})
