import loadMujoco from "@mujoco/mujoco"
import { afterAll, expect, it } from "vitest"
import reference from "../../kinematics/fixtures/policy-gradient.json"
import { deliver, deliveryXml, FRAME } from "../src/mj-policy-gradient-model"

const mj = await loadMujoco()
const model = mj.MjModel.from_xml_string(deliveryXml)
const data = new mj.MjData(model)
const run = (theta: number, draw: number, seconds: 1 | 0.2) =>
  deliver(mj, { model, data }, theta, draw, seconds)

afterAll(() => {
  data.delete()
  model.delete()
})

it("changes the first action for the middle draw only", () => {
  const { theta, thetaNew, pOld, pNew } = reference.policy
  for (const draw of [0.25, 0.55, 0.85]) {
    const before = run(theta, draw, 1)
    const after = run(thetaNew, draw, 1)
    expect(before.probability).toBeCloseTo(pOld, 12)
    expect(after.probability).toBeCloseTo(pNew, 12)
    expect(before.upper).toBe(draw === 0.25)
    expect(after.upper).toBe(draw !== 0.85)
    expect(before.reward).toBe(draw === 0.25 ? reference.reward : 0)
    expect(after.reward).toBe(draw !== 0.85 ? reference.reward : 0)
  }
})

it("scores the measured position at the deadline even when the upper route is chosen", () => {
  const full = run(0.45, 0.55, 1),
    short = run(0.45, 0.55, 0.2)
  expect(full.upper && short.upper).toBe(true)
  expect((full.distance * 100).toFixed(2)).toBe("0.05")
  expect((short.distance * 100).toFixed(2)).toBe("50.59")
  expect(full.reward).toBe(4)
  expect(short.reward).toBe(0)
})

// A 1 kg carriage, k=100 N/m and c=20 Ns/m give this critically damped unit step.
const response = (t: number) =>
  t < 0 ? 0 : 1 - (1 + 10 * t) * Math.exp(-10 * t)
it.each([1, 0.2] as const)(
  "matches both analytic servo trajectories with %s s per leg",
  (seconds) => {
    for (const draw of [0.25, 0.55, 0.85]) {
      const { frames, upper } = run(0, draw, seconds)
      expect(frames).toHaveLength((2 * seconds) / FRAME + 1)
      for (const [i, { x, y, time }] of frames.entries()) {
        expect(time).toBeCloseTo(i * FRAME, 11)
        expect(x).toBeCloseTo(response(time) + response(time - seconds), 6)
        expect(y).toBeCloseTo((upper ? 1 : -1) * response(time), 6)
      }
    }
  }
)
