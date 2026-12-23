import { expect, it } from "vitest"

import {
  column,
  determinant,
  rotationAbout,
} from "@workspace/kinematics/small-rotations"
import { AXIS, frameAfterTurn, rotations } from "../src/spatial-rotations"

const values = Array.from({ length: 10 }, (_, i) => 36 * (i + 1))

it("shows the lengths, the angle and the volume that the lesson quotes", () => {
  expect(rotations.presets.map((steps) => rotations.at(steps).result)).toEqual([
    "세 축의 길이 1.652, 1.442, 1.442 · 둘째와 셋째 축 사이 114.6° · 부피 2.945배",
    "세 축의 길이 1.283, 1.185, 1.185 · 둘째와 셋째 축 사이 103.3° · 부피 1.727배",
    "세 축의 길이 1.050, 1.032, 1.032 · 둘째와 셋째 축 사이 92.8° · 부피 1.116배",
  ])
  expect(rotations.presets).toContain(rotations.initial)
})

it("draws the three columns of the frame as arrows from its origin", () => {
  for (const steps of values) {
    const frame = frameAfterTurn(steps)
    const { center, focus, strokes } = rotations.at(steps)
    const arrows = strokes.filter(({ kind }) => kind === "arrow")
    expect(arrows).toHaveLength(3)
    arrows.forEach(({ points }, j) => {
      expect(points[0]).toEqual(center)
      column(frame, j).forEach((value, axis) =>
        expect(points[1]![axis]! - center[axis]!).toBeCloseTo(value, 12)
      )
    })
    expect(focus).toEqual(arrows[0]!.points[1])
    // The way of the first axis has one point per step and ends at its tip.
    const way = strokes.find(({ tone }) => tone === "amber")!
    expect(way.points).toHaveLength(steps + 1)
    expect(way.points[steps]).toEqual(focus)
    // Each step multiplies the volume by 1 + d^2: the axis itself does not grow.
    const d = (2 * Math.PI) / steps
    expect(determinant(frame)).toBeCloseTo((1 + d * d) ** steps, 9)
  }
})

it("compares with the exact turn, which returns to the grey axes", () => {
  const exact = rotationAbout(AXIS, 2 * Math.PI)
  const grey = rotations.at(36).strokes.filter(({ tone }) => tone === "slate")
  grey.forEach(({ points }, j) =>
    column(exact, j).forEach((value, axis) =>
      expect(points[1]![axis]! - points[0]![axis]!).toBeCloseTo(value, 12)
    )
  )
})

it("keeps the drawing inside its fixed sphere and above the ground", () => {
  for (const steps of values) {
    const { center, radius, strokes } = rotations.at(steps)
    expect(radius).toBe(2)
    for (const point of strokes.flatMap(({ points }) => points)) {
      expect(
        Math.hypot(...point.map((value, axis) => value - center[axis]!))
      ).toBeLessThan(radius)
      expect(point[2]).toBeGreaterThan(0)
    }
  }
})
