import loadMujoco from "@mujoco/mujoco"
import { twinFrame } from "@workspace/kinematics/robot-digital-twin"
import { expect, it } from "vitest"
import { routeSweep, xml } from "../src/mj-twin-model"

it("matches both chart axes and the velocity at every simulated inspection time", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(xml)
  const data = new mj.MjData(model)
  try {
    const sweep = routeSweep(mj, { model, data })
    expect(sweep.readings).toHaveLength(41)
    const close = (value: number) => expect.closeTo(value, 11)
    for (const [time, point] of sweep.readings.entries()) {
      const { east, north } = twinFrame(time)
      const angle = (time * Math.PI) / 20
      const ve = Math.PI * Math.cos(angle)
      const vn = Math.PI * Math.sin(angle)
      expect(point).toEqual({
        time,
        east: close(east),
        north: close(north),
        ve: close(ve),
        vn: close(vn),
        speed: close(Math.PI),
      })
      expect(sweep.east[time]).toEqual(
        [time, east, north, ve, vn, Math.PI].map(close)
      )
      expect(sweep.north[time]).toEqual(
        [time, north, east, ve, vn, Math.PI].map(close)
      )
    }
    expect(sweep.east[10]).toEqual([10, 20, 20, 0, Math.PI, Math.PI].map(close))
    expect(sweep.north[20]).toEqual(
      [20, 40, 0, -Math.PI, 0, Math.PI].map(close)
    )
    expect(data.time).toBe(0)
  } finally {
    data.delete()
    model.delete()
  }
})
