import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { laserOrigin } from "@workspace/kinematics/rviz-gazebo"
import { beforeAll, expect, it } from "vitest"
import reference from "../../kinematics/fixtures/rviz-gazebo.json"
import { wallScan, xml } from "../src/mj-rviz-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

const close = (value: number) => expect.closeTo(value, 10)

it("measures all five laser ranges and world coordinates at the reference poses", () => {
  const model = mj.MjModel.from_xml_string(xml)
  const data = new mj.MjData(model)
  try {
    for (const baseX of [0.5, 1, 2, 3]) {
      const { rows } = wallScan(mj, { model, data }, baseX)
      const rays = reference.filter((ray) => ray.baseX === baseX)
      expect(rows).toHaveLength(5)
      expect(rows).toEqual(
        rays.map(({ angleDeg, range, correct }) =>
          [angleDeg, range, range, ...correct].map(close)
        )
      )
    }
  } finally {
    data.delete()
    model.delete()
  }
})

it("keeps every slider position stationary and agrees with the geometric wall intersection", () => {
  const model = mj.MjModel.from_xml_string(xml)
  const data = new mj.MjData(model)
  try {
    for (let i = 10; i <= 60; i++) {
      const baseX = i / 20
      const { readings, origin } = wallScan(mj, { model, data }, baseX)
      expect(origin).toEqual(laserOrigin(baseX).map(close))
      expect(data.qvel[0]).toBe(0)
      for (const { expected, range, hit } of readings) {
        expect(range).toBeCloseTo(expected.range, 10)
        expect(hit).toEqual(expected.world.map(close))
      }
    }
  } finally {
    data.delete()
    model.delete()
  }
})

it("changes the measured return independently when only the MuJoCo wall moves", () => {
  const model = mj.MjModel.from_xml_string(
    xml.replace("4.05 1 0.75", "4.55 1 0.75")
  )
  const data = new mj.MjData(model)
  try {
    const { rows } = wallScan(mj, { model, data }, 1)
    expect(rows[2]).toEqual([0, 3.25, 2.75, 4.5, 1, 0.4].map(close))
  } finally {
    data.delete()
    model.delete()
  }
})
