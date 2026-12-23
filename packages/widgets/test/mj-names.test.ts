/** One robot file attached twice to a MuJoCo model, in the lesson on ROS 2 names. */
import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"

import { openScene, type Scene } from "../src/mj-names-model"

const mj = await loadMujoco()

it("refuses two robots with the same prefix", () => {
  expect(openScene(mj, ["a_", "a_"])).toEqual({
    error: "cannot attach: element base_link already exists with prefix a_",
  })
})

it("tells two robots apart by their prefixes and moves one of them", () => {
  const scene = openScene(mj, ["a_", "b_"]) as Scene
  expect(scene.bodies).toEqual(["a_base_link", "b_base_link"])
  expect(scene.actuators).toEqual(["a_cmd_vel", "b_cmd_vel"])
  expect(scene.positions()).toEqual([0, 5])
  const [a, b] = scene.drive("b_cmd_vel").at(-1)!
  // 1 m/s for a second: the lag of the motor is made up while it stops.
  expect(a).toBe(0)
  expect(b).toBeCloseTo(6, 6)
  const last = scene.drive("a_cmd_vel").at(-1)!
  expect(last[0]).toBeCloseTo(1, 6)
  expect(last[1]).toBeCloseTo(6, 6)
  scene.dispose()
})
