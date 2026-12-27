import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { cartSolution } from "@workspace/kinematics/differential-equations"
import {
  dragCartXml,
  dragTrajectory,
  sampleSeconds,
} from "../src/mj-differential-equations-model"
import { differentialEquationsExperiment } from "../src/spatial-differential-equations"

it("measures viscous drag and acceleration from MuJoCo on either side of equilibrium", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(dragCartXml)
  const data = new mj.MjData(model)
  try {
    expect(model.opt.timestep).toBe(sampleSeconds)
    for (const v0 of [0, 2, 4]) {
      const frames = dragTrajectory(mj, { model, data }, v0)
      expect(frames).toHaveLength(41)
      expect(frames[0]).toMatchObject({ t: 0, x: 0, v: v0, a: 2 - v0 })
      expect(data.time).toBeCloseTo(2, 12)
      for (const f of frames) {
        expect(f.drive).toBe(4)
        expect(f.drag).toBeCloseTo(-2 * f.v, 12)
        expect(2 * f.a).toBeCloseTo(f.drive + f.drag, 12)
        expect(f.x).toBeCloseTo(f.exact.x, 7)
        expect(f.v).toBeCloseTo(f.exact.v, 7)
        expect(Math.sign(f.a)).toBe(Math.sign(2 - v0))
      }
      if (v0 === 0) {
        expect(frames[20]!.v).toBeCloseTo(1.26424108, 8)
        expect(frames[20]!.exact.v).toBeCloseTo(1.26424112, 8)
      }
    }
  } finally {
    data.delete()
    model.delete()
  }
})

it("keeps the carts on parallel tracks and scales all arrows by the same time", () => {
  const { at, min, max, step } = differentialEquationsExperiment
  for (let k = 0; k <= (max - min) / step; k++) {
    const t = min + k * step
    const { center, radius, focus, dots, strokes } = at(t)
    expect(focus).toEqual([2 * t, 0, 0.28])
    expect(dots).toHaveLength(3)
    for (const [i, dot] of dots.entries()) {
      const { x, v } = cartSolution(t, 2 * i)
      expect(dot.at).toEqual([x, 1.25 * (1 - i), 0.28])
      const arrow = strokes.find(
        (s) => s.kind === "arrow" && s.points[0] === dot.at
      )
      if (v > 0) expect(arrow?.points[1]![0]).toBeCloseTo(x + 0.4 * v, 12)
      else expect(arrow).toBeUndefined()
    }
    for (const p of strokes.flatMap((s) => s.points)) {
      expect(Math.hypot(...p.map((c, i) => c - center[i]!))).toBeLessThan(
        radius
      )
    }
  }
  expect(at(0.5).focus[0] - at(0).focus[0]).toBe(at(0).radius / 4)
  expect(at(2).result).toContain("2.271 m, 1.729 m/s")
  expect(at(2).result).toContain("5.729 m, 2.271 m/s")
})
