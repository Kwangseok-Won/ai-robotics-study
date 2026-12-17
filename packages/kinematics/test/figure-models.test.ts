import { expect, it } from "vitest"
import {
  configurationPoint,
  imageCoordinates,
  potentialHeight,
} from "../src/figure-models"

it("wraps exactly the angular coordinates of the four spaces", () => {
  for (const space of ["torus", "sphere", "cylinder", "plane"] as const) {
    const start = configurationPoint(space, 0, 30)
    const end = configurationPoint(space, 360, 30)
    if (space === "torus" || space === "sphere")
      end.forEach((v, i) => expect(v).toBeCloseTo(start[i]!))
    else expect(end[0] - start[0]).toBe(360)
  }
  for (const space of ["torus", "cylinder"] as const) {
    const start = configurationPoint(space, 0, 0)
    configurationPoint(space, 0, 360).forEach((v, i) =>
      expect(v).toBeCloseTo(start[i]!)
    )
  }
  expect(configurationPoint("torus", 0, 90)).toEqual([0, 0.65, 1.7])
  expect(configurationPoint("sphere", 30, 30)[1]).toBeCloseTo(1)
  expect(configurationPoint("sphere", 120, 90)[2]).toBeCloseTo(0)
  expect(configurationPoint("plane", 2, 1)).toEqual([2, 0, -1])
})

it("shows the two perpendicular cuts of each potential through its stationary point", () => {
  for (const kind of ["saddle", "minimum", "maximum"] as const) {
    expect(potentialHeight(kind, 0, 0)).toBeCloseTo(0)
    for (const sign of [-1, 1]) {
      expect(potentialHeight(kind, sign, 0)).toBe(kind === "maximum" ? -1 : 1)
      expect(potentialHeight(kind, 0, sign)).toBe(kind === "minimum" ? 1 : -1)
    }
  }
})

it("matches both 7 × 5 grids at depth 6 and keeps the projected point on the ray", () => {
  expect(imageCoordinates(6)).toEqual({
    column: 1,
    row: 1,
    bottomRow: 3,
    x: 2,
    y: 1,
  })
  for (let depth = 4; depth <= 10; depth++) {
    const { column, row, bottomRow, x, y } = imageCoordinates(depth)
    expect(column).toBeGreaterThanOrEqual(0)
    expect(row + bottomRow).toBeCloseTo(4)
    expect(x * depth).toBeCloseTo(12)
    expect(y * depth).toBeCloseTo(6)
  }
})
