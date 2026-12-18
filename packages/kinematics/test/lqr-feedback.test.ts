import { describe, expect, it } from "vitest"
import { jointFeedback, jointLimitTrial, jointLqr, jointSplit } from "../src"

describe("two moves to eliminate a two-degree error", () => {
  // Independent KKT solves in content/lessons/code/lqr_feedback.m and .sce.
  it.each([
    { effortOnly: true, a: -1, b: -1, lambda: 2, effort: 2, cost: 9 },
    {
      effortOnly: false,
      a: -1.2,
      b: -0.8,
      lambda: 3.2,
      effort: 2.08,
      cost: 8.8,
    },
  ])("matches the constrained minimum for effortOnly=$effortOnly", (ref) => {
    const result = jointSplit(ref.effortOnly)
    const { a, b, center, radiusA, radiusB } = result
    for (const key of ["a", "b", "effort", "cost"] as const)
      expect(result[key]).toBeCloseTo(ref[key], 12)
    expect(a + b).toBeCloseTo(-2, 12)
    expect((ref.effortOnly ? 2 * a : 6 * a + 4) + ref.lambda).toBeCloseTo(0, 12)
    expect((ref.effortOnly ? 2 * b : 4 * b) + ref.lambda).toBeCloseTo(0, 12)
    // The plotted level set goes through the point and is tangent to a+b=-2.
    expect(((a - center) / radiusA) ** 2 + (b / radiusB) ** 2).toBeCloseTo(
      1,
      12
    )
    expect((a - center) / radiusA ** 2).toBeCloseTo(b / radiusB ** 2, 12)
  })

  it("reproduces the revised exact-stop MPC plan", () => {
    const revised = jointLimitTrial(2, true, 0).revised!
    const { a, b, cost } = jointSplit(false)
    expect([a, b, cost]).toEqual([revised.first, revised.second, revised.cost])
  })
})

describe("additive disturbances and a measured second move", () => {
  it("agrees with the deterministic trajectory when disturbances vanish", () => {
    const { first, planned, cases } = jointFeedback(0, 0)
    const ref = jointLqr(4)
    expect(cases).toHaveLength(1)
    expect([first, planned]).toEqual([ref.first, ref.second])
    expect(cases[0]).toMatchObject({
      x1: ref.next,
      second: ref.second,
      feedbackEnd: ref.end,
      fixedEnd: ref.end,
      feedbackCost: ref.cost,
      fixedCost: ref.cost,
    })
  })

  it("can lose on one realization yet win on average (Octave and Scilab)", () => {
    const trial = jointFeedback(0, 1)
    expect(
      trial.cases.map((c) => [c.w0, c.w1, c.feedbackCost, c.fixedCost])
    ).toEqual([
      [-1, -1, 26, 29],
      [-1, 1, 30, 29],
      [1, -1, 38, 37],
      [1, 1, 50, 53],
    ])
    expect(trial.cases[1]).toMatchObject({
      x1: 1,
      second: -0.5,
      feedbackEnd: 1.5,
      fixedEnd: 1,
    })
    expect([trial.feedbackMean, trial.fixedMean]).toEqual([36, 37])
  })

  for (const d of [-2, 0, 2]) {
    it.each([0, 1, 2])(
      "matches the expected costs at d=" + d + ", sigma=%i",
      (sigma) => {
        const trial = jointFeedback(d, sigma)
        const { first, planned, cases } = trial
        expect(4 * first + 2 * (4 + d)).toBe(0)
        expect(planned).toBe(first / 2)
        expect(cases).toHaveLength(sigma === 0 ? 1 : 4)
        const baseline = 16 + (4 + d) ** 2
        expect(trial.feedbackMean).toBe(baseline + 4 * sigma ** 2)
        expect(trial.fixedMean).toBe(baseline + 5 * sigma ** 2)
        for (const c of cases) {
          expect(c.x1).toBe(4 + first + d + c.w0)
          expect(c.second).toBe(-c.x1 / 2)
          expect(c.feedbackEnd).toBe(c.x1 / 2 + c.w1)
          expect(c.fixedEnd).toBe(c.x1 + planned + c.w1)
        }
      }
    )
  }

  it("rejects parameters outside the lesson", () => {
    expect(() => jointFeedback(1, 1)).toThrow(RangeError)
    expect(() => jointFeedback(0, -1)).toThrow(RangeError)
  })
})
