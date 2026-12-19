import loadMujoco from "@mujoco/mujoco"
import { it, expect } from "vitest"
import reference from "../../kinematics/fixtures/friction.json"
import { blockXml, frictionRow, pullBlock } from "../src/mj-friction-model"

it("compares a sliding block with the Octave Coulomb reference and respects the threshold", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(blockXml)
  const data = new mj.MjData(model)
  try {
    const simulate = (p: number, mu: number) =>
      pullBlock(mj, { model, data }, p, mu)
    const result = simulate(6, 0.5)
    const example = reference.coulomb.find(
      (row) => row.demand === 6 && row.muS === 0.5 && row.muK === 0.5
    )!
    expect(result.law.net).toBe(example.net)
    expect(result.samples.at(-1)).toMatchObject({ time: 1, ideal: 0.5 })
    // Native MuJoCo 4.2.0, after 150 settling steps and 500 steps under load.
    expect(result.samples.at(-1)!.distance).toBeCloseTo(0.50076772, 6)
    const rows = result.samples.map(frictionRow)
    expect(rows).toHaveLength(51)
    const peak = rows.reduce((a, b) => (a[1]! >= b[1]! ? a : b))
    expect(peak[0]).toBe(0.92)
    expect(peak[1]).toBeCloseTo(0.88, 2)
    expect(rows[50]).toEqual([
      1,
      expect.closeTo(0.76772, 4),
      expect.closeTo(0.50076772, 6),
      0.5,
    ])
    expect(simulate(5, 0.5).samples.at(-1)!.distance).toBeCloseTo(0.00129171, 6)
    for (const p of [3, 5, 6]) {
      for (let i = 2; i <= 8; i++) {
        const { law, samples } = simulate(p, i / 10)
        expect(law.sticks).toBe(p <= i)
        expect(samples[0]!.distance).toBe(0)
        const error = samples.map((s) => Math.abs(s.distance - s.ideal))
        expect(Math.max(...error)).toBeLessThan(law.sticks ? 0.002 : 0.008)
      }
    }
    expect(simulate(6, 0.5)).toEqual(result)
  } finally {
    data.delete()
    model.delete()
  }
})
