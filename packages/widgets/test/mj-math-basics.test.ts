import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { sensorPoint } from "@workspace/kinematics/math-basics"
import { measurePoints, sensorXml } from "../src/mj-math-basics-model"
import { pointExperiment } from "../src/spatial-math-basics"

it("places both MuJoCo sites and the spatial focus at the coordinates of the vector sum", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(sensorXml)
  const data = new mj.MjData(model)
  try {
    const frames = measurePoints(mj, { model, data })
    expect(frames).toHaveLength(73)
    for (const p of frames) {
      const q = sensorPoint(p.degrees)
      for (const key of ["x", "y", "cornerX", "cornerY"] as const)
        expect(p[key]).toBeCloseTo(q[key], 11)
      expect(pointExperiment.at(p.degrees).focus).toEqual([q.x, q.y, 0])
    }
  } finally {
    data.delete()
    model.delete()
  }
})
