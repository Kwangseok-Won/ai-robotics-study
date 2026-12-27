import loadMujoco from "@mujoco/mujoco"
import { it, expect } from "vitest"
import { coast, coasting, type CoastLesson } from "../src/mj-coast-model"

const mj = await loadMujoco()
it.each(Object.keys(coasting) as CoastLesson[])(
  "integrates the original %s sensor through a full viscous time trial",
  (lesson) => {
    const config = coasting[lesson]
    const model = mj.MjModel.from_xml_string(config.xml)
    const data = new mj.MjData(model)
    try {
      for (const braking of [true, false]) {
        const frames = coast(mj, { model, data }, lesson, braking)
        const rate = (config.turns * 2 * Math.PI) / config.seconds
        expect(frames).toHaveLength(101)
        expect(data.time).toBeCloseTo(config.seconds, 9)
        for (const f of frames) {
          const k = Math.LN2 / config.seconds
          const theta =
            rate * (braking ? (1 - Math.exp(-k * f.time)) / k : f.time)
          expect(f.angle).toBeCloseTo(theta, 2)
          expect(f.omega).toBeCloseTo(
            braking ? rate * Math.exp(-k * f.time) : rate,
            3
          )
          const x = f.end[0] - f.origin[0],
            y = f.end[1] - f.origin[1]
          expect(Math.hypot(x, y)).toBeCloseTo(config.extent, 8)
          const [x0, y0] = frames[0]!.end
          expect(x).toBeCloseTo(
            (x0 - f.origin[0]) * Math.cos(f.angle) -
              (y0 - f.origin[1]) * Math.sin(f.angle),
            8
          )
          if (f.speed !== null) expect(f.speed).toBeCloseTo(f.omega * 20, 8)
          if (f.area !== null)
            expect(f.area).toBeCloseTo(Math.abs(Math.sin(2 * f.angle)), 8)
          if (f.reading) {
            expect(f.reading.vx).toBeCloseTo(-f.omega * y, 8)
            expect(f.reading.vy).toBeCloseTo(f.omega * x, 8)
            expect(f.reading.light).toBeCloseTo(
              Math.exp(-(f.end[0] ** 2 + f.end[1] ** 2) / 2),
              8
            )
          }
        }
      }
    } finally {
      data.delete()
      model.delete()
    }
  }
)
