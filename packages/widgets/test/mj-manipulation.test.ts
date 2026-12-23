import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { beforeAll, describe, expect, it } from "vitest"
import { LAST, carriedXml, carryBlock } from "../src/mj-manipulation-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

function run(acceleration: number, mu: number) {
  const model = mj.MjModel.from_xml_string(carriedXml)
  const data = new mj.MjData(model)
  try {
    const { law, samples } = carryBlock(mj, { model, data }, acceleration, mu)
    const end = samples[LAST]!
    return { law, samples, end, tilt: (end.angle * 180) / Math.PI }
  } finally {
    data.delete()
    model.delete()
  }
}

/** Two digits, as in the table of the experiment. */
const shown = (values: { normal: number; friction: number; push: number }) =>
  [values.normal, values.friction, values.push].map((v) =>
    v.toFixed(2).replace("-0.00", "0.00")
  )

describe("a block carried by a hand in MuJoCo", () => {
  it("keeps its place at 2 g with the forces of equation (12.33)", () => {
    const { law, samples, end, tilt } = run(2, 1)
    expect(shown(law)).toEqual(["1.00", "0.50", "2.50"])
    expect(shown(end)).toEqual(["1.00", "0.49", "2.49"])
    expect(Math.abs(tilt).toFixed(1)).toBe("0.1")
    // The hand itself follows a t^2 / 2 and the block does not slide on it.
    expect(end.hand).toBeCloseTo(-0.5 * 2 * 9.81 * end.time ** 2, 2)
    for (const { x, y } of samples) expect(Math.hypot(x, y)).toBeLessThan(1e-3)
  })

  it("needs no friction at 3 g", () => {
    const { law, end, tilt } = run(3, 0)
    expect(law.holds).toBe(true)
    expect(shown(end)).toEqual(["1.00", "0.00", "3.00"])
    expect(Math.abs(tilt).toFixed(1)).toBe("0.0")
  })

  it("turns the block away at rest, where the law asks for too much friction", () => {
    const { law, end, tilt } = run(0, 1)
    expect(law.holds).toBe(false)
    expect(shown(law)).toEqual(["1.00", "1.50", "1.50"])
    expect(Math.abs(tilt).toFixed(1)).toBe("11.8")
    // The face on the finger has turned too, and the force lies in the cone about its normal.
    const lean = (Math.atan2(end.friction, end.normal) * 180) / Math.PI
    expect(lean).toBeGreaterThan(45)
    expect(lean + tilt).toBeLessThan(45)
  })

  it("turns the block the other way at 6 g", () => {
    const { law, tilt } = run(6, 1)
    expect(law.holds).toBe(false)
    expect(Math.sign(tilt)).toBe(-Math.sign(run(0, 1).tilt))
    expect(Math.abs(tilt).toFixed(1)).toBe("2.1")
  })
})
