import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { jointLimitTrial, jointMoveLimits, jointMpc } from "../src/index"

type Trial = ReturnType<typeof jointLimitTrial>
type Reference = {
  limit: (typeof jointMoveLimits)[number]
  exact: boolean
  disturbance: 0 | 3
} & Pick<Trial, "initial" | "revised">

const cases: Reference[] = JSON.parse(
  readFileSync(new URL("../fixtures/mpc-limits.json", import.meta.url), "utf8")
)

describe("two moves with actuator limits", () => {
  it.each(cases)(
    "matches Octave qp at U=$limit, exact=$exact, d=$disturbance",
    (ref) => {
      const trial = jointLimitTrial(ref.limit, ref.exact, ref.disturbance)
      for (const key of ["initial", "revised"] as const) {
        const expected = ref[key]
        const actual = trial[key]
        if (!expected || !actual) {
          expect(actual).toEqual(expected)
          continue
        }
        for (const field of [
          "x",
          "first",
          "second",
          "next",
          "end",
          "cost",
        ] as const) {
          expect(actual[field]).toBeCloseTo(expected[field], 10)
        }
        expect(Math.abs(actual.first)).toBeLessThanOrEqual(ref.limit)
        expect(Math.abs(actual.second)).toBeLessThanOrEqual(ref.limit)
        if (ref.exact) expect(actual.end).toBe(0)
      }
      if (ref.initial)
        expect(trial.measured).toBeCloseTo(
          ref.initial.next + ref.disturbance,
          10
        )
      else expect(trial.measured).toBeNull()
    }
  )

  it("covers all settings and never anticipates the disturbance", () => {
    expect(cases).toHaveLength(12)
    for (const limit of jointMoveLimits)
      for (const exact of [true, false]) {
        expect(
          cases
            .filter((c) => c.limit === limit && c.exact === exact)
            .map((c) => c.disturbance)
            .sort()
        ).toEqual([0, 3])
        const nominal = jointLimitTrial(limit, exact, 0)
        const perturbed = jointLimitTrial(limit, exact, 3)
        expect(nominal.initial).toEqual(perturbed.initial)
        if (exact && nominal.initial) {
          // The discarded tail plus zero is feasible without a disturbance.
          expect(nominal.measured! + nominal.initial.second).toBeCloseTo(0, 11)
          expect(nominal.revised!.cost).toBeLessThanOrEqual(
            nominal.measured! ** 2 + 2 * nominal.initial.second ** 2
          )
        }
      }
  })

  it("distinguishes the old second move from the new first move", () => {
    const exact = jointLimitTrial(2, true, 0)
    expect(exact.initial).toMatchObject({
      first: -2,
      second: -2,
      end: 0,
      cost: 36,
    })
    expect(exact.revised).toMatchObject({
      x: 2,
      first: -1.2,
      second: -0.8,
      end: 0,
    })
    expect(exact.revised!.cost).toBeCloseTo(8.8, 11)
    expect(jointLimitTrial(3, true, 0).initial).toMatchObject({
      first: -2.4,
      second: -1.6,
    })
    expect(jointLimitTrial(1, true, 0).initial).toBeNull()
    const lost = jointLimitTrial(2, true, 3)
    expect(lost.measured).toBe(5)
    expect(lost.revised).toBeNull()
  })

  it("reoptimizes the second input after the first saturates", () => {
    const weighted = jointLimitTrial(2, false, 3)
    expect(weighted.initial).toMatchObject({ first: -2, second: -1, end: 1 })
    expect(weighted.revised).toMatchObject({
      x: 5,
      first: -2,
      second: -1.5,
      end: 1.5,
      cost: 51,
    })
    const free = jointMpc(5, "matched", 0)
    expect(free).toMatchObject({ first: -2.5, second: -1.25 })
    const clipped =
      5 ** 2 +
      2 * 2 ** 2 +
      3 ** 2 +
      2 * free.second ** 2 +
      2 * (3 + free.second) ** 2
    expect(clipped).toBe(51.25)
    expect(weighted.revised!.cost).toBeLessThan(clipped)
  })
})
