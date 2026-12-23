import { ARM, gap } from "@workspace/kinematics/arm-triangles"
import { expect, it } from "vitest"

import {
  CUP_RADIUS,
  SHOULDER_HEIGHT,
  below,
  triangle,
  triangles,
} from "../src/spatial-triangles"

const distance = (a: readonly number[], b: readonly number[]) =>
  Math.hypot(...a.map((value, axis) => value - b[axis]!))

it("keeps the link lengths and the triangle for every direction of the cup", () => {
  for (
    let direction = triangles.min;
    direction <= triangles.max;
    direction += 5
  ) {
    const { focus, strokes, result } = triangles.at(direction)
    const [shoulder, elbow, hand] = strokes.at(-1)!.points
    expect(distance(shoulder!, elbow!)).toBeCloseTo(ARM.l1, 12)
    expect(distance(elbow!, hand!)).toBeCloseTo(ARM.l2, 12)
    expect(distance(hand!, focus)).toBeLessThan(1e-12)
    expect(focus[2]).toBeCloseTo(0, 12)
    const turn = (direction * Math.PI) / 180
    expect(focus[0]).toBeCloseTo(CUP_RADIUS * Math.cos(turn), 12)
    expect(focus[1]).toBeCloseTo(CUP_RADIUS * Math.sin(turn), 12)
    expect(distance(shoulder!, focus)).toBeCloseTo(triangle.d, 12)
    expect(result).toContain(
      "어깨 8.5° · 팔꿈치 86.2° · 어깨에서 컵까지 0.403 m"
    )
  }
})

it("keeps the drawing inside its fixed sphere", () => {
  for (
    let direction = triangles.min;
    direction <= triangles.max;
    direction += 5
  ) {
    const { center, radius, strokes } = triangles.at(direction)
    for (const point of strokes.flatMap(({ points }) => points))
      expect(distance(point, center)).toBeLessThan(radius)
  }
})

it("gives the numbers that the lesson quotes", () => {
  expect(Math.hypot(CUP_RADIUS, SHOULDER_HEIGHT).toFixed(3)).toBe("0.403")
  expect(triangle.d.toFixed(4)).toBe("0.4031")
  expect(((triangle.alpha * 180) / Math.PI).toFixed(1)).toBe("38.2")
  expect(((triangle.beta * 180) / Math.PI).toFixed(1)).toBe("93.8")
  expect(((triangle.gamma * 180) / Math.PI).toFixed(1)).toBe("-29.7")
  expect(triangles.at(30).result).toBe(
    "밑동 30.0° · 어깨 8.5° · 팔꿈치 86.2° · 어깨에서 컵까지 0.403 m"
  )
  expect(triangles.at(-60).result).toContain("밑동 −60.0° · 어깨 8.5°")
  // The mirror posture would put the elbow under the table.
  expect((100 * (SHOULDER_HEIGHT + below.elbow[1])).toFixed(1)).toBe("-7.8")
  expect(gap(below.hand, [CUP_RADIUS, -SHOULDER_HEIGHT])).toBeLessThan(1e-12)
  expect(triangles.at(30).focus.map((v) => v.toFixed(4))).toEqual([
    "0.3031",
    "0.1750",
    "0.0000",
  ])
  const red = triangles.at(30).strokes.find(({ tone }) => tone === "red")!
  expect(red.points[1]![2].toFixed(3)).toBe("-0.078")
})
