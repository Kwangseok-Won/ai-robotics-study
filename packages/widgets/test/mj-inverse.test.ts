import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import reference from "../../kinematics/fixtures/jacobian-lab.json"
import { inverseSweep, rodXml, torqueRow } from "../src/mj-inverse-model"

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
