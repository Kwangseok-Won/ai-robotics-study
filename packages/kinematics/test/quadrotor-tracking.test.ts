/** The drone numbers of the MPPI lesson against Octave and the tables of arXiv:2109.01365v6. */
import { describe, expect, it } from "vitest"

import reference from "../fixtures/cart-pole-mppi.json"
import {
  CONDITIONS,
  FASTEST,
  FLIGHTS,
  LOOPS,
  LOOP_RADIUS,
  STRONGEST,
  circleFlight,
  withoutCrashes,
} from "../src/quadrotor-tracking"

const DEG = Math.PI / 180

describe("a drone on a level circle", () => {
  it.each(reference.flights)(
    "leans as in Octave at $speed m/s",
    ({ speed, thrust, lean, feasible }) => {
      const flight = circleFlight(speed)
      expect(flight.thrust).toBeCloseTo(thrust, 10)
      expect(flight.lean).toBeCloseTo(lean, 7)
      expect(flight.feasible).toBe(feasible)
    }
  )

  it("flies the loops of the paper on circles of 5 m", () => {
    for (const { speed, acceleration } of Object.values(LOOPS))
      expect(Math.abs(speed ** 2 / acceleration - LOOP_RADIUS)).toBeLessThan(
        0.03
      )
  })

  it("gives the numbers quoted in the lesson", () => {
    expect(STRONGEST).toBe(34)
    expect(FASTEST).toBeCloseTo(reference.fastest, 9)
    expect(FASTEST.toFixed(1)).toBe("14.9")
    const readings = [LOOPS.A, LOOPS.B, LOOPS.C].map(({ speed }) => {
      const { lean, thrust, feasible } = circleFlight(speed)
      return [(lean / DEG).toFixed(1), thrust.toFixed(1), feasible]
    })
    expect(readings).toEqual([
      ["64.8", "17.3", true],
      ["74.7", "27.9", true],
      ["78.7", "37.7", false],
    ])
  })
})

describe("the averages of Table V", () => {
  it("only fits its crash rates with 75 flights", () => {
    const rates = Object.values(CONDITIONS).flatMap(({ nmpc, dfbc }) => [
      nmpc[1],
      dfbc[1],
    ])
    const fits = (flights: number) =>
      rates.every((rate) =>
        [Math.floor, Math.ceil].some(
          (round) =>
            Math.abs((100 * round((rate / 100) * flights)) / flights - rate) <
            0.05 + 1e-9
        )
      )
    expect([74, 75, 76, 77].filter(fits)).toEqual([FLIGHTS])
  })

  it.each([
    ["ideal", 0, "0.08", 0, "0.09"],
    ["mass", 7, "0.31", 0, "0.69"],
    ["force", 20, "0.73", 5, "1.14"],
    ["moment", 3, "0.10", 10, "0.11"],
    ["late10", 0, "0.09", 0, "0.10"],
    ["late30", 2, "0.15", 2, "0.14"],
    ["late50", 51, "0.25", 5, "0.39"],
  ] as const)(
    "splits the crashes from %s",
    (name, crashedNmpc, meanNmpc, crashedDfbc, meanDfbc) => {
      const { nmpc, dfbc } = CONDITIONS[name]
      for (const [[mean, rate], crashed, rest] of [
        [nmpc, crashedNmpc, meanNmpc],
        [dfbc, crashedDfbc, meanDfbc],
      ] as const) {
        const split = withoutCrashes([mean, rate])
        expect(split.crashed).toBe(crashed)
        expect(split.mean.toFixed(2)).toBe(rest)
        // Put the crashes back, 5 m each.
        expect(
          (split.mean * (FLIGHTS - crashed) + 5 * crashed) / FLIGHTS
        ).toBeCloseTo(mean, 12)
      }
    }
  )
})
