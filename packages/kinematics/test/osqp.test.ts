import { expect, it } from "vitest"
import { limitedPlan } from "../src/lqr-mpc"
import reference from "../fixtures/osqp.json"
import { jointIterations, jointCost, jointSolution } from "../src/osqp"

it("reproduces the full Octave KKT solve with the reduced 2x2 system", () => {
  const trace = jointIterations(1.5, false)
  for (const expected of reference.trace) {
    const actual = trace[expected.step]!
    for (const key of ["x", "z", "y"] as const) {
      expect(actual[key]).toEqual(
        expected[key].map((value) => expect.closeTo(value, 10))
      )
    }
    expect(actual.primal).toBeCloseTo(expected.primal, 10)
    expect(actual.dual).toBeCloseTo(expected.dual, 10)
  }
})

it.each(reference.cases)(
  "compares limit=$limit and hard=$hard against Octave",
  ({ limit, hard, feasible, x, cost }) => {
    const answer = jointSolution(limit, hard)
    const trace = jointIterations(limit, hard)
    const last = trace.at(-1)!
    for (const row of trace.slice(1)) {
      const [a, b] = row.x
      expect([a, b].every((v) => v >= -3 && v <= 0)).toBe(true)
      expect(row.z.slice(0, 2).every((v) => Math.abs(v) <= limit)).toBe(true)
      if (hard) expect(row.z[2]).toBe(-4)
      expect(jointCost(a, b)).toBeCloseTo(
        5 * a * a + 4 * a * b + 4 * b * b + 24 * a + 16 * b + 64,
        10
      )
    }
    if (!feasible) {
      expect(answer).toBeNull()
      expect(last.primal).toBeGreaterThanOrEqual((4 - 2 * limit) / 3 - 1e-10)
      return
    }
    expect(answer).toEqual(x!.map((v) => expect.closeTo(v, 9)))
    expect(jointCost(...answer!)).toBeCloseTo(cost!, 10)
    expect(last.x).toEqual(x!.map((v) => expect.closeTo(v, 3)))
    expect(last.primal).toBeLessThan(0.001)
    expect(last.dual).toBeLessThan(0.001)
  }
)
it("distinguishes clipping a previous plan from reoptimizing", () => {
  expect(jointCost(-1.5, -1)).toBe(33.25)
  expect(jointCost(-1.5, -1.25)).toBe(33)
  expect(jointCost(-2, -1)).toBe(32)
})

it.each([-1, NaN, Infinity])(
  "rejects invalid error magnitudes and limits (%s)",
  (v) => {
    expect(() => limitedPlan(v, 1, true)).toThrow(RangeError)
    expect(() => jointSolution(v, false)).toThrow(RangeError)
    expect(() => jointIterations(v, true)).toThrow(RangeError)
  }
)
