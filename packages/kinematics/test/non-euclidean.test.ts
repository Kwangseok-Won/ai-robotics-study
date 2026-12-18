import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { jointPaths, rightTriangle, type Geometry } from "../src/non-euclidean"

const reference: {
  joints: { goal: number; arcs: number[]; open: number; blocked: number }[]
  triangles: {
    kind: Geometry
    degrees: number
    r: number
    side: number
    angle: number
    area: number
  }[]
} = JSON.parse(
  readFileSync(
    new URL("../fixtures/non-euclidean.json", import.meta.url),
    "utf8"
  )
)

describe("motion across a revolute joint's coordinate seam", () => {
  it.each(reference.joints)(
    "agrees with the Octave rotation and collision check at $goal degrees",
    ({ goal, arcs, open, blocked }) => {
      for (const obstacle of [true, false]) {
        const paths = jointPaths(goal, obstacle)
        expect([paths.direct, paths.wrapped]).toEqual(arcs)
        expect(paths.best).toBe(obstacle ? blocked : open)
        expect(paths.tie).toBe(!obstacle && goal === -10)
      }
    }
  )

  it("uses the short arc only when it is feasible and resolves a tie clockwise", () => {
    expect(jointPaths(-170, false)).toEqual({
      direct: -340,
      wrapped: 20,
      best: 20,
      tie: false,
    })
    expect(jointPaths(-170, true).best).toBe(-340)
    expect(jointPaths(-10, false)).toEqual({
      direct: -180,
      wrapped: 180,
      best: -180,
      tie: true,
    })
    expect(jointPaths(-10, true).tie).toBe(false)
  })
})

describe("isosceles geodesic right triangles", () => {
  it.each(reference.triangles)(
    "matches Octave chords and tangent vectors on the $kind at $degrees degrees",
    (ref) => {
      const t = rightTriangle(ref.kind, ref.degrees)
      expect(t.r).toBeCloseTo(ref.r, 12)
      expect(t.side).toBeCloseTo(ref.side, 12)
      expect(t.angle).toBeCloseTo(ref.angle, 10)
      expect(t.sum).toBeCloseTo(90 + 2 * ref.angle, 10)
      expect(t.area).toBeCloseTo(ref.area, 12)
    }
  )

  it("reproduces the printed side, angle sum and area for legs of length pi/2", () => {
    const printed = (kind: Geometry) => {
      const { side, sum, area } = rightTriangle(kind, 90)
      return [side, sum, area].map((x) => x.toFixed(4))
    }
    expect(printed("sphere")).toEqual(["1.5708", "270.0000", "1.5708"])
    expect(printed("plane")).toEqual(["2.2214", "180.0000", "1.2337"])
    expect(printed("hyperbolic")).toEqual(["2.5267", "133.4582", "0.8123"])
  })
})

it("rejects settings outside the lesson's geometric assumptions", () => {
  for (const goal of [-180, 0, NaN])
    expect(() => jointPaths(goal, true)).toThrow(RangeError)
  for (const radius of [0, 95, NaN])
    expect(() => rightTriangle("sphere", radius)).toThrow(RangeError)
})
