import { expect, it } from "vitest"

import { scenes } from "../src/moveit-chomp-data"
import { chomp } from "../src/spatial-chomp"

const { paths, pole } = scenes.far

it("shows the recorded path after every update from 0 to 5", () => {
  expect([chomp.min, chomp.max]).toEqual([0, 5])
  for (let count = 0; count <= chomp.max; count++) {
    const path = paths.find(({ updates }) => updates === count)!
    const { focus, strokes, dots, result } = chomp.at(count)
    const middle = path.poses[10]!
    expect(focus).toEqual(middle.arm.at(-1))
    expect(strokes.at(-1)).toMatchObject({
      points: middle.arm,
      tone: middle.touches ? "red" : "blue",
    })
    expect(strokes.at(-2)!.points).toEqual(
      path.poses.map(({ arm }) => arm.at(-1))
    )
    expect(dots.filter(({ tone }) => tone === "red")).toHaveLength(
      path.poses.filter(({ touches }) => touches).length
    )
    expect(result).toContain(`닿는 점 ${path.touching}개 / 101개`)
  }
})

it("keeps the drawing inside its fixed sphere", () => {
  for (let count = 0; count <= chomp.max; count++) {
    const { center, radius, strokes } = chomp.at(count)
    for (const point of strokes.flatMap(({ points }) => points))
      expect(
        Math.hypot(...point.map((value, axis) => value - center[axis]!))
      ).toBeLessThan(radius)
  }
})

it("pulls the hand in front of the pole within three updates", () => {
  const hand = [0, 2, 3].map((count) => chomp.at(count).focus[0])
  expect(hand.map((x) => x.toFixed(2))).toEqual(["0.31", "0.27", "0.22"])
  expect(hand[2]).toBeLessThan(pole - 0.04)
  expect(chomp.at(0).result).toMatch(/29개 .* 파고듦$/)
  expect(chomp.at(3).result).toContain("0개 / 101개")
})
