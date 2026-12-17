import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import {
  type KalmanInput,
  kalmanDefault,
  kalmanUpdate,
  markerRange,
  normalDensity,
} from "../src/index"

const methods = ["kf", "ekf", "ukf"] as const
const fields = ["predicted", "S", "gain", "mean", "variance"] as const
type Reference = KalmanInput & { mu: number; P: number } & Record<
    (typeof methods)[number],
    Record<(typeof fields)[number], number>
  >
const cases: Reference[] = JSON.parse(
  readFileSync(
    new URL("../fixtures/kalman-filter.json", import.meta.url),
    "utf8"
  )
)

describe("position correction with two alternative range sensors", () => {
  it.each(cases)(
    "matches GNU Octave at u=$u, qStd=$qStd, z=$z, rStd=$rStd",
    (ref) => {
      const result = kalmanUpdate(ref)
      expect(result.mu).toBeCloseTo(ref.mu, 12)
      expect(result.P).toBeCloseTo(ref.P, 12)
      for (const method of methods)
        for (const field of fields)
          expect(result[method][field]).toBeCloseTo(ref[method][field], 12)
    }
  )

  it("reproduces the wall update and the equal-variance case", () => {
    const { mu, P, R, kf } = kalmanUpdate(kalmanDefault)
    expect(mu).toBe(4)
    expect(P).toBe(1)
    expect(R).toBe(0.25)
    expect(kf.gain).toBe(0.8)
    expect(kf.mean).toBe(3.2)
    expect(kf.variance).toBeCloseTo(0.2, 12)
    expect(Math.sqrt(kf.variance)).toBeCloseTo(0.447, 3)
    expect(kf.mean + kalmanDefault.u).toBeCloseTo(4.2, 12)
    expect(kf.variance + kalmanDefault.qStd ** 2).toBeCloseTo(0.56, 12)
    const equal = kalmanUpdate({ ...kalmanDefault, rStd: 1 }).kf
    expect(equal.gain).toBe(0.5)
    expect(equal.mean).toBe(3.5)
    expect(equal.variance).toBe(0.5)
    expect(
      kalmanUpdate({ ...kalmanDefault, rStd: 1, qStd: 1.2 }).kf.mean
    ).toBeLessThan(equal.mean)
    expect(normalDensity(3.2, kf.mean, kf.variance)).toBeCloseTo(0.892062, 6)
    expect(normalDensity(3, kf.mean, kf.variance)).toBeGreaterThan(
      normalDensity(4, kf.mean, kf.variance)
    )
  })

  it("distinguishes the tangent from transformed sigma points", () => {
    const { ekf, ukf, H, points } = kalmanUpdate(kalmanDefault)
    expect(H).toBeCloseTo(-1 / Math.SQRT2, 12)
    expect(ekf.S).toBeCloseTo(0.75, 12)
    expect(ekf.mean).toBeCloseTo(2.50491, 5)
    expect(points.map((p) => p.x)).toEqual([4, 3, 5])
    expect(points[1]!.y).toBeCloseTo(Math.sqrt(5), 12)
    expect(ukf.predicted).toBeCloseTo((1 + Math.sqrt(5)) / 2, 12)
    expect(ukf.C).toBeCloseTo(-0.618034, 6)
    expect(ukf.S).toBeCloseTo(0.71505, 5)
    expect(ukf.mean).toBeCloseTo(2.80554, 5)
    const mirrored = kalmanUpdate({ ...kalmanDefault, u: 3 })
    expect(mirrored.ekf.mean).toBeCloseTo(10 - ekf.mean, 12)
    expect(mirrored.ukf.mean).toBeCloseTo(10 - ukf.mean, 12)
  })

  it("can predict a spread in distance yet have no position correction", () => {
    const { ekf, ukf } = kalmanUpdate({ ...kalmanDefault, u: 2 })
    expect(ekf.S).toBe(0.25)
    expect(ukf.S).toBeCloseTo(0.59315, 5)
    expect(ukf.predicted).toBeCloseTo(Math.SQRT2, 12)
    for (const x of [5 - Math.sqrt(8), 5 + Math.sqrt(8)])
      expect(markerRange(x)).toBeCloseTo(3, 12)
    for (const result of [ekf, ukf]) {
      expect(result.gain).toBe(0)
      expect(result.mean).toBe(5)
      expect(result.variance).toBe(1)
    }
  })

  it("keeps every displayed one-standard-deviation interval in view", () => {
    for (let u = 0; u <= 4; u++)
      for (let j = 0; j <= 6; j++)
        for (let k = 1; k <= 6; k++)
          for (let z = 1; z <= 4; z += 0.25) {
            const result = kalmanUpdate({ u, qStd: j / 5, z, rStd: k / 4 })
            for (const method of methods) {
              const { S, mean, variance } = result[method]
              const spread = Math.sqrt(variance)
              if (!(
                S > 0 &&
                variance > 0 &&
                variance <= result.P &&
                mean - spread >= 0 &&
                mean + spread <= 10
              ))
                throw new Error(
                  JSON.stringify({ u, j, k, z, method, mean, variance })
                )
            }
          }
  })

  it("rejects invalid noise and non-finite measurements", () => {
    for (const invalid of [
      { qStd: -1 },
      { rStd: 0 },
      { z: NaN },
      { u: Infinity },
    ])
      expect(() => kalmanUpdate({ ...kalmanDefault, ...invalid })).toThrow(
        RangeError
      )
  })
})
