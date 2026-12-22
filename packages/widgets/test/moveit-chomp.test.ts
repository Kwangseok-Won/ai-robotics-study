import { describe, expect, it } from "vitest"

import {
  poleRadius,
  scenes,
  source,
  trials,
  type Place,
  type Scene,
} from "../src/moveit-chomp-data"

const { far, near, via } = scenes
const after = (scene: Scene, updates: number) =>
  scene.paths.find((path) => path.updates === updates)!
const counts = (scene: Scene) => scene.paths.map((path) => path.touching)
/** Reach of the fingertips from the axis of the base in the middle of the path. */
const reach = (scene: Scene, updates: number) => {
  const { poses } = after(scene, updates)
  const [x, y] = poses[(poses.length - 1) / 2]!.arm.at(-1)!
  return Math.hypot(x, y)
}
const length = (a: Place, b: Place) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

it("holds whole poses of the arm", () => {
  expect(source).toMatch(/^MoveIt 2\.15\.2 /)
  for (const scene of Object.values(scenes))
    for (const { poses } of scene.paths)
      for (const { arm, touches, distance } of poses) {
        // Shoulder to elbow and wrist to flange are rigid parts of the Panda.
        expect(length(arm[0]!, arm[1]!)).toBeCloseTo(
          Math.hypot(0.316, 0.0825),
          2
        )
        expect(length(arm[2]!, arm[3]!)).toBeCloseTo(
          Math.hypot(0.088, 0.107),
          2
        )
        expect(length(arm[3]!, arm[4]!)).toBeCloseTo(0.1034, 2)
        if (distance === null) expect(touches).toBe(true)
        else expect(distance < 0).toBe(touches)
      }
})

it("starts and ends every path with the same poses", () => {
  for (const scene of Object.values(scenes)) {
    const ends = ({ poses }: Scene["paths"][number]) =>
      [poses[0]!, poses.at(-1)!].map(({ arm }) => arm)
    for (const path of scene.paths)
      expect(ends(path)).toEqual(ends(far.paths[0]!))
  }
})

describe("numbers quoted in the CHOMP lesson", () => {
  it("frees the arm in three updates when the pole is 30 cm away", () => {
    expect(far.pole).toBe(0.3)
    expect(poleRadius).toBe(0.04)
    expect(counts(far).slice(0, 4)).toEqual([29, 27, 27, 0])
    expect(far.success).toBe(true)
    expect(far.iterations).toBe(11)
    expect(far.cost[0]!.toFixed(1)).toBe("30.3")
    expect(far.cost[3]!.toFixed(1)).toBe("18.2")
    expect(reach(far, 0).toFixed(2)).toBe("0.31")
    expect(reach(far, 3).toFixed(2)).toBe("0.22")
  })

  it("stays stuck when the pole is 26 cm away", () => {
    expect(near.pole).toBe(0.26)
    expect(counts(near)).toEqual([31, 31, 29, 25, 20])
    expect(near.success).toBe(false)
    expect(near.iterations).toBe(200)
    // The cost falls four times and then climbs.
    expect(near.cost.indexOf(Math.min(...near.cost))).toBe(4)
    expect(near.cost[4]!.toFixed(1)).toBe("20.8")
    expect(near.cost.at(-1)!.toFixed(1)).toBe("54.8")
    // The hand moves out, and the forearm stays in the pole.
    expect(reach(near, 4).toFixed(2)).toBe("0.49")
    const middle = after(near, 4).poses[10]!
    expect(middle.touches).toBe(true)
  })

  it("passes the same pole with a pose in between", () => {
    expect(via.pole).toBe(near.pole)
    expect(counts(via)).toEqual([23, 0])
    expect(via.success).toBe(true)
  })

  it("finds no way out with other settings, while OMPL does", () => {
    const won = trials.filter((trial) => trial.success)
    expect(won.map((trial) => trial.name)).toEqual(["OMPL"])
    const recovery = trials.find((trial) => trial.name === "failure recovery")!
    expect(recovery.iterations).toEqual([200, 250, 300, 350, 400, 450])
  })
})
