import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { measureWall, rangeXml } from "../src/mj-probability-basics-model"
import { probabilityExperiment } from "../src/spatial-probability-basics"

const mj = await loadMujoco()
it.each([false, true])(
  "reads the ray before injecting the four errors, moving = %s",
  (moving) => {
    const model = mj.MjModel.from_xml_string(rangeXml)
    const data = new mj.MjData(model)
    try {
      const frames = measureWall(mj, { model, data }, moving)
      expect(frames).toHaveLength(4)
      for (const [i, f] of frames.entries()) {
        const distance = 100 - (moving ? 10 * i : 0)
        const measured = moving ? [98, 90, 80, 72] : [98, 100, 100, 102]
        expect(f.time).toBeCloseTo(i, 10)
        expect(f.distance).toBeCloseTo(distance, 10)
        expect(f.measured).toBeCloseTo(measured[i]!, 10)
        expect(f.error).toBe(measured[i]! - distance)
        expect(f.mean).toBeCloseTo(
          measured.slice(0, i + 1).reduce((a, b) => a + b) / (i + 1),
          10
        )
      }
      expect(frames.at(-1)!.mean).toBeCloseTo(moving ? 85 : 100, 10)
      expect(measureWall(mj, { model, data }, moving)).toEqual(frames)
    } finally {
      data.delete()
      model.delete()
    }
  }
)

it("preserves spread across the Rapier boundary at 2 cm", () => {
  const { at, initial, min, max } = probabilityExperiment
  const origin = at(initial).focus[0]
  expect(origin).toBe(1)
  for (let b = min; b <= max; b++) {
    const frame = at(b)
    expect(frame.focus).toEqual([(100 + b) / 100, 0, 0])
    expect(frame.result).toContain(`평균 ${100 + b} cm · 분산 2 cm²`)
    expect(frame.dots.map(({ at }) => at[0])).toEqual(
      [98, 100, 100, 102].map((v) => (v + b) / 100)
    )
    for (const [x, y, z] of [
      ...frame.dots.map((d) => d.at),
      ...frame.strokes.flatMap((s) => s.points),
    ]) {
      expect(Math.hypot(x - origin, y, z)).toBeLessThan(frame.radius)
    }
  }
  expect(at(2).focus[0] - origin).toBeCloseTo(at(2).radius / 4, 12)
  expect(at(3).focus[0] - origin).toBeGreaterThan(at(3).radius / 4)
})
