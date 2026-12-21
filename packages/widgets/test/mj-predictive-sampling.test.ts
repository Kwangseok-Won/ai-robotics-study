import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { hingeXml } from "../src/mj-hinge-model"
import { rollJoint } from "../src/mj-predictive-sampling-model"

it("restarts each MuJoCo rollout but carries velocity across the command change", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(hingeXml("lqr-mpc"))
  const data = new mj.MjData(model)
  try {
    for (const [a, b] of [
      [-4, -1.2],
      [-2, -1],
      [0.6, 3.4],
      [-4, -1.2],
    ] as const) {
      const { angles, q1, q2 } = rollJoint(mj, { model, data }, [a, b])
      expect(angles).toHaveLength(201)
      expect(q1).toBe(angles[100])
      expect(q2).toBe(angles[200])
      for (const [i, q] of angles.entries()) {
        const t = i / 100
        const ramp = (s: number) => s - (1 - Math.exp(-4 * s)) / 4
        const expected = 4 + a * ramp(t) + (b - a) * ramp(Math.max(0, t - 1))
        expect(q).toBeCloseTo(expected, 7)
      }
      expect(data.time).toBeCloseTo(2, 10)
    }
  } finally {
    data.delete()
    model.delete()
  }
})
