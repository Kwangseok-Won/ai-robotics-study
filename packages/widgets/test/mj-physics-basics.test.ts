import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"

import { brakingCart } from "@workspace/kinematics/physics-basics"
import {
  brakingXml,
  runBraking,
  sampleInterval,
} from "../src/mj-physics-basics-model"
import { brakingExperiment } from "../src/spatial-physics-basics"

const mj = await loadMujoco()
it.each([2, 4] as const)(
  "compares the slide joints at %d m/s to independent braking and coasting distances",
  (speed) => {
    const model = mj.MjModel.from_xml_string(brakingXml)
    const data = new mj.MjData(model)
    try {
      const frames = runBraking(mj, { model, data }, speed)
      for (const [i, r] of frames.entries()) {
        const t = i * sampleInterval
        const immediate = brakingCart(speed, 2, Math.min(1, t / speed))
        const delayed = brakingCart(speed, 2, Math.max(0, (t - 0.5) / speed))
        expect(r.time).toBeCloseTo(t, 12)
        expect(r.x).toBeCloseTo(immediate.x, 10)
        expect(r.v).toBeCloseTo(immediate.v, 10)
        expect(r.delayedX).toBeCloseTo(speed * Math.min(t, 0.5) + delayed.x, 10)
        expect(r.delayedV).toBeCloseTo(delayed.v, 10)
      }
      expect(frames[4]?.delayedX).toBeCloseTo(speed / 2, 12)
      expect(frames.at(-1)?.x).toBeCloseTo(speed === 2 ? 2 : 8, 12)
      expect(frames.at(-1)?.delayedX).toBeCloseTo(speed === 2 ? 3 : 10, 12)
      expect(frames.at(-1)?.time).toBe(speed + 0.5)
      expect(frames.at(-1)?.delayedV).toBeCloseTo(0, 12)
    } finally {
      data.delete()
      model.delete()
    }
  }
)

it("uses the same spatial reference to compare two intervals and hides the arrows at rest", () => {
  const at = brakingExperiment.at
  expect(at(0).focus[0]).toBe(0)
  expect(at(1).focus[0]).toBe(1.5)
  expect(at(2).focus[0]).toBe(2)
  expect(at(1).radius / 4).toBe(0.6)
  const arrows = at(1).strokes.filter((s) => s.kind === "arrow")
  expect(arrows.map((s) => s.points[1]![0])).toEqual([2, 0.9])
  expect(at(2).strokes.some((s) => s.kind === "arrow")).toBe(false)
})
