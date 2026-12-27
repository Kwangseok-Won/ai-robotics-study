import { readFileSync } from "node:fs"
import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { handEyeXml, mountSweep } from "../src/mj-hand-eye-model"
import { handEyeExperiment } from "../src/spatial-hand-eye"

it("checks all three framepos sensors and both 3D renderers' poses against Octave", async () => {
  const rows = readFileSync(
    new URL("../../kinematics/fixtures/hand-eye-motion.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(handEyeXml)
  const data = new mj.MjData(model)
  try {
    const frames = mountSweep(mj, { model, data })
    expect(frames).toHaveLength(19)
    expect(rows).toHaveLength(frames.length)
    frames.forEach(({ degrees, camera, tip, offset }, i) => {
      const expected = rows[i]!.split(",")
        .map(Number)
        .map((v) => expect.closeTo(v, 9))
      expect([degrees, ...camera, ...tip, ...offset]).toEqual(expected)
      const view = handEyeExperiment.at(degrees)
      expect([...view.dots[0]!.at, ...view.focus]).toEqual(expected.slice(1, 7))
      expect(offset).toEqual([expect.closeTo(0.1, 10), 0, 0])
    })
    const start = frames[0]!.tip
    const end = frames[18]!.tip
    expect(Math.hypot(...end.map((n, i) => n - start[i]!))).toBeCloseTo(
      Math.sqrt(0.03),
      10
    )
  } finally {
    data.delete()
    model.delete()
  }
})
