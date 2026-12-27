import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { beforeAll, expect, it } from "vitest"
import { releaseXml, releaseFrames } from "../src/mj-slide-release-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

it.each(["horizontal", "inclined"] as const)(
  "conserves energy and angular momentum after unlocking the %s slide",
  (rail) => {
    const model = mj.MjModel.from_xml_string(releaseXml(rail))
    const data = new mj.MjData(model)
    try {
      const inertia = (2 / 5) * 0.05 ** 2
      for (const speed of [30, 60, 0]) {
        const initial = (speed * Math.PI) / 180
        const samples = releaseFrames(mj, { model, data }, speed)
        expect(samples).toHaveLength(51)
        for (const [i, row] of samples.entries()) {
          const {
            time,
            fixedX,
            fixedY,
            radius,
            z,
            extension,
            rate,
            slideRate,
          } = row
          expect(time).toBeCloseTo(i * 0.02, 12)
          expect(fixedX).toBeCloseTo(2 * Math.cos(initial * time), 10)
          expect(fixedY).toBeCloseTo(2 * Math.sin(initial * time), 10)
          const tilted = rail === "inclined"
          expect(radius).toBeCloseTo(2 + extension * (tilted ? 0.5 : 1), 10)
          expect(z).toBeCloseTo(tilted ? Math.sqrt(3) * radius : 1.5, 10)
          const omega = (rate * Math.PI) / 180
          // The fixed guide does no work. With zero gravity and no drive,
          // slide kinetic energy comes entirely from the rotating mass.
          const moment = radius ** 2 + inertia
          expect(moment * omega).toBeCloseTo((4 + inertia) * initial, 8)
          expect(moment * omega ** 2 + slideRate ** 2).toBeCloseTo(
            (4 + inertia) * initial ** 2,
            8
          )
        }
        const last = samples.at(-1)!
        if (speed > 0) {
          expect(last.radius).toBeGreaterThan(2)
          expect(last.rate).toBeLessThan(speed)
          expect(last.extension).toBeLessThan(rail === "inclined" ? 1 : 2)
        } else {
          expect(last.extension).toBe(0)
        }
      }
    } finally {
      data.delete()
      model.delete()
    }
  }
)
