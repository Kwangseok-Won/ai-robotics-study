import { expect, it } from "vitest"

import { scenes } from "../src/moveit-chomp-data"
import { chomp } from "../src/spatial-chomp"

// Numbers of the recorded MoveIt runs in content/lessons/chomp.mdx that the tests of the
// two widgets do not cover.
const { far, near, via } = scenes
const after = (scene: typeof far, updates: number) =>
  scene.paths.find((path) => path.updates === updates)!

it("lowers the cost while as many points touch the pole as before", () => {
  expect(far.cost.slice(0, 4).map((cost) => cost.toFixed(1))).toEqual([
    "30.3",
    "28.2",
    "24.7",
    "18.2",
  ])
  expect(after(far, 1).touching).toBe(after(far, 2).touching)
})

it("leaves 3.1 cm to the pole in the pose in the middle", () => {
  const { poses } = after(far, 3)
  expect(poses).toHaveLength(21)
  expect((100 * poses[10]!.distance!).toFixed(1)).toBe("3.1")
})

it("pulls the fingertips towards the base", () => {
  const ahead = [0, 2, 3].map((count) => chomp.at(count).focus[0])
  expect(ahead).toEqual([0.307, 0.269, 0.219])
})

it("moves the pole by 4 cm between the first two records", () => {
  expect((100 * (far.pole - near.pole)).toFixed(1)).toBe("4.0")
  expect(via.pole).toBe(near.pole)
})
