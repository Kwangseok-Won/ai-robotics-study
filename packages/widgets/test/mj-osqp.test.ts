import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { beforeAll, expect, it } from "vitest"
import { hingeXml } from "../src/mj-hinge-model"
import { trackPlan } from "../src/mj-osqp-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

it.each(["qp", "clip"] as const)(
  "holds the %s plan across both intervals without resetting the rotor",
  (plan) => {
    const model = mj.MjModel.from_xml_string(hingeXml("lqr-mpc"))
    const data = new mj.MjData(model)
    try {
      const frames = trackPlan(mj, { model, data }, plan)
      expect(frames).toHaveLength(201)
      expect(data.time).toBeCloseTo(2, 12)

      // Solve dv/dt = 4(u - v) exactly on each interval. Integrating once
      // gives angle = ideal - v / 4 because the rotor starts at rest.
      const b = plan === "qp" ? -1.25 : -1
      for (const [i, frame] of frames.entries()) {
        const time = i / 100
        const first = Math.min(time, 1)
        const second = time - first
        const v1 = -1.5 * (1 - Math.exp(-4 * first))
        const v = b + (v1 - b) * Math.exp(-4 * second)
        const ideal = 4 - 1.5 * first + b * second
        expect(frame.time).toBe(time)
        expect(frame.command).toBe(time < 1 ? -1.5 : time < 2 ? b : null)
        expect(frame.ideal).toBeCloseTo(ideal, 11)
        expect(frame.angle).toBeCloseTo(ideal - v / 4, 7)
        expect(frame.speed).toBeCloseTo(v, 7)
      }
      expect(frames[100]!.angle.toFixed(3)).toBe("2.868")
      expect(frames[200]!.angle.toFixed(3)).toBe(
        plan === "qp" ? "1.564" : "1.752"
      )
    } finally {
      data.delete()
      model.delete()
    }
  }
)
