import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { staticsTrials } from "../src/mj-arm-statics"
import { urdfXml } from "../src/mj-urdf-model"

it("balances a pen reaction at the URDF tip in every statics trial", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(urdfXml)
  const data = new mj.MjData(model)
  try {
    const rows = staticsTrials(mj, { model, data })
    const expected = [
      [1.4, -1.6],
      [2.4, -0.6],
      [3, 0],
      [0, 0],
    ]
    expect(rows.map(({ b, fx, fy, m }) => [b, fx, fy, m])).toEqual([
      [90, 2, 3, 0],
      [90, 2, 3, 1],
      [90, 0, 3, 0],
      [0, 2, 0, 0],
    ])
    const arm = mj.mj_name2id(model, mj.mjtObj.mjOBJ_BODY.value, "forearm")
    expect(arm).toBeGreaterThan(0)
    for (const [i, { b, fx, fy, m, x, y, tau1, tau2 }] of rows.entries()) {
      expect([tau1, tau2]).toEqual(
        expected[i]!.map((v) => expect.closeTo(v, 11))
      )
      // Independently apply the reaction to the forearm COM, accounting
      // for the moment arm from that COM to the pen, then add motor torque.
      mj.mj_resetData(model, data)
      data.qpos[1] = (b * Math.PI) / 180
      mj.mj_forward(model, data)
      const rx = x - data.xipos[3 * arm]!
      const ry = y - data.xipos[3 * arm + 1]!
      data.xfrc_applied.set(
        [-fx, -fy, 0, 0, 0, -m - rx * fy + ry * fx],
        6 * arm
      )
      data.qfrc_applied.set([tau1, tau2])
      mj.mj_forward(model, data)
      expect(data.qacc[0]).toBeCloseTo(0, 10)
      expect(data.qacc[1]).toBeCloseTo(0, 10)
    }
  } finally {
    data.delete()
    model.delete()
  }
})
