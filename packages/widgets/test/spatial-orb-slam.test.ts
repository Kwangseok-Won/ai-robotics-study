import { expect, it } from "vitest"
import { orbStereo } from "../src/spatial-orb-slam"

it("projects the same label on the map along both calibrated camera rays", () => {
  for (let u = 330; u <= 354; u++) {
    const {
      focus: [x, y, z],
      dots,
    } = orbStereo.at(u)
    expect(z).toBe(1)
    expect(320 + (400 * (x - dots[0]!.at[0])) / (y - 2)).toBeCloseTo(360)
    expect(320 + (400 * (x - dots[1]!.at[0])) / (y - 2)).toBeCloseTo(u)
  }
  expect(orbStereo.presets.map((u) => orbStereo.at(u).result)).toEqual([
    "지도 좌표 (3.20, 4.00) m · 깊이 2.00 m",
    "지도 좌표 (3.40, 6.00) m · 깊이 4.00 m",
    "지도 좌표 (3.80, 10.00) m · 깊이 8.00 m",
  ])
})
