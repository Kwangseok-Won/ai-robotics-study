import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import {
  lengthAfter,
  type StepRule,
} from "@workspace/kinematics/small-rotations"
import { beforeAll, describe, expect, it } from "vitest"
import {
  LAST,
  RATE,
  SAMPLE_SECONDS,
  gyroRow,
  gyroXml,
  readGyro,
} from "../src/mj-gyro-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

const DEG = Math.PI / 180
/** Two digits as the experiment shows them, without "-0.00". */
const shown = (value: number) => value.toFixed(2).replace("-0.00", "0.00")

function run(hertz: 100 | 1000, rule: StepRule, bias = 0) {
  const model = mj.MjModel.from_xml_string(gyroXml)
  const data = new mj.MjData(model)
  try {
    const samples = readGyro(mj, { model, data }, hertz, rule, bias * DEG)
    const [time, length, error, angle, reading] = gyroRow(samples[LAST]!) as [
      number,
      number,
      number,
      number,
      number,
    ]
    return { samples, time, length, error, angle, reading }
  } finally {
    data.delete()
    model.delete()
  }
}

describe("a gyro on a turning disk in MuJoCo", () => {
  it("turns the disk by 900 degrees in ten seconds and reads 90 degrees per second", () => {
    const { samples, time, angle, reading } = run(100, "exact")
    expect(samples).toHaveLength(LAST + 1)
    expect(SAMPLE_SECONDS).toBeCloseTo(0.05, 12)
    expect(time).toBeCloseTo(10, 9)
    expect(angle).toBeCloseTo(900, 6)
    expect(reading).toBeCloseTo(90, 9)
    for (const sample of samples)
      expect(sample.angle).toBeCloseTo(RATE * sample.time, 8)
  })

  it("lets the arrow of the simple step grow as the module predicts", () => {
    const slow = run(100, "simple")
    expect(slow.length).toBeCloseTo(lengthAfter(RATE / 100, 1000), 9)
    const fast = run(1000, "simple")
    expect(fast.length).toBeCloseTo(lengthAfter(RATE / 1000, 10000), 9)
  })

  it("gives the numbers that the lesson quotes", () => {
    const slow = run(100, "simple")
    expect(slow.length.toFixed(4)).toBe("1.1313")
    expect(shown(slow.error)).toBe("-0.07")
    // After 3 seconds, the moment of the second step of the exercise.
    const early = gyroRow(slow.samples[60]!)
    expect(early[0]).toBeCloseTo(3, 9)
    expect(early[1]!.toFixed(4)).toBe("1.0377")
    const fast = run(1000, "simple")
    expect(fast.length.toFixed(4)).toBe("1.0124")
    expect(shown(fast.error)).toBe("0.00")
    const exact = run(100, "exact")
    expect(exact.length.toFixed(4)).toBe("1.0000")
    expect(shown(exact.error)).toBe("0.00")
    const biased = run(100, "exact", 0.5)
    expect(biased.length.toFixed(4)).toBe("1.0000")
    expect(shown(biased.error)).toBe("5.00")
    expect(biased.reading.toFixed(1)).toBe("90.5")
    const both = run(100, "simple", 0.5)
    expect(both.length.toFixed(4)).toBe("1.1328")
    expect(shown(both.error)).toBe("4.92")
  })
})
