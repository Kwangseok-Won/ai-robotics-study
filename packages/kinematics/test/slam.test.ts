import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { type SlamInput, slamDefault, slamUpdate } from "../src/index"

type Reference = SlamInput &
  Pick<ReturnType<typeof slamUpdate>, "S" | "gain" | "mean" | "covariance">
const cases: Reference[] = JSON.parse(
  readFileSync(new URL("../fixtures/slam.json", import.meta.url), "utf8")
)

describe("joint localization and mapping on a line", () => {
  it.each(cases)(
    "matches Octave for z=$z, qStd=$qStd, rStd=$rStd, ignoreCorrelation=$ignoreCorrelation",
    (ref) => {
      const result = slamUpdate(ref)
      expect(result.S).toBeCloseTo(ref.S, 12)
      for (const i of [0, 1, 2]) {
        expect(result.mean[i]).toBeCloseTo(ref.mean[i]!, 12)
        expect(result.gain[i]).toBeCloseTo(ref.gain[i]!, 12)
        for (const j of [0, 1, 2])
          expect(result.covariance[i]![j]).toBeCloseTo(
            ref.covariance[i]![j]!,
            12
          )
      }
    }
  )

  it("updates the unseen landmark through the shared outbound error", () => {
    const s = slamUpdate(slamDefault)
    expect([s.start, s.outbound, s.a, s.b]).toEqual([2, 5, 6, 8])
    const forward = 0.1 * 30
    const back = -forward
    expect(forward + Math.abs(back)).toBe(6)
    expect(s.start + forward + back).toBe(2)
    expect(s.outbound + 0.5 + 3).toBe(8.5)
    expect(s.outbound + 0.5 + back).toBe(2.5)
    expect(s.prior).toEqual([2, 6, 8])
    expect(s.priorCovariance).toEqual([
      [0.5, 0, 0.25],
      [0, 0.25, 0],
      [0.25, 0, 0.5],
    ])
    expect(s.predicted).toBe(4)
    expect(s.innovation).toBe(-1)
    expect(s.S).toBe(1)
    expect(s.gain).toEqual([-0.5, 0.25, -0.25])
    expect(s.mean).toEqual([2.5, 5.75, 8.25])
    expect(s.mean[1]! - s.mean[0]!).toBe(3.25)
    expect(s.variance).toEqual([0.25, 0.1875, 0.4375])
    expect(Math.sqrt(s.variance[2]!)).toBeCloseTo(0.6614, 4)
    expect(s.covariance[1]![2]).toBe(0.0625)
    const wrong = slamUpdate({ ...slamDefault, ignoreCorrelation: true })
    expect(wrong.mean).toEqual([2.5, 5.75, 8])
    expect(wrong.variance).toEqual([0.25, 0.1875, 0.5])
  })

  it("learns from an exact match and ignores a revisit for B if motion is exact", () => {
    const match = slamUpdate({ ...slamDefault, z: 4 })
    expect(match.mean).toEqual(match.prior)
    expect(match.variance[2]).toBe(0.4375)
    const precise = slamUpdate({ ...slamDefault, qStd: 0 })
    expect(precise.mean).toEqual([2, 5.5, 8])
    expect(precise.variance).toEqual([0, 0.125, 0.25])
    const reversed = slamUpdate({ ...slamDefault, z: 5 })
    expect(reversed.mean).toEqual([1.5, 6.25, 7.75])
    const noisy = slamUpdate({ ...slamDefault, rStd: 1 })
    expect(noisy.S).toBe(1.75)
    expect(noisy.mean.map((v) => v.toFixed(2))).toEqual([
      "2.29",
      "5.86",
      "8.14",
    ])
  })

  it("keeps each interval on screen and each covariance symmetric for every control setting", () => {
    for (const ignoreCorrelation of [true, false])
      for (let z = 2.5; z <= 5.5; z += 0.25)
        for (let qStd = 0; qStd <= 1; qStd += 0.25)
          for (let rStd = 0.25; rStd <= 1.5; rStd += 0.25) {
            const s = slamUpdate({ z, qStd, rStd, ignoreCorrelation })
            for (const [i, mean] of s.mean.entries()) {
              const sd = Math.sqrt(s.variance[i]!)
              if (!(
                mean - sd >= 0 &&
                mean + sd <= 10 &&
                s.variance[i]! <= s.priorCovariance[i]![i]!
              ))
                throw new Error(JSON.stringify({ i, mean, sd, z, qStd, rStd }))
              for (const j of [0, 1, 2])
                if (
                  Math.abs(s.covariance[i]![j]! - s.covariance[j]![i]!) > 1e-12
                )
                  throw new Error("Asymmetric covariance")
            }
          }
  })

  it("rejects invalid noise or measurements", () => {
    for (const invalid of [{ qStd: -1 }, { rStd: 0 }, { z: NaN }])
      expect(() => slamUpdate({ ...slamDefault, ...invalid })).toThrow(
        RangeError
      )
  })
})
