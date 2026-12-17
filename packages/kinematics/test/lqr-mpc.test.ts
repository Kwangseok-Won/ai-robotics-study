import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import {
  jointControlFrame,
  jointLqr,
  jointMpc,
  type JointControlMode,
} from "../src/index"

type Fixture = ReturnType<typeof jointMpc> & {
  mode: JointControlMode
  step: number
  x: number
}

const cases: Fixture[] = JSON.parse(
  readFileSync(new URL("../fixtures/lqr-mpc.json", import.meta.url), "utf8")
)

describe("one joint with a two-interval horizon", () => {
  it.each(cases)(
    "matches Octave qp and EulerStep for $mode, k=$step, x=$x",
    (row) => {
      const plan = jointMpc(row.x, row.mode, row.step)
      for (const key of ["first", "second", "next", "end", "cost"] as const) {
        expect(plan[key]).toBeCloseTo(row[key], 11)
        if (row.mode === "matched")
          expect(jointLqr(row.x)[key]).toBeCloseTo(row[key], 11)
      }
    }
  )

  it("reproduces the worked example and preserves the cost of the infinite tail", () => {
    const lqr = jointLqr(4)
    expect(lqr).toEqual({ first: -2, second: -1, next: 2, end: 1, cost: 32 })
    expect(jointMpc(4, "matched", 0)).toEqual(lqr)
    const short = jointMpc(4, "short", 0)
    expect(short.first).toBeCloseTo(-4 / 3, 12)
    expect(short.next).toBeCloseTo(8 / 3, 12)
    expect(short.second).toBeCloseTo(0, 12)
    const pause = jointMpc(4, "pause", 0)
    expect(pause.first).toBeCloseTo(-2.4, 12)
    expect(pause.next).toBeCloseTo(1.6, 12)
    expect(pause.end).toBeCloseTo(1.6, 12)
    expect(pause.cost).toBeCloseTo(35.2, 12)
  })

  it("replans after applying only the first move", () => {
    const frame = jointControlFrame(4, "short", 1)
    expect(frame.previousSecond).toBeCloseTo(0, 12)
    expect(frame.x).toBeCloseTo(8 / 3, 12)
    expect(frame.mpc.first).toBeCloseTo(-8 / 9, 12)
    expect(frame.mpc.next).toBeCloseTo(16 / 9, 12)
    expect(frame.lqr.first).toBeCloseTo(-4 / 3, 12)
  })

  it("keeps the stop at absolute step 1 even as the horizon moves", () => {
    const frame = jointControlFrame(4, "pause", 1)
    expect(frame.x).toBeCloseTo(1.6, 12)
    expect(frame.mpc.first).toBe(0)
    expect(frame.mpc.second).toBeCloseTo(-0.8, 12)
    expect(frame.lqr.first).toBeCloseTo(-0.8, 12)
    const after = jointControlFrame(4, "pause", 2)
    expect(after.x).toBeCloseTo(1.6, 12)
    expect(after.mpc).toEqual(after.lqr)
    expect(after.mpc.next).toBeCloseTo(0.8, 12)
  })

  it("checks every selectable initial angle and time against the closed-loop formulas", () => {
    for (let x = -6; x <= 6; x++)
      for (let k = 0; k <= 4; k++) {
        const matched = jointControlFrame(x, "matched", k)
        expect(matched.x).toBeCloseTo(x / 2 ** k, 12)
        expect(matched.mpc.cost).toBeCloseTo(2 * matched.x ** 2, 12)
        const short = jointControlFrame(x, "short", k)
        expect(short.x).toBeCloseTo(x * (2 / 3) ** k, 12)
        expect(short.mpc.first).toBeCloseTo(-short.x / 3, 12)
        const pause = jointControlFrame(x, "pause", k)
        expect(pause.x).toBeCloseTo(
          k === 0 ? x : (0.4 * x) / 2 ** Math.max(0, k - 2),
          12
        )
        expect(pause.mpc.first).toBeCloseTo(
          k === 0 ? -0.6 * x : k === 1 ? 0 : -pause.x / 2,
          12
        )
      }
  })
})
