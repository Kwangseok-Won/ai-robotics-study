import { readFileSync } from "node:fs"
import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { wristSweep, wristXml } from "../src/mj-homogeneous-model"

it("compares both framepos sensors against the Modern Robotics wrist and tool transforms", async () => {
  const samples = readFileSync(
    new URL("../../kinematics/fixtures/wrist-marker.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(wristXml)
  const data = new mj.MjData(model)
  try {
    const frames = wristSweep(mj, { model, data })
    expect(frames).toHaveLength(19)
    expect(samples).toHaveLength(frames.length)
    frames.forEach(({ degrees, px, py, qx, qy }, index) => {
      const expected = samples[index]!.split(",").map(Number)
      expect([degrees, px, py, qx, qy]).toEqual(
        expected.map((x) => expect.closeTo(x, 9))
      )
      expect(Math.hypot(px - 3, py - 1)).toBeCloseTo(2, 10)
      expect(Math.hypot(qx - px, qy - py)).toBeCloseTo(1, 10)
    })
  } finally {
    data.delete()
    model.delete()
  }
})
