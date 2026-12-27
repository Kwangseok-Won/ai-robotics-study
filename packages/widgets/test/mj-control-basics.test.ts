import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { cartResponse } from "@workspace/kinematics/control-basics"
import {
  cartControllers,
  cartXml,
  runCart,
} from "../src/mj-control-basics-model"
import { controlExperiment } from "../src/spatial-control-basics"

const mj = await loadMujoco()
it.each(cartControllers)(
  "checks %s against the cart equations with a 1 N load",
  (controller) => {
    const model = mj.MjModel.from_xml_string(cartXml)
    const data = new mj.MjData(model)
    try {
      const frames = runCart(mj, { model, data }, controller)
      const exact = cartResponse(controller, 1)
      expect(frames).toHaveLength(41)
      for (const [index, frame] of frames.entries()) {
        for (const field of [
          "time",
          "x",
          "speed",
          "error",
          "p",
          "i",
          "d",
          "force",
        ] as const) {
          expect(frame[field]).toBeCloseTo(exact[index]![field], 11)
        }
        expect(frame.x).toBeGreaterThanOrEqual(0)
        expect(frame.x).toBeLessThan(1.25)
        for (const v of [frame.p, frame.i, frame.d, frame.force])
          expect(Math.abs(v)).toBeLessThanOrEqual(4)
      }
      expect(runCart(mj, { model, data }, controller)).toEqual(frames)
    } finally {
      data.delete()
      model.delete()
    }
  }
)

it("places both robots on parallel lanes and tests the Rapier boundary", () => {
  const { at, initial, max } = controlExperiment
  const start = at(initial)
  expect(at(1).focus[0] - start.focus[0]).toBe(start.radius / 4)
  expect(at(2).focus[0] - start.focus[0]).toBe(0.75)
  for (let k = 0; k <= max; k++) {
    const { center, radius, focus, dots, strokes } = at(k)
    expect(focus).toEqual([1 - 0.5 ** k, 0, 0])
    expect(dots[0]!.at).toEqual([1 - (-0.5) ** k, 0.8, 0])
    for (const point of [
      focus,
      ...dots.map((d) => d.at),
      ...strokes.flatMap((s) => s.points),
    ]) {
      expect(Math.hypot(...point.map((v, i) => v - center[i]!))).toBeLessThan(
        radius
      )
    }
  }
})
