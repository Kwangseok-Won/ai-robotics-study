import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import {
  jointLqrHorizon,
  jointInputWeights,
  jointMpc,
  maxJointHorizon,
} from "../src/index"

type Reference = {
  r: (typeof jointInputWeights)[number]
  horizon: number
  matched: boolean
  cost: number
  gains: number[]
  inputs: number[]
  states: number[]
}

const references: Reference[] = JSON.parse(
  readFileSync(new URL("../fixtures/lqr-horizon.json", import.meta.url), "utf8")
)

describe("finite LQR from a four-degree error", () => {
  it.each(references)(
    "matches Octave qp at R=$r, N=$horizon, matched=$matched",
    (row) => {
      const plan = jointLqrHorizon(row.r, row.horizon, row.matched)
      expect(plan.states).toHaveLength(row.horizon + 1)
      expect(plan.inputs).toHaveLength(row.horizon)
      expect(plan.gains).toHaveLength(row.horizon)
      expect(plan.values).toHaveLength(row.horizon + 1)
      let tailCost = plan.terminal * row.states[row.horizon]! ** 2
      for (let k = row.horizon; k >= 0; k--) {
        if (k < row.horizon) {
          expect(plan.gains[k]).toBeCloseTo(row.gains[k]!, 11)
          expect(plan.inputs[k]).toBeCloseTo(row.inputs[k]!, 11)
          tailCost += row.states[k]! ** 2 + row.r * row.inputs[k]! ** 2
        }
        expect(plan.states[k]).toBeCloseTo(row.states[k]!, 11)
        expect(plan.values[k]! * row.states[k]! ** 2).toBeCloseTo(tailCost, 10)
      }
      expect(tailCost).toBeCloseTo(row.cost, 10)
    }
  )

  it("preserves the two-step plans of the receding-horizon example", () => {
    for (const matched of [false, true]) {
      const plan = jointLqrHorizon(2, 2, matched)
      const mpc = jointMpc(4, matched ? "matched" : "short", 0)
      expect(plan.inputs[0]).toBeCloseTo(mpc.first, 12)
      expect(plan.inputs[1]).toBeCloseTo(mpc.second, 12)
      expect(plan.states[2]).toBeCloseTo(mpc.end, 12)
    }
    const short = jointLqrHorizon(2, 2, false)
    expect(short.values.slice(1)).toEqual([1, 0])
    expect(short.values[0]).toBeCloseTo(5 / 3, 12)
    expect(short.gains).toEqual([1 / 3, 0])
    expect(jointLqrHorizon(2, 3, false).gains[0]).toBeCloseTo(5 / 11, 12)
    expect(jointLqrHorizon(2, 6, false).inputs[0]!.toFixed(6)).toBe("-1.997072")
  })

  it("keeps track of the second move even when first moves agree", () => {
    const short = jointLqrHorizon(2, 2, false)
    const weighted = jointLqrHorizon(6, 2, true)
    expect(weighted.inputs[0]).toBe(short.inputs[0])
    expect(weighted.states[1]).toBeCloseTo(8 / 3, 12)
    expect(weighted.inputs[1]).toBeCloseTo(-8 / 9, 12)
    expect(short.inputs[1]).toBe(0)
    const matched = jointLqrHorizon(2, 2, true)
    expect((matched.values[0]! * matched.states[0]! ** 2) / 2).toBe(16)
  })

  it("distinguishes continuous initial velocity from a one-second move", () => {
    const s = Math.sqrt(2)
    expect(1 - s ** 2 / 2).toBeCloseTo(0, 12)
    expect(((-4 * s) / 2).toFixed(3)).toBe("-2.828")
    expect(jointLqrHorizon(2, 1, true).inputs[0]).toBe(-2)
  })

  it("covers every setting and uses the stabilizing Riccati root", () => {
    for (const r of jointInputWeights) {
      let lastGain = -1
      for (let n = 1; n <= maxJointHorizon; n++) {
        expect(
          references
            .filter((row) => row.r === r && row.horizon === n)
            .map((row) => row.matched)
            .sort()
        ).toEqual([false, true])
        const finite = jointLqrHorizon(r, n, false)
        const matched = jointLqrHorizon(r, n, true)
        const p = r === 2 ? 2 : r === 6 ? 3 : 4
        expect(matched.terminal).toBe(p)
        expect(matched.infiniteGain).toBe(1 / p)
        expect(matched.gains).toEqual(Array(n).fill(1 / p))
        expect(matched.inputs[0]).toBeCloseTo(-4 / p, 12)
        expect(finite.gains[n - 1]).toBe(0)
        expect(finite.gains[0]).toBeGreaterThan(lastGain)
        expect(finite.gains[0]).toBeLessThan(matched.infiniteGain)
        lastGain = finite.gains[0]!
      }
    }
  })

  it.each([0, 1.5, 7, Infinity, NaN])("rejects an invalid horizon %s", (n) => {
    expect(() => jointLqrHorizon(2, n, false)).toThrow(RangeError)
  })
})
