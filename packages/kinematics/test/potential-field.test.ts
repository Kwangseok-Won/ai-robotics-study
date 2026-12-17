import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import {
  fieldGaps,
  fieldGoalHeights,
  potentialAt,
  traceField,
  type FieldPoint,
} from "../src/index"

type Reference = {
  gap: number
  goalY: number
  near: {
    step: number
    point: FieldPoint
    clearance: number
    potential: number
    force: FieldPoint
  }
  steps: number
  status: string
  last: FieldPoint
  potential: number
}
const cases: Reference[] = JSON.parse(
  readFileSync(
    new URL("../fixtures/potential-field.json", import.meta.url),
    "utf8"
  )
)

function expectPoint(actual: FieldPoint, expected: FieldPoint) {
  expect(actual[0]).toBeCloseTo(expected[0], 10)
  expect(actual[1]).toBeCloseTo(expected[1], 10)
}

// The closest point to the center may lie between successive Euler samples.
function segmentClearance(a: FieldPoint, b: FieldPoint, centerY: number) {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const t = ((4 - a[0]) * dx + (centerY - a[1]) * dy) / (dx * dx + dy * dy)
  const s = Math.max(0, Math.min(1, t))
  return Math.hypot(a[0] + s * dx - 4, a[1] + s * dy - centerY) - 0.9
}

describe("finite-range virtual potential field", () => {
  it("checks every setting in the exercise", () => {
    expect(cases.map((c) => [c.gap, c.goalY])).toEqual(
      fieldGaps.flatMap((gap) => fieldGoalHeights.map((goalY) => [gap, goalY]))
    )
  })

  it.each(cases)(
    "matches Octave EulerStep for gap=$gap, goal y=$goalY",
    (ref) => {
      const { gap, goalY, near } = ref
      const { points, status } = traceField(gap, goalY)
      expect(points[0]).toEqual([1, 0])
      expect(points).toHaveLength(ref.steps + 1)
      expect(status).toBe(ref.status)
      const closest = points[near.step]!
      expectPoint(closest, near.point)
      const field = potentialAt(closest, gap, goalY)
      expect(field.clearance).toBeCloseTo(near.clearance, 10)
      expect(field.potential).toBeCloseTo(near.potential, 10)
      expectPoint(field.force, near.force)
      const last = points.at(-1)!
      expectPoint(last, ref.last)
      expect(potentialAt(last, gap, goalY).potential).toBeCloseTo(
        ref.potential,
        10
      )

      const height = 0.9 + gap / 2
      let minimum = Infinity
      let maxRise = -Infinity
      let previous = potentialAt(points[0]!, gap, goalY).potential
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1]!
        const b = points[i]!
        minimum = Math.min(
          minimum,
          segmentClearance(a, b, height),
          segmentClearance(a, b, -height)
        )
        const value = potentialAt(b, gap, goalY).potential
        maxRise = Math.max(maxRise, value - previous)
        previous = value
      }
      expect(minimum).toBeGreaterThan(0)
      expect(maxRise).toBeLessThanOrEqual(0)
    }
  )

  it("starts downhill but faces a rise before the open gap", () => {
    const initial = potentialAt([1, 0], 0.6, 0)
    expect(initial.potential).toBeCloseTo(5.041, 12)
    expectPoint(initial.force, [1.42, 0])
    expectPoint(traceField(0.6, 0).points[1]!, [1.142, 0])
    const midpoint = potentialAt([4, 0], 0.6, 0)
    expect(midpoint.clearance).toBeCloseTo(0.3, 12)
    expect(midpoint.potential).toBeCloseTo(1.681 + 0.3 * (8 / 3) ** 2, 12)
    expect(midpoint.potential).toBeGreaterThan(
      potentialAt([3.1, 0], 0.6, 0).potential
    )
    expect(potentialAt([4, 0], 1.2, 0).potential).toBeCloseTo(1.981, 12)
  })

  it("balances two repulsive forces away from the goal", () => {
    // Shift the opposite disk beyond the cutoff while preserving one normal.
    for (const sign of [-1, 1]) {
      expectPoint(potentialAt([3.1, sign * 0.6], 1.8, 0).repulsion, [
        -0.5,
        (-sign * 2) / 3,
      ])
    }
    const field = potentialAt([3.1, 0], 0.6, 0)
    expect(field.clearance).toBeCloseTo(0.6, 12)
    expect(field.potential).toBeCloseTo(2.8, 12)
    expectPoint(field.attraction, [1, 0])
    expectPoint(field.repulsion, [-1, 0])
    expectPoint(field.force, [0, 0])
    expect(potentialAt([8.1, 0], 0.6, 0).potential).toBe(0)
  })

  it("has positive curvature in both directions at the off-goal minimum", () => {
    const h = 1e-4
    const p = (x: number, y: number) =>
      potentialAt([3.1 + x, y], 0.6, 0).potential
    const xx = (p(h, 0) - 2 * p(0, 0) + p(-h, 0)) / h ** 2
    const yy = (p(0, h) - 2 * p(0, 0) + p(0, -h)) / h ** 2
    const xy = (p(h, h) - p(-h, h) - p(h, -h) + p(-h, -h)) / (4 * h ** 2)
    expect(xx).toBeCloseTo(142 / 45, 5)
    expect(yy).toBeCloseTo(853 / 135, 5)
    expect(xy).toBeCloseTo(0, 5)
    expect(xx * yy - xy ** 2).toBeGreaterThan(0)
  })

  it("follows the negative gradient at an asymmetric point", () => {
    const h = 1e-5
    const p = (x: number, y: number) =>
      potentialAt([3 + x, 0.1 + y], 0.6, 1.5).potential
    const { force } = potentialAt([3, 0.1], 0.6, 1.5)
    expect(force[0]).toBeCloseTo((p(-h, 0) - p(h, 0)) / (2 * h), 8)
    expect(force[1]).toBeCloseTo((p(0, -h) - p(0, h)) / (2 * h), 8)
  })

  it("lets repulsion vanish continuously at a surface distance of 1.5", () => {
    const near = potentialAt([1.600001, 1.2], 0.6, 0)
    expect(near.repulsion[0]).toBeLessThan(0)
    expect(near.repulsion[0]).toBeCloseTo(0, 6)
    for (const x of [1, 1.6]) {
      expectPoint(potentialAt([x, 1.2], 0.6, 0).repulsion, [0, 0])
    }
  })

  it("excludes disk interiors and boundaries", () => {
    expect(() => potentialAt([4, 1.2], 0.6, 0)).toThrow(RangeError)
    expect(() => potentialAt([4, -0.3], 0.6, 0)).toThrow(RangeError)
    expect(() => potentialAt([4.9, 1.2], 0.6, 0)).toThrow(RangeError)
  })
})
