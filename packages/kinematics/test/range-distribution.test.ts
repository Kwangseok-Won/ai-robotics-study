import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import { kalmanDefault, kalmanUpdate, markerRange } from "../src/kalman-filter"
import {
  LEAST_RANGE,
  curveDensity,
  curveMoments,
  markerSlope,
  markerTangent,
  normalBelow,
  tangentMoments,
} from "../src/range-distribution"

type Pair = [mean: number, variance: number]

const { limits, cases } = JSON.parse(
  readFileSync(
    new URL("../fixtures/range-distribution.json", import.meta.url),
    "utf8"
  )
) as {
  limits: number[]
  cases: {
    mean: number
    sd: number
    slope: number
    curve: Pair
    tangent: Pair
    /** Probability that the tangent's normal distribution gives to y < 1. */
    short: number
    /** Probability of the curve's distribution between two of the limits. */
    parts: number[]
  }[]
}

/**
 * Area under the curve's density between two ranges by Simpson's rule in t, where
 * y = 1 + t^2: the density grows like 1 / t next to 1 m, and dy = 2 t dt cancels that.
 */
function area(from: number, to: number, mean: number, sd: number): number {
  const a = Math.sqrt(from - 1)
  const b = Math.sqrt(to - 1)
  const n = 2000
  let sum = 0
  for (let i = 0; i <= n; i++) {
    const t = a + ((b - a) * i) / n
    // The limit of density * 2 t for t -> 0, where the offset is sqrt(2) t.
    const u = Math.max(t, 1e-7)
    const offset = u * Math.sqrt(2 + u * u)
    const weight = i === 0 || i === n ? 1 : i % 2 ? 4 : 2
    sum += weight * curveDensity(offset, mean, sd) * 2 * u
  }
  return (sum * (b - a)) / (3 * n)
}

describe("range to the elevated marker for a normally distributed position", () => {
  it("covers every setting of the sliders", () => {
    expect(cases).toHaveLength(9 * 15)
  })

  it("matches the moments that GNU Octave integrates", () => {
    for (const c of cases) {
      const curve = curveMoments(c.mean, c.sd)
      expect(curve.mean).toBeCloseTo(c.curve[0], 11)
      expect(curve.variance).toBeCloseTo(c.curve[1], 11)
      const tangent = tangentMoments(c.mean, c.sd)
      expect(markerSlope(c.mean)).toBeCloseTo(c.slope, 14)
      expect(tangent.mean).toBeCloseTo(c.tangent[0], 14)
      expect(tangent.variance).toBeCloseTo(c.tangent[1], 14)
      expect(normalBelow(LEAST_RANGE, tangent)).toBeCloseTo(c.short, 13)
    }
  })

  it("has the closed-form second moment (mu - 5)^2 + sd^2 + 1", () => {
    for (const c of cases) {
      const { mean, variance } = curveMoments(c.mean, c.sd)
      expect(mean ** 2 + variance).toBeCloseTo(
        (c.mean - 5) ** 2 + c.sd ** 2 + 1,
        11
      )
    }
  })

  it("puts the right probability under each part of the density", () => {
    for (const c of cases)
      c.parts.forEach((part, i) =>
        expect(area(limits[i]!, limits[i + 1]!, c.mean, c.sd)).toBeCloseTo(
          part,
          9
        )
      )
  })

  it("gives the prediction of the lesson's EKF at the start", () => {
    const { mu, P, R, H, ekf } = kalmanUpdate(kalmanDefault)
    expect([mu, P]).toEqual([4, 1])
    const tangent = tangentMoments(mu, Math.sqrt(P))
    expect(markerSlope(mu)).toBeCloseTo(H, 15)
    expect(tangent.mean).toBe(ekf.predicted)
    expect(tangent.variance + R).toBeCloseTo(ekf.S, 15)
  })

  it("gives the numbers that the lesson quotes", () => {
    const quoted = (mean: number, sd: number) => {
      const curve = curveMoments(mean, sd)
      const tangent = tangentMoments(mean, sd)
      return {
        means: [curve.mean.toFixed(3), tangent.mean.toFixed(3)],
        gap: (curve.mean - tangent.mean).toFixed(2),
        variances: [curve.variance.toFixed(3), tangent.variance.toFixed(3)],
        short: (100 * normalBelow(LEAST_RANGE, tangent)).toFixed(1),
      }
    }
    expect(quoted(4, 1)).toEqual({
      means: ["1.624", "1.414"],
      gap: "0.21",
      variances: ["0.364", "0.500"],
      short: "27.9",
    })
    expect(quoted(4, 0.3).gap).toBe("0.02")
    expect(quoted(4, 1.5).gap).toBe("0.45")
    expect(tangentMoments(5, 1).variance).toBe(0)
    expect(quoted(5, 1).variances[0]).toBe("0.165")
    // The error of the mean grows with the spread at every position.
    for (let mean = 3; mean <= 7; mean += 0.5) {
      let last = 0
      for (let i = 1; i <= 15; i++) {
        const gap =
          curveMoments(mean, i / 10).mean - tangentMoments(mean, i / 10).mean
        expect(gap).toBeGreaterThan(last)
        last = gap
      }
    }
  })

  it("draws a tangent that touches the curve and never rises above it", () => {
    for (let mean = 3; mean <= 7; mean += 0.5) {
      expect(markerTangent(mean, mean)).toBe(markerRange(mean))
      for (let x = 0; x <= 10; x += 0.25)
        expect(markerTangent(x, mean)).toBeLessThanOrEqual(
          markerRange(x) + 1e-15
        )
    }
  })

  it("splits a normal distribution at its limit", () => {
    const standard = { mean: 0, variance: 1 }
    expect(normalBelow(0, standard)).toBe(0.5)
    expect(normalBelow(1.959963984540054, standard)).toBeCloseTo(0.975, 15)
    expect(normalBelow(-3, standard)).toBeCloseTo(0.0013498980316300957, 15)
    expect(normalBelow(-9, standard)).toBe(0)
    expect(normalBelow(9, standard)).toBe(1)
    expect(normalBelow(1, { mean: 1, variance: 0 })).toBe(0)
    expect(normalBelow(1, { mean: 0.5, variance: 0 })).toBe(1)
  })
})
