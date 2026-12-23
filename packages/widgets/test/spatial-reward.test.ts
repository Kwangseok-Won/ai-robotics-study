import { expect, it } from "vitest"

import { climb, reward } from "../src/spatial-reward"

it("climbs as high as it descends in one lap", () => {
  expect(climb(180)).toEqual({ up: 1, down: 0 })
  expect(climb(360)).toEqual({ up: 1, down: 1 })
  expect(reward.at(120).result).toBe(
    "지금까지 0.70 m 올라가고 0.00 m 내려왔습니다. 출발한 곳보다 0.70 m 높습니다."
  )
  expect(reward.at(180).result).toContain("1.00 m 올라가고 0.00 m")
  expect(reward.at(360).result).toBe(
    "지금까지 1.00 m 올라가고 1.00 m 내려왔습니다. 출발한 곳보다 0.00 m 높습니다."
  )
})

it("keeps the robot on the hill above the circle", () => {
  for (let degrees = reward.min; degrees <= reward.max; degrees += 10) {
    const { focus, dots, center, radius, strokes } = reward.at(degrees)
    const robot = dots.at(-1)!.at
    expect(Math.hypot(robot[0] + 4, robot[1])).toBeCloseTo(1, 12)
    expect(focus[2]).toBeCloseTo(3 - 0.5 * Math.hypot(robot[0], robot[1]), 12)
    const { up, down } = climb(degrees)
    // The start is 5 m from the goal, 0.5 m above the floor.
    expect(focus[2] - 0.5).toBeCloseTo(up - down, 12)
    for (const { points } of strokes)
      for (const point of points)
        expect(
          Math.hypot(...point.map((value, i) => value - center[i]!))
        ).toBeLessThan(radius)
  }
})
