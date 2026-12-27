import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import reference from "../../kinematics/fixtures/jacobian-lab.json"
import {
  inverseSweep,
  rodMotion,
  rodXml,
  torqueRow,
} from "../src/mj-inverse-model"

const mj = await loadMujoco()

it.each([-2, 0, 2])(
  "recovers the requested %d rad/s² from the torque on the pinned rod",
  (alpha) => {
    const model = mj.MjModel.from_xml_string(rodXml)
    const data = new mj.MjData(model)
    try {
      const samples = inverseSweep(mj, { model, data }, alpha)
      expect(samples).toHaveLength(181)
      for (const [degrees, sample] of samples.entries()) {
        const q = (degrees * Math.PI) / 180
        const gravity = 14.7 * Math.cos(q)
        const expected = [
          degrees,
          gravity + alpha,
          0.5 * Math.cos(q),
          gravity,
          alpha,
        ]
        expect(sample.y).toBeCloseTo(0.5 * Math.sin(q), 12)
        expect(torqueRow(sample)).toHaveLength(expected.length)
        torqueRow(sample).forEach((value, column) => {
          expect(value).toBeCloseTo(expected[column]!, 11)
        })
      }
      const cases = reference.rods.filter((row) => row.alpha === alpha)
      expect(cases).toHaveLength(5)
      for (const row of cases)
        expect(samples[row.degrees]!.torque).toBeCloseTo(row.torque, 11)
    } finally {
      data.delete()
      model.delete()
    }
  }
)

it("computes the horizontal shoulder moment in the three-mass example", () => {
  expect(9.8 * (4 * 0.1 + 3 * 0.3 + 1 * 0.42)).toBeCloseTo(16.856, 10)
})

it("steps the free, constant and updated torque trials from the selected pose", () => {
  const model = mj.MjModel.from_xml_string(rodXml)
  const data = new mj.MjData(model)
  const sim = { model, data }
  try {
    const flat = inverseSweep(mj, sim, 0)[0]!
    const released = rodMotion(mj, sim, flat, "free")
    expect(released.at(-1)!.q).toBeLessThan(-Math.PI / 2)
    for (const f of released)
      expect(f.omega ** 2 / 2 + 14.7 * Math.sin(f.q)).toBeCloseTo(0, 6)
    expect(rodMotion(mj, sim, flat, "hold").at(-1)!.q).toBeCloseTo(0, 10)
    const raised = inverseSweep(mj, sim, 2)[60]!
    const held = rodMotion(mj, sim, raised, "hold")
    const adjusted = rodMotion(mj, sim, raised, "update")
    expect(held.at(-1)!.q).toBeGreaterThan(held.at(-1)!.goal)
    expect(adjusted).toHaveLength(81)
    expect(adjusted.at(-1)!.time).toBeCloseTo(0.8)
    for (const f of adjusted) {
      expect(f.goal).toBeCloseTo(Math.PI / 3 + f.time ** 2, 10)
      expect(Math.abs(f.q - f.goal)).toBeLessThan(0.004)
      expect(f.torque).toBeCloseTo(2 + 14.7 * Math.cos(f.q), 10)
    }
  } finally {
    data.delete()
    model.delete()
  }
})
