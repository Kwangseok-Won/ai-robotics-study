/** The 3D view of the lesson on ROS 2 names against the poses computed by GNU Octave. */
import { expect, it } from "vitest"

import fleet from "../../kinematics/fixtures/ros2-fleet.json"
import { names } from "../src/spatial-names"

const distance = (a: readonly number[], b: readonly number[]) =>
  Math.hypot(...a.map((value, axis) => value - b[axis]!))

it("places one measurement with the pose of either robot", () => {
  fleet.turns.forEach((degrees, i) => {
    const { dots, focus } = names.at(degrees)
    expect(distance(dots[0]!.at, [...fleet.real, 0])).toBeLessThan(1e-12)
    expect(distance(focus, [...fleet.wrong[i]!, 0])).toBeLessThan(1e-12)
    expect(distance(focus, dots[0]!.at)).toBeCloseTo(fleet.apart[i]!, 12)
  })
})

it("stays inside its fixed sphere", () => {
  for (let degrees = names.min; degrees <= names.max; degrees += names.step) {
    const { center, radius, strokes } = names.at(degrees)
    for (const point of strokes.flatMap(({ points }) => points))
      expect(distance(point, center)).toBeLessThan(radius)
  }
})

it("gives the numbers that the lesson quotes", () => {
  expect(names.presets.map((degrees) => names.at(degrees).result)).toEqual([
    "실제 장애물 (3.0, 0.0) m · 잘못 옮긴 장애물 (8.0, 1.0) m · 5.1 m 차이",
    "실제 장애물 (3.0, 0.0) m · 잘못 옮긴 장애물 (6.0, 3.0) m · 4.2 m 차이",
    "실제 장애물 (3.0, 0.0) m · 잘못 옮긴 장애물 (4.0, 1.0) m · 1.4 m 차이",
  ])
})
