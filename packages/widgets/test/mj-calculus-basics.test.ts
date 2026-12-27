import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { calculusXml, compareEuler } from "../src/mj-calculus-basics-model"
import { calculusExperiment } from "../src/spatial-calculus-basics"

it("brackets the exact position with old- and new-velocity updates", async () => {
  const mj = await loadMujoco()
  for (const n of [4, 8, 16]) {
    const model = mj.MjModel.from_xml_string(calculusXml(n))
    const data = new mj.MjData(model)
    try {
      const frames = compareEuler(mj, { model, data })
      expect(frames).toHaveLength(n + 1)
      for (const f of frames) {
        expect(f.mjX).toBeCloseTo(f.x + (f.t * 2) / n, 11)
        expect((f.mjX + f.eulerX) / 2).toBeCloseTo(f.x, 11)
        expect(f.mjV).toBeCloseTo(f.v, 11)
      }
      expect(frames[n]!.mjX).toBeCloseTo(1 + 4 / n, 11)
    } finally {
      data.delete()
      model.delete()
    }
  }
})

it("keeps both passes on the same rail and reverses the velocity arrow", () => {
  const { at, step } = calculusExperiment
  for (let t = 0; t <= 2; t += step) {
    const { focus, strokes, center, radius } = at(t)
    const x = t * t - 2 * t + 1
    expect(focus).toEqual([x, 0, 0.1])
    expect(at(2 - t).focus).toEqual(focus)
    const arrow = strokes.find((s) => s.kind === "arrow")
    if (t === 1) expect(arrow).toBeUndefined()
    else expect(arrow?.points[1]![0]).toBeCloseTo(x + (t - 1) * 0.4)
    for (const p of strokes.flatMap((s) => s.points)) {
      expect(Math.hypot(...p.map((c, i) => c - center[i]!))).toBeLessThan(
        radius
      )
    }
  }
  expect(at(0.5).result).toContain("-1.00 m/s")
  expect(at(1.5).result).toContain(" 1.00 m/s")
})
