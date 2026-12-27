import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { manipulabilitySweep } from "../src/mj-manipulability"
import { urdfXml } from "../src/mj-urdf-model"

it("collapses the tip velocity parallelogram at both straight and folded poses", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(urdfXml)
  const data = new mj.MjData(model)
  try {
    const rows = manipulabilitySweep(mj, { model, data })
    expect(rows.map((r) => r.angle)).toEqual([0, 30, 45, 90, 135, 180])
    expect(rows.map((r) => r.rank)).toEqual([1, 2, 2, 2, 2, 1])
    expect(rows.map((r) => r.area.toFixed(4))).toEqual([
      "0.0000",
      "0.4000",
      "0.5657",
      "0.8000",
      "0.5657",
      "0.0000",
    ])
    for (const { a, b, area, angle } of rows) {
      // With J1 at zero the displacements from J1 and J2 to the tip differ by (1,0).
      const t = (angle * Math.PI) / 180
      const dx = -0.8 * Math.sin(t)
      const dy = 0.8 * Math.cos(t)
      const close = (v: number) => expect.closeTo(v, 11)
      expect(a).toEqual([dx, 1 + dy].map(close))
      expect(b).toEqual([dx, dy].map(close))
      expect(area).toBeCloseTo(0.8 * Math.abs(Math.sin(t)), 11)
    }
    expect(data.time).toBe(0)
  } finally {
    data.delete()
    model.delete()
  }
})
