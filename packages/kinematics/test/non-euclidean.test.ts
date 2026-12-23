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

describe("the law of cosines on the three surfaces", () => {
  type Point = [number, number, number]
  const RAD = Math.PI / 180

  // O and two points at distance a from it, the directions 60 degrees apart. The sphere and the
  // hyperboloid sit in space, so that lengths and angles come from products of vectors alone.
  function measure(curvature: 1 | -1, a: number, corner: number) {
    const dot = (p: Point, q: Point) =>
      p[0] * q[0] + p[1] * q[1] + curvature * p[2] * q[2]
    const [s, c] =
      curvature === 1
        ? [Math.sin(a), Math.cos(a)]
        : [Math.sinh(a), Math.cosh(a)]
    const O: Point = [0, 0, 1]
    const A: Point = [s, 0, c]
    const B: Point = [s * Math.cos(corner), s * Math.sin(corner), c]
    const side = curvature === 1 ? Math.acos(dot(A, B)) : Math.acosh(-dot(A, B))
    const direction = (from: Point, to: Point) =>
      to.map((v, i) => v - curvature * dot(from, to) * from[i]!) as Point
    const [u, v] = [direction(A, O), direction(A, B)]
    const base = Math.acos(dot(u, v) / Math.sqrt(dot(u, u) * dot(v, v)))
    return { side, sum: (corner + 2 * base) / RAD }
  }

  it("gives the sides and the angle sums of the lesson for two sides of 1 and 60 degrees", () => {
    const corner = 60 * RAD
    const sphere = measure(1, 1, corner)
    const hyperbolic = measure(-1, 1, corner)
    expect(sphere.side.toFixed(4)).toBe("0.8685")
    expect(hyperbolic.side.toFixed(4)).toBe("1.1163")
    expect(sphere.sum.toFixed(2)).toBe("205.35")
    expect(hyperbolic.sum.toFixed(2)).toBe("156.60")
    expect(measure(1, 0.1, corner).side.toFixed(4)).toBe("0.0999")
    expect(measure(-1, 0.1, corner).side.toFixed(4)).toBe("0.1001")
    for (const a of [0.1, 1]) {
      expect(Math.cos(measure(1, a, corner).side)).toBeCloseTo(
        Math.cos(a) ** 2 + Math.sin(a) ** 2 * Math.cos(corner),
        12
      )
      expect(Math.cosh(measure(-1, a, corner).side)).toBeCloseTo(
        Math.cosh(a) ** 2 - Math.sinh(a) ** 2 * Math.cos(corner),
        12
      )
      expect(Math.sqrt(2 * a * a * (1 - Math.cos(corner)))).toBeCloseTo(a, 12)
    }
  })

  it("falls back to the right-angled formulas at 90 degrees", () => {
    expect(measure(1, 1, 90 * RAD).side).toBeCloseTo(
      Math.acos(Math.cos(1) ** 2),
      12
    )
    expect(measure(-1, 1, 90 * RAD).side).toBeCloseTo(
      Math.acosh(Math.cosh(1) ** 2),
      12
    )
  })
})

it("rejects settings outside the lesson's geometric assumptions", () => {
  for (const goal of [-180, 0, NaN])
    expect(() => jointPaths(goal, true)).toThrow(RangeError)
  for (const radius of [0, 95, NaN])
    expect(() => rightTriangle("sphere", radius)).toThrow(RangeError)
})
