import { describe, expect, it } from "vitest"
import { profiles, timings } from "../src/osqp-benchmarks-data"

describe("OSQP paper, arXiv:1711.08013v4", () => {
  it("preserves the control medians discussed in the lesson, in milliseconds", () => {
    expect(timings[0].low[0]).toEqual([3, 3.13, 100, 7.37, 100])
    expect(timings[0].low[1][1]).toBe(35.8)
    expect(timings[0].high[0]).toEqual([3, 5.42, 100, 8.78, 100])
  })

  it("reads the high-accuracy curves at the first threshold of figures 3 and 5", () => {
    expect(profiles[0].high[0]).toEqual([1, 37.4, 36.3, 9.9, 2.4, 3.4])
    expect(profiles[2].high[0]).toEqual([1, 31.9, 58, 7.2])
  })

  for (const accuracy of ["low", "high"] as const) {
    it(
      "accounts for all plotted markers at " +
        accuracy +
        " accuracy, including empty bins",
      () => {
        expect(timings).toHaveLength(7)
        let circles = 0
        let squares = 0
        for (const group of timings) {
          expect(group.low.map(([k]) => k)).toEqual(group.high.map(([k]) => k))
          for (const [, osqp, osqpCount, gurobi, gurobiCount] of group[
            accuracy
          ]) {
            expect(osqp).toBeGreaterThan(0)
            expect(gurobi === null).toBe(gurobiCount === 0)
            if (gurobi !== null) expect(gurobi).toBeGreaterThan(0)
            circles += osqpCount
            squares += gurobiCount
          }
        }
        // Exclude the legend and do not extrapolate to unplotted instances.
        expect([circles, squares]).toEqual([1351, 1331])
      }
    )

    it(
      "keeps each " + accuracy + " profile cumulative within 0 to 100 percent",
      () => {
        expect(profiles).toHaveLength(3)
        profiles.forEach((group, index) => {
          const rows = group[accuracy]
          expect(rows.map(([factor]) => factor)).toEqual([
            1, 2, 5, 10, 100, 1000, 10000,
          ])
          rows.forEach((row, i) => {
            expect(row).toHaveLength(index === 0 ? 6 : 4)
            for (let j = 1; j < row.length; j++) {
              const previous = i === 0 ? 0 : rows[i - 1]![j]!
              expect(row[j]).toBeGreaterThanOrEqual(previous)
              expect(row[j]).toBeLessThanOrEqual(100)
            }
          })
        })
      }
    )
  }
})
