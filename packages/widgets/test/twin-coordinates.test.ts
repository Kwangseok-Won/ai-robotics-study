import { Cartesian3, Matrix4, Transforms } from "cesium"
import { expect, it } from "vitest"
import { twinFrame } from "@workspace/kinematics/robot-digital-twin"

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
