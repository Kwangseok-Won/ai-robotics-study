import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import {
  type CorridorInput,
  corridorDefault,
  corridorUpdate,
  systematicResample,
} from "../src/index"

type Reference = CorridorInput & {
  x: number[]
  range: number[]
  weights: number[]
  counts: number[]
  mean: number
  ess: number
}
const cases: Reference[] = JSON.parse(
  readFileSync(
    new URL("../fixtures/particle-filter.json", import.meta.url),
    "utf8"
  )
)

describe("one particle-filter step in the corridor", () => {
  it.each(cases)(
    "matches Octave at u=$u, z=$z, sigma=$sigma, r=$r, wall=$wall",
    (ref) => {
      const result = corridorUpdate(ref)
      expect(result.x).toEqual(ref.x)
      expect(result.range).toEqual(ref.range)
      ref.weights.forEach((w, i) =>
        expect(result.weights[i]! / w).toBeCloseTo(1, 11)
      )
      expect(result.mean).toBeCloseTo(ref.mean, 11)
      expect(result.ess).toBeCloseTo(ref.ess, 11)
      expect(result.counts).toEqual(ref.counts)
    }
  )

  it("separates the two peaks from the mean, then resolves them with the wall", () => {
    const first = corridorUpdate(corridorDefault)
    expect(first.x).not.toContain(5)
    expect(first.weights[2]).toBeCloseTo(0.39339, 5)
    expect(first.weights[5]).toEqual(first.weights[2])
    expect(first.mean).toBeCloseTo(5)
    expect(first.ess).toBeCloseTo(3.116742, 6)
    expect(first.counts).toEqual([0, 0, 4, 0, 0, 4, 0, 0])
    expect(first.distinct).toBe(2)
    expect(first.draws.map((d) => d.index)).toEqual([2, 2, 2, 2, 5, 5, 5, 5])
    const both = corridorUpdate({ ...corridorDefault, wall: true })
    expect(both.weights[2]).toBeCloseTo(0.96466, 5)
    expect(both.mean).toBeCloseTo(3, 6)
    expect(both.ess).toBeCloseTo(1.073884, 6)
    expect(both.distinct).toBe(1)
  })

  it("changes copies but not the measured distribution when only the offset moves", () => {
    const changed = corridorUpdate({ ...corridorDefault, r: 0.1 })
    expect(changed.counts).toEqual([0, 1, 3, 0, 1, 3, 0, 0])
    expect(changed.weights).toEqual(corridorUpdate(corridorDefault).weights)
    expect(changed.draws[0]?.threshold).toBe(0.0125)
    const wide = corridorUpdate({ ...corridorDefault, sigma: 1 })
    expect(wide.ess).toBeCloseTo(6.288178, 6)
    expect(wide.distinct).toBe(6)
  })

  it("relates the wheel motion, predicted ranges and first selection", () => {
    const u = (0.1 * (10 + 10)) / 2
    expect(u).toBe(corridorDefault.u)
    const first = corridorUpdate(corridorDefault)
    expect(first.draws[0]?.threshold).toBe(0.0625)
    expect(first.edges[1]).toBeCloseTo(0.00013, 5)
    expect(first.edges[2]).toBeCloseTo(0.05337, 5)
    expect(first.edges[3]).toBeCloseTo(0.44676, 5)
    const moved = corridorUpdate({ ...corridorDefault, u: 2 * u })
    expect([moved.range[2], moved.range[5]]).toEqual([1, 3])
  })

  it("keeps the final representable offset inside every stratum", () => {
    const last = 1 - Number.EPSILON / 2
    expect(systematicResample([1, 0], last).counts).toEqual([2, 0])
    expect(systematicResample([1, 1, 1, 1], last).counts).toEqual([1, 1, 1, 1])
  })

  it("respects half-open boundaries, including zero weights", () => {
    expect(systematicResample([1, 1, 1, 1], 0).counts).toEqual([1, 1, 1, 1])
    expect(systematicResample([0, 1, 0, 1], 0).counts).toEqual([0, 2, 0, 2])
    expect(() => systematicResample([0, 0], 0.5)).toThrow(RangeError)
    expect(() => systematicResample([-1, 2], 0.5)).toThrow(RangeError)
    expect(() => systematicResample([1], 1)).toThrow(RangeError)
    expect(() => corridorUpdate({ ...corridorDefault, sigma: 0 })).toThrow(
      RangeError
    )
  })

  it("keeps normalized weights, valid ESS and exactly eight copies for every control setting", () => {
    for (const wall of [true, false])
      for (let u = 0; u <= 2; u += 0.5)
        for (let z = 0; z <= 5; z += 0.25)
          for (let sigma = 0.25; sigma <= 1.5; sigma += 0.25) {
            const result = corridorUpdate({ u, z, sigma, wall, r: 0.5 })
            expect(result.weights.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12)
            expect(result.ess).toBeGreaterThanOrEqual(1 - 1e-12)
            expect(result.ess).toBeLessThanOrEqual(8 + 1e-12)
            for (let k = 1; k <= 19; k++) {
              const { counts, edges, draws } = systematicResample(
                result.weights,
                k / 20
              )
              if (
                counts.reduce((a, b) => a + b, 0) !== 8 ||
                draws.some(
                  ({ threshold, index }) =>
                    threshold < edges[index]! || threshold >= edges[index + 1]!
                )
              )
                throw new Error(JSON.stringify({ wall, u, z, sigma, k }))
            }
          }
  })
})
