import { expect, it } from "vitest"

import { SIGHT, sightWithError } from "@workspace/kinematics/triangulation"
import { triangulation } from "../src/spatial-triangulation"
import type { Point } from "../src/spatial-types"

const DEG = Math.PI / 180
const values = () => {
  const list: number[] = []
  for (let i = 0; i <= 20; i++) list.push(i / 10)
  return list
}
const distance = (a: Point, b: Point) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

it("shows the numbers of the lesson at the three buttons", () => {
  expect(triangulation.presets.map((v) => triangulation.at(v).result)).toEqual([
    "두 시선 사이의 틈 0.0 cm · 공에서 0.0 cm 벗어남",
    "두 시선 사이의 틈 1.9 cm · 공에서 11.2 cm 벗어남",
    "두 시선 사이의 틈 8.6 cm · 공에서 42.5 cm 벗어남",
  ])
  expect(triangulation.at(1).result).toBe(
    "두 시선 사이의 틈 4.0 cm · 공에서 22.3 cm 벗어남"
  )
  expect(triangulation.presets).toContain(triangulation.initial)
})

it("puts the estimate halfway between the closest points of the two lines", () => {
  for (const value of values()) {
    const { focus, strokes, dots } = triangulation.at(value)
    const [p1, p2] = strokes.find(({ tone }) => tone === "violet")!.points as [
      Point,
      Point,
    ]
    for (let axis = 0; axis < 3; axis++)
      expect(focus[axis]).toBeCloseTo((p1[axis]! + p2[axis]!) / 2, 12)
    const { gap, miss, u1, u2 } = sightWithError(value * DEG)
    expect(distance(p1, p2)).toBeCloseTo(gap, 12)
    expect(distance(focus, SIGHT.ball)).toBeCloseTo(miss, 12)
    // The shortest connection is at a right angle to both lines.
    for (const u of [u1, u2])
      expect(
        u.reduce((sum, c, axis) => sum + c * (p2[axis]! - p1[axis]!), 0)
      ).toBeCloseTo(0, 12)
    // The lines start at the cameras, and the first one passes through the ball.
    const blue = strokes.find(({ tone }) => tone === "blue")!.points
    expect(blue[0]).toEqual(dots[0]!.at)
    const reach = distance(blue[0]!, blue[1]!)
    const part = distance(blue[0]!, SIGHT.ball) / reach
    for (let axis = 0; axis < 3; axis++)
      expect(
        blue[0]![axis]! + part * (blue[1]![axis]! - blue[0]![axis]!)
      ).toBeCloseTo(SIGHT.ball[axis]!, 12)
    // The angle between the reported direction and the true one is the chosen error.
    const red = strokes.find(({ tone }) => tone === "red")!.points
    const seen = red[1]!.map((c, axis) => c - red[0]![axis]!)
    const real = SIGHT.ball.map((c, axis) => c - red[0]![axis]!)
    const cos =
      seen.reduce((sum, c, axis) => sum + c * real[axis]!, 0) /
      (Math.hypot(...seen) * Math.hypot(...real))
    expect(Math.acos(Math.min(1, cos)) / DEG).toBeCloseTo(value, 5)
  }
})

it("misses the ball by much more than the gap between the lines", () => {
  for (const value of values().slice(1)) {
    const { gap, miss } = sightWithError(value * DEG)
    expect(miss / gap).toBeGreaterThan(4.9)
    expect(miss / gap).toBeLessThan(6.1)
  }
})

it("keeps the drawing inside its fixed sphere", () => {
  for (const value of values()) {
    const { center, radius, strokes, dots, focus } = triangulation.at(value)
    const points = [
      ...strokes.flatMap(({ points }) => points),
      ...dots.map(({ at }) => at),
      focus,
    ]
    for (const point of points)
      expect(distance(point, center)).toBeLessThan(radius)
  }
})
