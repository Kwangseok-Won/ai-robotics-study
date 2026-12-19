import { arms } from "../src/spatial-arms"
import { sensing } from "../src/spatial-sensing"
import { control } from "../src/spatial-control"
import type { Point, Snapshot } from "../src/spatial-types"

import { Cartesian3, Matrix4, Transforms } from "cesium"
import { expect, it } from "vitest"
import { enuToEcef, twinFrame } from "@workspace/kinematics/robot-digital-twin"

it("places the inspection robot at the displayed ECEF coordinates throughout the lap", () => {
  const origin = Cartesian3.fromDegrees(127, 37, 0)
  const transform = Transforms.eastNorthUpToFixedFrame(origin)
  for (let step = 0; step <= 400; step++) {
    const { east, north, x, y, z } = twinFrame(step / 10)
    const point = Matrix4.multiplyByPoint(
      transform,
      new Cartesian3(east, north, 0),
      new Cartesian3()
    )
    expect(Cartesian3.distance(point, new Cartesian3(x, y, z))).toBeLessThan(
      1e-7
    )
  }
})

const experiments = { ...arms, ...sensing, ...control }
const site = Transforms.eastNorthUpToFixedFrame(
  Cartesian3.fromDegrees(127, 37, 0)
)

it.each(Object.entries(experiments))(
  "bounds %s in one fixed view throughout the slider",
  (_, experiment) => {
    const { at, initial, min, max, step } = experiment
    const { center, radius } = at(initial)
    expect(experiment.presets).toContain(initial)
    expect(
      new Set(experiment.presets.map((v) => at(v).result)).size
    ).toBeGreaterThan(1)
    const distance = ([x, y, z]: Point) =>
      Math.hypot(x - center[0], y - center[1], z - center[2])
    for (let i = 0; i <= Math.round((max - min) / step); i++) {
      const pose: Snapshot = at(Number((min + step * i).toPrecision(12)))
      const points = [
        pose.focus,
        ...pose.dots.map((d) => d.at),
        ...pose.strokes.flatMap((s) => s.points),
      ]
      const ecef = Matrix4.multiplyByPoint(
        site,
        new Cartesian3(...pose.focus),
        new Cartesian3()
      )
      const { x, y, z } = enuToEcef(...pose.focus)
      expect(Cartesian3.distance(ecef, new Cartesian3(x, y, z))).toBeLessThan(
        1e-7
      )
      expect(pose.result).not.toMatch(/NaN|undefined|Infinity/)
      expect(pose.center).toEqual(center)
      expect(pose.radius).toBe(radius)
      expect(Math.max(...points.map(distance))).toBeLessThanOrEqual(radius)
    }
  }
)
