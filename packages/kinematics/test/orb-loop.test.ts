import { describe, expect, it } from "vitest"

import { orbLoop } from "../src/orb-loop"

describe("monocular loop geometry in a plane", () => {
  it("rotates about A without changing the lengths before scale correction", () => {
    const view = orbLoop("first", 1)
    expect(view.current).toEqual([
      [5, 2],
      [5, 10],
      [1, 2],
    ])
    expect(view.aligned).toEqual([
      [0, 0],
      [8, 0],
      [0, 4],
    ])
    expect(view.errorB).toBe(2)
    expect(view.errorC).toBe(1)
    expect(view.verdict).toBe("adjust")
  })

  it("fits AB in both places but checks C separately", () => {
    const here = orbLoop("first", 0.75)
    const other = orbLoop("second", 0.75)
    expect(here.previous).toEqual([
      [0, 0],
      [6, 0],
      [0, 3],
    ])
    expect(here.aligned).toEqual(here.previous)
    expect(other.previous[2]).toEqual([2, 3])
    expect(other.aligned).toEqual(here.aligned)
    expect(here.verdict).toBe("agree")
    expect(other.verdict).toBe("reject")
    expect(other.errorC).toBe(2)
  })

  it("reports the distance to each earlier landmark at every slider position", () => {
    for (let percent = 50; percent <= 100; percent += 5) {
      const s = percent / 100
      for (const candidate of ["first", "second"] as const) {
        const view = orbLoop(candidate, s)
        expect(view.fitScale).toBe(6 / 8)
        expect(view.lengthAB).toBeCloseTo(8 * s)
        expect(view.errorB).toBeCloseTo(Math.abs(8 * s - 6))
        const dx = candidate === "first" ? 0 : 2
        expect(view.errorC).toBeCloseTo(Math.sqrt(dx ** 2 + (4 * s - 3) ** 2))
        if (s !== view.fitScale) expect(view.verdict).toBe("adjust")
      }
    }
  })
})
