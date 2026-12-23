/** The limits of the tank in the MPPI lesson against Octave and the numbers of the lesson. */
import { describe, expect, it } from "vitest"

import reference from "../fixtures/cart-pole-mppi.json"
import {
  END,
  LIMIT,
  LIMIT_KINDS,
  MINUTES,
  NOW,
  judgePlan,
  temperature,
} from "../src/output-limits"

describe("limits on a predicted temperature", () => {
  it.each(reference.limits)(
    "matches Octave for a plan that reaches $peak degrees",
    ({ peak, values, soft, setpoint }) => {
      values.forEach((value, i) => {
        expect(temperature(i + 1, peak)).toBeCloseTo(value, 10)
      })
      expect(judgePlan("soft", peak).penalty).toBeCloseTo(soft, 9)
      expect(judgePlan("setpoint", peak).penalty).toBeCloseTo(setpoint, 9)
      expect(judgePlan("hard", peak)).toEqual({
        allowed: peak <= LIMIT,
        penalty: 0,
      })
    }
  )

  it("starts at the temperature of now, peaks once and ends below the limit", () => {
    for (const peak of [78, 80, 84]) {
      expect(temperature(0, peak)).toBe(NOW)
      expect(temperature(4, peak)).toBe(peak)
      expect(temperature(MINUTES, peak)).toBeCloseTo(END, 12)
    }
  })

  it("gives the verdicts that the lesson quotes", () => {
    const verdicts = (peak: number) =>
      LIMIT_KINDS.map((kind) => {
        const { allowed, penalty } = judgePlan(kind, peak)
        return allowed ? penalty.toFixed(1) : "refused"
      })
    expect(verdicts(82)).toEqual(["refused", "8.7", "44.0"])
    expect(verdicts(80)).toEqual(["0.0", "0.0", "47.0"])
    expect(verdicts(78)).toEqual(["0.0", "0.0", "80.0"])
  })
})
