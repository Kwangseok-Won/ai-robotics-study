import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import {
  corridorXml,
  dockOptions,
  driveCorridor,
  frameInterval,
} from "../src/mj-ml-basics-model"
import { distanceExperiment } from "../src/spatial-ml-basics"

const mj = await loadMujoco()
it.each(dockOptions)(
  "measures the dock at %d independently of the frozen predictors",
  (dock) => {
    const model = mj.MjModel.from_xml_string(corridorXml)
    const data = new mj.MjData(model)
    try {
      const frames = driveCorridor(mj, { model, data }, dock)
      expect(frames).toHaveLength(81)
      for (const [i, f] of frames.entries()) {
        const x = -2 + i * frameInterval
        expect(f.time).toBeCloseTo(i * frameInterval, 11)
        expect(f.x).toBeCloseTo(x, 11)
        expect(f.line).toBe(1)
        expect(f.relu).toBeCloseTo(Math.abs(x), 11)
        expect(f.actual).toBeCloseTo(Math.abs(x - dock), 11)
        expect(f.relative).toBeCloseTo(f.actual, 11)
        if (dock === 0.5 && i % 5 === 0) {
          const pose = distanceExperiment.at(x)
          expect(pose.focus).toEqual([x, 0, 0])
          const values = [f.actual, f.line, f.relu]
          pose.strokes.slice(1).forEach(({ points }, j) => {
            const start = points[0]!
            const end = points[1]!
            expect(end[0] - start[0]).toBeCloseTo(values[j]!, 11)
            expect(end.slice(1)).toEqual(start.slice(1))
          })
          for (const p of [
            pose.focus,
            ...pose.dots.map((d) => d.at),
            ...pose.strokes.flatMap((s) => s.points),
          ]) {
            expect(
              Math.hypot(...p.map((v, j) => v - pose.center[j]!))
            ).toBeLessThan(pose.radius)
          }
        }
      }
      expect(driveCorridor(mj, { model, data }, dock)).toEqual(frames)
    } finally {
      data.delete()
      model.delete()
    }
  }
)

it("puts the Rapier reference at the moved dock and checks its detection boundary", () => {
  const { at, initial } = distanceExperiment
  const { radius } = at(initial)
  const dock = at(initial).focus[0]
  expect(dock).toBe(0.5)
  expect(at(-0.5).result).toBe("실제 1.00 m · 직선 1.00 m · ReLU 0.50 m")
  expect(at(1.25).focus[0] - dock).toBe(radius / 4)
})
