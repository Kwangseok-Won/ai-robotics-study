import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { beforeAll, expect, it } from "vitest"
import reference from "../../kinematics/fixtures/spherical.json"
import { polarSweep, xml } from "../src/mj-spherical-model"
import type { Sim } from "../src/mj-shared"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

function withArm(test: (sim: Sim) => void) {
  const model = mj.MjModel.from_xml_string(xml)
  const data = new mj.MjData(model)
  try {
    test({ model, data })
    expect(data.time).toBe(0)
  } finally {
    data.delete()
    model.delete()
  }
}

const radians = (angle: number) => (angle * Math.PI) / 180
const close = (value: number) => expect.closeTo(value, 11)

it("matches the Octave Modern Robotics RRP poses and velocities, including simultaneous motion", () => {
  withArm(({ model, data }) => {
    expect(reference.length).toBeGreaterThan(0)
    for (const row of reference) {
      data.qpos.set([radians(row.thetaDeg), radians(row.phiDeg), row.rho])
      data.qvel.set([radians(row.dthetaDeg), radians(row.dphiDeg), row.drho])
      mj.mj_forward(model, data)
      expect(Array.from(data.site_xpos)).toEqual(row.point.map(close))
      expect(Array.from(data.sensordata)).toEqual(row.velocity.map(close))
    }
  })
})

it("the example has equal speeds above and below the equator, with its maximum at 90 degrees", () => {
  withArm((sim) => {
    const { readings } = polarSweep(mj, sim, 4, 60)
    const upper = readings[30]!
    const lower = readings[150]!
    expect(upper.tip).toEqual([1, Math.sqrt(3), 2 * Math.sqrt(3)].map(close))
    expect(lower.tip).toEqual([1, Math.sqrt(3), -2 * Math.sqrt(3)].map(close))
    expect(upper.velocity).toEqual(
      [(-Math.sqrt(3) * Math.PI) / 6, Math.PI / 6, 0].map(close)
    )
    for (const point of [upper, lower]) {
      expect(point.radius).toBeCloseTo(2, 12)
      expect(point.speed).toBeCloseTo(1.0472, 4)
    }
    const peak = readings.reduce((a, b) => (a.speed > b.speed ? a : b))
    expect(peak).toBe(readings[90])
    expect(peak.speed).toBeCloseTo(2.0944, 4)
    for (const pole of [0, 180])
      expect(readings[pole]!.speed).toBeCloseTo(0, 12)
  })
})

it.each([
  [0, 0],
  [1.2, -180],
  [4, 60],
  [5, 135],
  [5, 180],
])(
  "reports every chart sample in world axes at radius %d and azimuth %d",
  (rho, theta) => {
    withArm((sim) => {
      const { rows } = polarSweep(mj, sim, rho, theta)
      expect(rows).toHaveLength(181)
      for (const [phi, row] of rows.entries()) {
        const r = rho * Math.sin(radians(phi))
        const x = r * Math.cos(radians(theta))
        const y = r * Math.sin(radians(theta))
        const z = rho * Math.cos(radians(phi))
        const omega = Math.PI / 6
        expect(row).toEqual(
          [phi, r * omega, r, x, y, z, -y * omega, x * omega, 0].map(close)
        )
      }
    })
  }
)
