import { describe, expect, it } from "vitest"
import {
  exampleLogits,
  planarNorms,
  sigmoid,
  softmax,
  temperatureRow,
  temperatures,
} from "../src/norm-probability"

describe("three distances to the origin", () => {
  it("places (3, -4) outside, on and inside the radius-five balls", () => {
    expect(planarNorms(3, -4)).toEqual([7, 5, 4])
    expect(planarNorms(5, 0)).toEqual([5, 5, 5])
    expect(planarNorms(0, 0)).toEqual([0, 0, 0])
  })

  it("matches all three ball inequalities across the grid, including their boundaries", () => {
    for (let x = -5; x <= 5; x++) {
      for (let y = -5; y <= 5; y++) {
        const [one, two, max] = planarNorms(x, y)
        expect(max).toBeLessThanOrEqual(two)
        expect(two).toBeLessThanOrEqual(one)
        for (let r = 1; r <= 5; r++) {
          expect(one <= r).toBe(Math.abs(x + y) <= r && Math.abs(x - y) <= r)
          expect(two <= r).toBe(x * x + y * y <= r * r)
          expect(max <= r).toBe(Math.abs(x) <= r && Math.abs(y) <= r)
        }
      }
    }
  })
})

describe("three scores and two different probability questions", () => {
  it.each([
    [0.5, 0.8638, 0.1169, 0.0193, 0.8808],
    [1, 0.659, 0.2424, 0.0986, 0.7311],
    [2, 0.5017, 0.3043, 0.194, 0.6225],
    [10, 0.3661, 0.3312, 0.3027, 0.525],
  ] as const)(
    "matches the three-class and two-class examples at T=%f",
    (t, ...expected) => {
      expect(temperatureRow(t).map((v) => Number(v.toFixed(4)))).toEqual([
        t,
        ...expected,
      ])
    }
  )

  it("keeps the same softmax across every shift and temperature in the grid", () => {
    expect(temperatures).toHaveLength(96)
    let previous = 1
    for (const [index, t] of temperatures.entries()) {
      expect(t).toBe((index + 5) / 10)
      const [temperature, a, b, c, pair] = temperatureRow(t)
      expect(temperature).toBe(t)
      expect(a).toBeLessThan(previous)
      previous = a!
      expect(a! + b! + c!).toBeCloseTo(1, 13)
      expect(Math.log(a! / b!)).toBeCloseTo(1 / t, 13)
      expect(Math.log(b! / c!)).toBeCloseTo(0.9 / t, 13)
      expect(pair).toBeCloseTo(sigmoid(1 / t), 13)
      for (const shift of [-1000, -2, 0, 1000]) {
        const scores = exampleLogits.map((z) => z + shift)
        const shifted = softmax(scores, t)
        for (const [i, p] of [a!, b!, c!].entries())
          expect(shifted[i]).toBeCloseTo(p, 12)
      }
    }
  })

  it("changes independent probabilities without forcing their sum to one", () => {
    for (const [shift, expected] of [
      [0, [0.8808, 0.7311, 0.525, 2.1368]],
      [-2, [0.5, 0.2689, 0.1301, 0.899]],
    ] as const) {
      const values = exampleLogits.map((z) => sigmoid(z + shift))
      expect(
        [...values, values.reduce((a, b) => a + b)].map((n) =>
          Number(n.toFixed(4))
        )
      ).toEqual(expected)
    }
    expect(sigmoid(-1000)).toBe(0)
    expect(sigmoid(1000)).toBe(1)
    expect(sigmoid(-720)).toBeGreaterThan(0)
  })

  it("rejects undefined temperature scales and missing or nonfinite scores", () => {
    for (const invalid of [0, -1, Infinity, NaN])
      expect(() => softmax(exampleLogits, invalid)).toThrow(RangeError)
    for (const invalid of [[], [1, NaN], [Infinity, 1]])
      expect(() => softmax(invalid)).toThrow(RangeError)
  })
})
