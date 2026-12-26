import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"

import { liftXml, runLift } from "../src/mj-machine-basics-model"
import { liftExperiment } from "../src/spatial-machine-basics"

const mj = await loadMujoco()

it("clamps actuator force and follows the resulting acceleration in MuJoCo", () => {
  const model = mj.MjModel.from_xml_string(liftXml)
  const data = new mj.MjData(model)
  try {
    for (const ratio of [4, 2, 6]) {
      const samples = runLift(mj, { model, data }, ratio)
      const v = 0.48 / ratio
      const a = ratio === 2 ? -3.81 : 0
      expect(samples).toHaveLength(61)
      for (const sample of samples) {
        const t = sample.ms / 1000
        expect(sample.force).toBeCloseTo(ratio === 2 ? 12 : 19.62, 9)
        expect(sample.acceleration).toBeCloseTo(a, 9)
        expect(sample.speed).toBeCloseTo(v + a * t, 9)
        expect(sample.rise).toBeCloseTo(1000 * (v * t + 0.5 * a * t * t), 9)
      }
      expect(samples.at(-1)!.speed).toBeCloseTo(ratio === 2 ? 0.0114 : v, 9)
      expect(samples.at(-1)!.rise).toBeCloseTo(
        ratio === 2 ? 7.542 : ratio === 4 ? 7.2 : 4.8,
        9
      )
    }
  } finally {
    data.delete()
    model.delete()
  }
})

it("winds the arc length but measures a shorter chord in the spatial view", () => {
  for (const input of [0, 180, 240, 270, 360, 720]) {
    const { focus, center, radius, dots } = liftExperiment.at(input)
    const radians = (input * Math.PI) / 720
    expect(Math.hypot(...focus)).toBeCloseTo(0.04, 10)
    const distance = Math.hypot(focus[0], focus[2] - 0.04)
    expect(distance).toBeCloseTo(0.08 * Math.sin(radians / 2), 10)
    expect(dots.find((d) => d.kind === "box")?.at[2]).toBeCloseTo(
      -0.18 + 0.04 * radians,
      10
    )
    expect(Math.hypot(focus[0], focus[2] - center[2])).toBeLessThan(radius)
    if (input === 180) expect(distance).toBeCloseTo(0.03061, 5)
    if (input === 270) expect(distance).toBeCloseTo(0.04445, 5)
    if (input === 360) expect(distance).toBeCloseTo(0.05657, 5)
  }
  expect(liftExperiment.at(360).focus[0]).toBeCloseTo(-0.04)
})
