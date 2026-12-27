import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { observeAxes } from "@workspace/kinematics/linear-basics"
import { measureAxes, axisXml } from "../src/mj-linear-basics-model"
import { linearExperiment } from "../src/spatial-linear-basics"
it("matches both sensor axes and the spatial estimate at every step", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(axisXml)
  const data = new mj.MjData(model)
  try {
    const rows = measureAxes(mj, { model, data })
    expect(rows).toHaveLength(19)
    for (const row of rows) {
      const q = observeAxes(row.degrees)
      for (const key of ["c", "s", "first", "second", "x", "y"] as const)
        expect(row[key]).toBeCloseTo(q[key], 11)
      expect(linearExperiment.at(row.degrees).focus).toEqual([q.x, q.y, 0])
    }
  } finally {
    data.delete()
    model.delete()
  }
})
