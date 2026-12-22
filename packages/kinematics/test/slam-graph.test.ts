import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import { slamDefault, slamUpdate } from "../src/slam"
import {
  NODES,
  adjust,
  corridorGraph,
  predicted,
  residual,
  squareSum,
} from "../src/slam-graph"

const reference = JSON.parse(
  readFileSync(new URL("../fixtures/slam-graph.json", import.meta.url), "utf8")
) as {
  /** x1, x2, A and B; the start x0 is known. */
  before: number[]
  measured: number[]
  cases: {
    rStd: number
    after: number[]
    residuals: number[]
    sumBefore: number
    sumAfter: number
  }[]
}

const fixed = (values: readonly number[], digits = 2) =>
  values.map((v) => v.toFixed(digits))

function solved(rStd?: number) {
  const { before, edges } = corridorGraph(rStd)
  const after = adjust(edges, before)
  return { before, edges, after }
}

describe("graph of the corridor example", () => {
  it("matches the orthogonal least squares of GNU Octave at every noise level", () => {
    expect(reference.cases.map((c) => c.rStd)).toEqual([
      0.25, 0.5, 0.75, 1, 1.25, 1.5,
    ])
    for (const c of reference.cases) {
      const { before, edges, after } = solved(c.rStd)
      expect(before).toEqual([2, ...reference.before])
      expect(edges.map((e) => e.measured)).toEqual(reference.measured)
      expect(after[0]).toBe(2)
      c.after.forEach((x, i) => expect(after[i + 1]).toBeCloseTo(x, 12))
      c.residuals.forEach((r, i) =>
        expect(residual(edges[i]!, after)).toBeCloseTo(r, 12)
      )
      expect(squareSum(edges, before)).toBeCloseTo(c.sumBefore, 12)
      expect(squareSum(edges, after)).toBeCloseTo(c.sumAfter, 12)
    }
  })

  it("agrees with the joint filter of the lesson on x2, A and B", () => {
    for (const { rStd } of reference.cases) {
      const { mean } = slamUpdate({ ...slamDefault, rStd })
      const { after } = solved(rStd)
      mean.forEach((x, i) => expect(after[i + 2]).toBeCloseTo(x, 12))
    }
  })

  it("gives the numbers that the lesson quotes", () => {
    const { before, edges, after } = solved()
    expect(NODES).toEqual(["x0", "x1", "x2", "A", "B"])
    expect(fixed(before)).toEqual(["2.00", "5.00", "2.00", "6.00", "8.00"])
    // Before: only the second sighting of A disagrees, 3 m against 4 m.
    expect(edges.map((e) => residual(e, before))).toEqual([0, 0, 0, 0, -1])
    expect(edges[4]!.measured).toBe(3)
    expect(predicted(edges[4]!, before)).toBe(4)
    expect(squareSum(edges, before)).toBe(4)
    // After: the four edges of the loop share it, and B follows x1.
    expect(fixed(after)).toEqual(["2.00", "5.25", "2.50", "5.75", "8.25"])
    expect(fixed(edges.map((e) => Math.abs(residual(e, after))))).toEqual([
      "0.25",
      "0.25",
      "0.00",
      "0.25",
      "0.25",
    ])
    expect(squareSum(edges, after)).toBeCloseTo(1, 12)
  })

  it("lets the least certain edge give way the most", () => {
    const { edges, after } = solved(1)
    expect(fixed(edges.map((e) => Math.abs(residual(e, after))))).toEqual([
      "0.14",
      "0.14",
      "0.00",
      "0.14",
      "0.57",
    ])
    // The answer to check question 3 of the lesson.
    expect(fixed(after)).toEqual(["2.00", "5.14", "2.29", "5.86", "8.14"])
    for (const { rStd } of reference.cases) {
      const s = solved(rStd)
      const gaps = s.edges.map((e) => Math.abs(residual(e, s.after)))
      if (rStd > 0.5) expect(gaps[4]).toBe(Math.max(...gaps))
      // The gap of 1 m around the loop stays; the edges only share it.
      expect(gaps.reduce((sum, g) => sum + g, 0)).toBeCloseTo(1, 12)
      expect(gaps[2]).toBeCloseTo(0, 12)
    }
  })

  it("finds the least sum from any starting positions", () => {
    const { edges, after } = solved(0.75)
    const least = squareSum(edges, after)
    for (let i = 1; i < after.length; i++)
      for (const step of [-0.01, 0.01]) {
        const moved = after.map((x, j) => (j === i ? x + step : x))
        expect(squareSum(edges, moved)).toBeGreaterThan(least)
      }
    adjust(edges, [2, -7, 30, 0, 1]).forEach((x, i) =>
      expect(x).toBeCloseTo(after[i]!, 11)
    )
  })

  it("rejects a noise level that is not positive", () => {
    for (const rStd of [0, -1, NaN])
      expect(() => corridorGraph(rStd)).toThrow(RangeError)
  })
})
