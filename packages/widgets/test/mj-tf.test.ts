import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { wallSweep, wallXml } from "../src/mj-tf-model"
import { tfExperiment } from "../src/spatial-tf"

it("checks every delayed scan against a real MuJoCo rangefinder", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(wallXml)
  const data = new mj.MjData(model)
  try {
    const frames = wallSweep(mj, { model, data })
    expect(frames).toHaveLength(11)
    frames.forEach(({ time, sensor, range, live, stale }, i) => {
      const delay = i / 10
      const view = tfExperiment.at(delay)
      expect(time).toBeCloseTo(10 + delay, 10)
      expect(sensor).toBeCloseTo(1.25 + delay, 10)
      expect(range).toBeCloseTo(2.75 - delay, 10)
      expect(live).toBeCloseTo(4, 10)
      expect(stale).toBeCloseTo(4 + delay, 10)
      expect(view.focus).toEqual([expect.closeTo(stale, 10), 1, 0.4])
      expect(view.dots[0]?.at).toEqual([expect.closeTo(sensor, 10), 1, 0.4])
    })
  } finally {
    data.delete()
    model.delete()
  }
})
