import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { beforeAll, expect, it } from "vitest"
import { hingeXml } from "../src/mj-hinge-model"
import { riccatiRun } from "../src/mj-riccati-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

it.each([0, 1, 2] as const)(
  "tracks a sampled Riccati controller with end weight %i times sqrt(2)",
  (initial) => {
    const model = mj.MjModel.from_xml_string(hingeXml("lqr-mpc"))
    const data = new mj.MjData(model)
    try {
      const frames = riccatiRun(mj, { model, data }, initial)
      expect(frames).toHaveLength(201)
      expect(data.time).toBeCloseTo(2, 12)

      // Independent solution. The ideal error is proportional to a + b.
      const terms = (time: number) => {
        const e = Math.exp((2 - time) / Math.SQRT2)
        return [(1 + initial) * e, (1 - initial) / e] as const
      }
      const [a0, b0] = terms(0)
      let angle = 4
      let speed = 0
      for (const [i, frame] of frames.entries()) {
        const [a, b] = terms(i / 100)
        const gain = (a - b) / ((a + b) * Math.SQRT2)
        expect(frame.time).toBe(i / 100)
        expect(frame.gain).toBeCloseTo(gain, 11)
        expect(frame.ideal).toBeCloseTo((4 * (a + b)) / (a0 + b0), 11)
        expect(frame.angle).toBeCloseTo(angle, 7)
        expect(frame.speed).toBeCloseTo(speed, 7)
        if (i === 200) {
          expect(frame.command).toBeNull()
          break
        }
        // Exact integration of dv/dt = 4(command - v) over one hold.
        const command = -gain * angle
        expect(frame.command).toBeCloseTo(command, 7)
        const nextSpeed = command + (speed - command) * Math.exp(-0.04)
        angle += command * 0.01 + (speed - nextSpeed) / 4
        speed = nextSpeed
      }
    } finally {
      data.delete()
      model.delete()
    }
  }
)
