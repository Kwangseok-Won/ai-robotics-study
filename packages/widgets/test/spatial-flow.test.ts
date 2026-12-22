import { expect, it } from "vitest"

import { CIRCLE, RATE, REACH, flow } from "../src/spatial-flow"

const distances = Array.from({ length: 9 }, (_, i) => i)

/** Velocity behind a drawn arrow, in m/s. */
const velocity = (points: (readonly number[])[]) =>
  points[1]!.map((value, axis) => (value - points[0]![axis]!) / REACH)

it("moves the axis and leaves the robot at 2 m/s", () => {
  expect([flow.min, flow.max, flow.step]).toEqual([0, 8, 1])
  for (const distance of distances) {
    const { strokes, dots, center, focus, result } = flow.at(distance)
    expect(focus).toEqual([0, 0, 0])
    // The lines E and N cross at the center of the scene, which is the post.
    expect(center).toEqual(focus)
    expect(dots[0]!.at).toEqual([distance, CIRCLE, 0])
    const arrows = strokes.filter(({ kind }) => kind === "arrow")
    // The robot is a quarter turn ahead of the x axis and drives to the west.
    const [vx, vy, vz] = velocity(arrows.at(-1)!.points)
    expect(vx).toBeCloseTo(-RATE * CIRCLE, 12)
    expect(vy).toBeCloseTo(0, 12)
    expect(vz).toBe(0)
    expect(result).toContain("로봇 2.0 m/s")
  }
})

it("shows v_s = -w x r at the origin", () => {
  for (const distance of distances) {
    const arrows = flow
      .at(distance)
      .strokes.filter(({ kind }) => kind === "arrow")
    if (distance === 0) {
      expect(arrows).toHaveLength(1)
      continue
    }
    expect(arrows).toHaveLength(2)
    expect(arrows[0]!.points[0]).toEqual([0, 0, 0])
    // w = (0, 0, w), r = (d, 0, 0): -w x r = (0, -w d, 0).
    const [vx, vy, vz] = velocity(arrows[0]!.points)
    expect(vx).toBeCloseTo(0, 12)
    expect(vy).toBeCloseTo(-RATE * distance, 12)
    expect(vz).toBe(0)
  }
})

it("prints the numbers that the lesson quotes", () => {
  expect(flow.presets).toEqual([0, 4, 8])
  expect(flow.presets.map((distance) => flow.at(distance).result)).toEqual([
    "말뚝이 읽는 속도 0.0 m/s · 로봇 2.0 m/s",
    "말뚝이 읽는 속도 2.0 m/s · 로봇 2.0 m/s",
    "말뚝이 읽는 속도 4.0 m/s · 로봇 2.0 m/s",
  ])
})

it("keeps the drawing inside its fixed sphere", () => {
  for (const distance of distances) {
    const { center, radius, strokes } = flow.at(distance)
    for (const point of strokes.flatMap(({ points }) => points))
      expect(
        Math.hypot(...point.map((value, axis) => value - center[axis]!))
      ).toBeLessThan(radius + 1e-9)
  }
})
