import { expect, it } from "vitest"

import { cupOnTray } from "@workspace/kinematics/manipulation"
import { CUP, manipulation } from "../src/spatial-manipulation"
import type { Point } from "../src/spatial-types"

it("moves the point of the force back by height times acceleration over g", () => {
  const seen = manipulation.presets!.map((a) => manipulation.at(a).result)
  expect(seen).toEqual([
    "미는 점이 2.0 cm 뒤로 감 · 컵이 서 있음",
    "미는 점이 4.0 cm 뒤로 감 · 컵이 넘어감",
    "미는 점이 6.0 cm 뒤로 감 · 컵이 넘어감",
  ])
  // At 0.4 g the force is still inside the friction cone, but behind the foot of the cup.
  expect(cupOnTray(CUP, 0.4)).toMatchObject({ slides: false, tips: true })
  expect(100 * cupOnTray(CUP, 0.4).offset).toBeGreaterThan(100 * CUP.radius)
})

it("aims the force of the tray at the centre of mass", () => {
  for (let a = manipulation.min; a <= manipulation.max; a += 0.05) {
    const { focus, strokes, dots } = manipulation.at(a)
    const force = strokes.find(
      ({ kind, tone }) => kind === "arrow" && tone !== "amber"
    )!
    expect(force.points[0]).toEqual(focus)
    // The arrow passes through the centre of mass and ends above it.
    const [from, to] = force.points as [Point, Point]
    const part = CUP.height / (to[2] - from[2])
    expect(from[0] + part * (to[0] - from[0])).toBeCloseTo(dots[0]!.at[0]!, 12)
    expect(part).toBeLessThan(1)
    // Its slope is the acceleration over g.
    const [x, , z] = focus
    expect(-x / (dots[0]!.at[2]! - z)).toBeCloseTo(a, 9)
  }
})

it("keeps the drawing inside its fixed sphere", () => {
  for (let a = manipulation.min; a <= manipulation.max; a += 0.05) {
    const { center, radius, strokes } = manipulation.at(a)
    for (const point of strokes.flatMap(({ points }) => points))
      expect(
        Math.hypot(...point.map((value, axis) => value - center[axis]!))
      ).toBeLessThan(radius)
  }
})
