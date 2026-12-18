import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { kalmanDefault, kalmanUpdate } from "../src/kalman-filter"
import { gate95, innovationDistance } from "../src/mahalanobis"
import { slamDefault, slamUpdate } from "../src/slam"

type Quantiles = [number, number, number]
const reference: {
  cases: {
    scale: number
    rho: number
    y: number
    u: number
    v: number
    squared: number
  }[]
  quantiles: Record<"one" | "two" | "four" | "ten" | "mean200", Quantiles>
  meanNEES: number[]
} = JSON.parse(
  readFileSync(new URL("../fixtures/mahalanobis.json", import.meta.url), "utf8")
)

const rounded = (n: number) => n.toFixed(4)

describe("two-dimensional innovation", () => {
  it.each(reference.cases)(
    "matches Octave whitening and a rotated covariance at y=$y, rho=$rho, scale=$scale",
    ({ scale, rho, y, u, v, squared }) => {
      const result = innovationDistance(0.4, y, rho, scale)
      expect(result.u).toBeCloseTo(u, 12)
      expect(result.v).toBeCloseTo(v, 12)
      expect(result.squared).toBeCloseTo(squared, 12)
      expect(result.distance).toBeCloseTo(Math.sqrt(squared), 12)
      expect(result.inside).toBe(squared <= reference.quantiles.two[1])
    }
  )

  it("matches the inverse covariance quadratic form at every slider setting", () => {
    // Evaluate the independent 2x2 adjugate formula in physical coordinates.
    for (const scale of [0.5, 1, 1.5, 2]) {
      const a = 0.16 * scale ** 2,
        c = 0.04 * scale ** 2
      for (const rho of [-0.8, -0.4, 0, 0.4, 0.8]) {
        const b = 0.08 * rho * scale ** 2
        for (let i = -8; i <= 8; i++) {
          for (let j = -8; j <= 8; j++) {
            const x = i / 10,
              y = j / 10
            const result = innovationDistance(x, y, rho, scale)
            const d2 = (c * x * x - 2 * b * x * y + a * y * y) / (a * c - b * b)
            expect(result.squared).toBeCloseTo(d2, 10)
            expect(result.inside).toBe(d2 <= gate95)
          }
        }
      }
    }
  })

  it("distinguishes equally long displacements along and across correlated noise", () => {
    const a = innovationDistance(0.4, 0.2, 0.8, 1)
    const b = innovationDistance(0.4, -0.2, 0.8, 1)
    expect([a.sx, a.sy]).toEqual([0.4, 0.2])
    expect([a.euclidean, b.euclidean].map(rounded)).toEqual([
      "0.4472",
      "0.4472",
    ])
    expect([a.u, a.v, a.squared, a.distance].map(rounded)).toEqual([
      "1.0000",
      "0.3333",
      "1.1111",
      "1.0541",
    ])
    expect([b.u, b.v, b.squared, b.distance].map(rounded)).toEqual([
      "1.0000",
      "-3.0000",
      "10.0000",
      "3.1623",
    ])
    expect([a.inside, b.inside]).toEqual([true, false])
    expect(
      [a.squared, b.squared, gate95].map((d2) => rounded(Math.exp(-d2 / 2)))
    ).toEqual(["0.5738", "0.0067", "0.0500"])
    expect(innovationDistance(0.4, 0.2, -0.8, 1).squared).toBeCloseTo(
      b.squared,
      12
    )
    expect(innovationDistance(0.4, -0.2, 0, 1).squared).toBe(2)
    expect(innovationDistance(0.4, -0.2, 0.8, 2).squared).toBeCloseTo(2.5, 12)
  })

  it("includes the 95% boundary and rejects non-positive-definite models", () => {
    expect(innovationDistance(0.4 * Math.sqrt(gate95), 0, 0, 1).inside).toBe(
      true
    )
    for (const rho of [-1, 1, 1.1, NaN])
      expect(() => innovationDistance(0, 0, rho, 1)).toThrow(RangeError)
    for (const scale of [-1, 0, Infinity])
      expect(() => innovationDistance(0, 0, 0, scale)).toThrow(RangeError)
    expect(() => innovationDistance(NaN, 0, 0, 1)).toThrow(RangeError)
    expect(() => innovationDistance(0, Infinity, 0, 1)).toThrow(RangeError)
  })
})

it("uses innovation covariance from the linked scalar Kalman and SLAM examples", () => {
  const { kf } = kalmanUpdate(kalmanDefault)
  const slam = slamUpdate(slamDefault)
  expect((kalmanDefault.z - kf.predicted) ** 2 / kf.S).toBeCloseTo(0.8, 12)
  const shifted = kalmanUpdate({ ...kalmanDefault, z: 2 }).kf
  expect(shifted.gain).toBeCloseTo(0.8, 12)
  expect((2 - shifted.predicted) ** 2 / shifted.S).toBeCloseTo(3.2, 12)
  expect(slam.innovation ** 2 / slam.S).toBeCloseTo(1, 12)
})

it("distinguishes the upper 95th percentile from central 95% limits", () => {
  const { one, two, four, ten } = reference.quantiles
  expect(rounded(one[1])).toBe("3.8415")
  expect(gate95).toBeCloseTo(two[1], 12)
  expect(rounded(Math.sqrt(gate95))).toBe("2.4477")
  expect(two.map(rounded)).toEqual(["0.0506", "5.9915", "7.3778"])
  expect(rounded(four[1])).toBe("9.4877")
  expect(ten.map(rounded)).toEqual(["3.2470", "18.3070", "20.4832"])
})

it("checks the pointwise mean NEES limits for 200 independent two-dimensional trials", () => {
  const [lower, , upper] = reference.quantiles.mean200
  expect([lower, upper].map(rounded)).toEqual(["1.7324", "2.2865"])
  const outside = reference.meanNEES.flatMap((x, t) =>
    x < lower || x > upper ? [t] : []
  )
  expect(outside).toEqual([1])
  expect(rounded(reference.meanNEES[1]!)).toBe("2.3097")
})
