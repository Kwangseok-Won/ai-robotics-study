import { expect, it } from "vitest"

import { viewCenter } from "../src/globe-view"
import type { GeoPoint } from "../src/spatial-types"

const place = (at: GeoPoint) => ({ at, name: "", tone: "teal" as const })

it("starts above the middle of two places, also across the date line", () => {
  const [lon, lat] = viewCenter({
    lines: [],
    places: [place([170, 10]), place([-170, 10])],
  })
  expect(Math.abs(lon)).toBeCloseTo(180, 10)
  // The middle of two places on one parallel lies nearer to the pole.
  expect(lat).toBeCloseTo(10.15, 2)
})

it("counts every point of a line", () => {
  const meridian: GeoPoint[] = [0, 10, 20, 30, 40].map((lat) => [127, lat])
  const [lon, lat] = viewCenter({
    lines: [{ path: meridian, tone: "teal" }],
    places: [],
  })
  expect(lon).toBeCloseTo(127, 10)
  expect(lat).toBeCloseTo(20, 10)
})
