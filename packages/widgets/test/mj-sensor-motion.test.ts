import loadMujoco from "@mujoco/mujoco"
import { beforeAll, expect, it } from "vitest"
import {
  sensorMotion,
  sensorMotionModels,
  type SensorLesson,
} from "../src/mj-sensor-motion-model"

let mj: Awaited<ReturnType<typeof loadMujoco>>
beforeAll(async () => {
  mj = await loadMujoco()
})
it.each(Object.keys(sensorMotionModels) as SensorLesson[])(
  "steps the %s sensors through one second of physical motion",
  (lesson) => {
    const model = mj.MjModel.from_xml_string(sensorMotionModels[lesson])
    const data = new mj.MjData(model)
    try {
      const frames = sensorMotion(mj, { model, data }, lesson)
      expect(frames).toHaveLength(101)
      expect(frames.at(-1)).not.toEqual(frames[0])
      for (const [i, p] of frames.entries()) {
        const t = i / 100
        expect(p.time).toBeCloseTo(t, 10)
        expect(p.kind).toBe(lesson)
        switch (p.kind) {
          case "robot-vision": {
            // Semi-implicit Euler uses the velocity at the end of each step.
            const h = model.opt.timestep
            const z = 0.5 + 4.905 * t * (1 - t - h)
            expect(p.x).toBeCloseTo(2 + 2 * t, 9)
            expect(p.z).toBeCloseTo(z, 9)
            expect(p.u).toBeCloseTo(320 - 125 / p.x, 5)
            expect(p.v).toBeCloseTo(240 + (500 * (0.8 - z)) / p.x, 5)
            break
          }
          case "orb-slam":
            expect(p.baseline).toBeCloseTo(0.24 * t, 10)
            expect(p.u).toBeCloseTo(360 - 24 * t, 5)
            if (i === 0) expect(p.depth).toBeNull()
            else expect(p.depth).toBeCloseTo(4, 6)
            break
          case "polar-coordinates": {
            const angle = ((t - 0.5) * Math.PI) / 3
            const x = 1.5 * Math.abs(Math.tan(angle)) < 0.5 ? 1.5 : 3
            expect(p.angle).toBeCloseTo(t * 60 - 30, 8)
            expect(p.x).toBeCloseTo(x, 9)
            expect(p.y).toBeCloseTo(x * Math.tan(angle), 8)
            expect(p.distance).toBeCloseTo(x / Math.cos(angle), 8)
            break
          }
          case "norm-softmax": {
            const y = -1.2 + 2.4 * t
            expect(p.boxY).toBeCloseTo(y, 9)
            expect(p.distance).toBeCloseTo(Math.abs(y) < 0.5 ? 1.5 : 3, 9)
            expect(p.probability).toBeCloseTo(Math.abs(y) < 0.5 ? 0.7 : 0.3, 9)
            break
          }
          case "hand-eye-calibration":
            expect(p.offset).toBeCloseTo(0.1, 10)
            expect(Math.hypot(p.x, p.z)).toBeCloseTo(0.1, 10)
            expect(p.travel).toBeCloseTo(0.1 * t, 10)
            if (i === 10) expect(p.z).toBeLessThan(-0.05)
            break
          case "rviz-gazebo":
            expect(p.sensor).toBeCloseTo(1.25 + 2 * t, 10)
            p.rays.forEach((beam, j) => {
              const angle = ((j - 2) * Math.PI) / 12
              expect(beam.x).toBeCloseTo(4, 9)
              expect(beam.y).toBeCloseTo((4 - p.sensor) * Math.tan(angle), 9)
              expect(beam.range).toBeCloseTo(
                (4 - p.sensor) / Math.cos(angle),
                9
              )
            })
            break
          case "tf-frames":
            expect(p.sensor).toBeCloseTo(1.25 + t, 9)
            expect(p.range).toBeCloseTo(2.75 - t, 9)
            expect(p.live).toBeCloseTo(4, 9)
            expect(p.stale).toBeCloseTo(4 + t, 9)
            break
        }
      }
    } finally {
      data.delete()
      model.delete()
    }
  }
)
