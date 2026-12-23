import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import {
  drivenRotors,
  modes,
  rotorMatrix,
} from "@workspace/kinematics/vibration"
import { beforeAll, describe, expect, it } from "vitest"
import {
  FAST_HALF,
  INERTIA,
  LAST,
  SAMPLE_SECONDS,
  SLOW_HALF,
  STIFFNESS,
  TARGET,
  plans,
  runShaft,
  shaftRow,
  shaftXml,
  toolRange,
  type Plan,
} from "../src/mj-vibration-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

function run(plan: Plan) {
  const model = mj.MjModel.from_xml_string(shaftXml)
  const data = new mj.MjData(model)
  try {
    const samples = runShaft(mj, { model, data }, plan)
    return { samples, ...toolRange(samples, plan) }
  } finally {
    data.delete()
    model.delete()
  }
}
const A = rotorMatrix(STIFFNESS, INERTIA)

describe("two rotors behind an elastic gear in MuJoCo", () => {
  it("records three seconds and splits the command into equal parts", () => {
    const { samples } = run("four")
    expect(samples).toHaveLength(LAST + 1)
    expect(SAMPLE_SECONDS).toBeCloseTo(0.01, 12)
    expect(samples[LAST]!.time).toBeCloseTo(3, 9)
    expect(samples[LAST]!.command).toBeCloseTo(TARGET, 9)
    expect(shaftRow(samples[30]!)).toEqual([
      samples[30]!.time,
      samples[30]!.tool,
      samples[30]!.arm,
      samples[30]!.command,
    ])
    expect(samples[30]!.command).toBe(30)
    expect(samples[60]!.command).toBe(45)
    for (const parts of Object.values(plans))
      expect(parts.reduce((sum, part) => sum + part.share, 0)).toBe(1)
  })

  it("uses the half periods of the two modes of the module", () => {
    const { omegas } = modes(A)
    expect(Math.PI / omegas[0]).toBeCloseTo(SLOW_HALF, 3)
    expect(Math.PI / omegas[1]).toBeCloseTo(FAST_HALF, 3)
  })

  it.each(["once", "twice", "four"] as const)(
    "follows the formula of the module for the plan %s",
    (plan) => {
      const { samples } = run(plan)
      for (const { time, arm, tool } of samples) {
        const [x1, x2] = drivenRotors(A, plans[plan], time)
        // The explicit steps of 1 ms let the simulation drift by a fraction of a degree.
        expect(Math.abs(arm - TARGET * x1)).toBeLessThan(0.6)
        expect(Math.abs(tool - TARGET * x2)).toBeLessThan(0.6)
      }
    }
  )

  it("shows the numbers that the lesson quotes", () => {
    const text = (plan: Plan) => {
      const { low, high } = run(plan)
      return `${low.toFixed(1)} ${high.toFixed(1)}`
    }
    expect(text("once")).toBe("-19.1 140.0")
    expect(text("twice")).toBe("54.1 65.9")
    expect(text("four")).toBe("59.9 60.1")
  })
})
