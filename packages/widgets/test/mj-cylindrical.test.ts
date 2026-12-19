import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { beforeAll, expect, it } from "vitest"
import fixtures from "../../kinematics/fixtures/cylindrical.json"
import { radiusSweep, xml } from "../src/mj-cylindrical-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

function sweep(angle: number, height: number) {
  const model = mj.MjModel.from_xml_string(xml)
  const data = new mj.MjData(model)
  try {
    const result = radiusSweep(mj, { model, data }, angle, height)
    expect(data.time).toBe(0)
    return result
  } finally {
    data.delete()
    model.delete()
  }
}

it("matches the Modern Robotics forward kinematics and point velocities from Octave", () => {
  const cases = fixtures.filter(
    (row) => row.dr === 0 && row.degPerSec === 30 && row.dz === 0
  )
  expect(cases.length).toBeGreaterThan(0)
  for (const { r, deg, z, point, velocity } of cases) {
    const reading = sweep(deg, z).readings[r * 10]!
    expect(reading.tip).toEqual(point.map((v) => expect.closeTo(v, 11)))
    expect(reading.velocity).toEqual(velocity.map((v) => expect.closeTo(v, 11)))
  }
})

it("doubles the speed from the worked example when the radius doubles", () => {
  const { readings } = sweep(60, 1.5)
  const point = readings[20]!
  expect(point.tip).toEqual([
    expect.closeTo(1, 12),
    expect.closeTo(Math.sqrt(3), 12),
    1.5,
  ])
  expect(point.velocity).toEqual([
    expect.closeTo(-0.9069, 4),
    expect.closeTo(0.5236, 4),
    expect.closeTo(0, 12),
  ])
  expect(point.speed).toBeCloseTo(1.0472, 4)
  expect(readings[40]!.speed).toBeCloseTo(2.0944, 4)
})

it.each([
  [0, -2],
  [90, 1.5],
  [-135, -1.5],
  [180, 2],
  [-180, 0],
])(
  "resolves position and tangential velocity in world axes at %d degrees, z = %d",
  (angle, height) => {
    const { rows, readings } = sweep(angle, height)
    const theta = (angle * Math.PI) / 180
    expect(rows).toHaveLength(41)
    for (const [step, row] of rows.entries()) {
      const r = step / 10
      const x = r * Math.cos(theta)
      const y = r * Math.sin(theta)
      const omega = Math.PI / 6
      expect(row).toEqual(
        [r, r * omega, x, y, height, -y * omega, x * omega, 0].map((value) =>
          expect.closeTo(value, 11)
        )
      )
    }
    const axis = readings[0]!
    expect(axis.tip).toEqual([expect.closeTo(0), expect.closeTo(0), height])
    expect(axis.speed).toBeCloseTo(0, 12)
  }
)
