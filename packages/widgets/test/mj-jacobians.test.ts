import loadMujoco from "@mujoco/mujoco"
import { twistJacobians } from "@workspace/kinematics/twist-jacobians"
import { expect, it } from "vitest"
import { jacobianTrials } from "../src/mj-jacobians"
import { urdfXml } from "../src/mj-urdf-model"

it("distinguishes the URDF tip Jacobian from the linear rows of the space Jacobian", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(urdfXml)
  const data = new mj.MjData(model)
  try {
    const close = (n: number) => expect.closeTo(n, 11)
    const rows = jacobianTrials(mj, { model, data })
    expect(rows.map((row) => [row.u, row.v])).toEqual([
      [1, 0],
      [0, 1],
      [1, -1],
    ])
    for (const { u, v, omega, velocity, spatial, tip } of rows) {
      const ref = twistJacobians(0, 90, u, v)
      expect(tip).toEqual([1, 0.8].map(close))
      expect(velocity).toEqual(ref.velocity.map(close))
      expect([omega, ...spatial]).toEqual(ref.vs.map(close))
      expect(
        Math.hypot(velocity[0] - spatial[0], velocity[1] - spatial[1])
      ).toBeCloseTo(Math.abs(omega) * Math.hypot(1, 0.8), 11)
    }
    expect(rows[0]!.spatial).toEqual([0, 0].map(close))
    expect(rows[1]!.spatial).toEqual([0, -1].map(close))
    expect(rows[2]!.velocity).toEqual([0, 1].map(close))
    expect(data.time).toBe(0)
  } finally {
    data.delete()
    model.delete()
  }
})
