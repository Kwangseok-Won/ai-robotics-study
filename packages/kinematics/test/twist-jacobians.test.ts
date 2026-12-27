import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { degToRad } from "../src/planar3r"
import { twistJacobians } from "../src/twist-jacobians"

const near = (value: number) => expect.closeTo(value, 11)

it("matches 6D Modern Robotics Jacobians and both ways to compute tip velocity", () => {
  const samples = readFileSync(
    new URL("../fixtures/twist-jacobians.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(samples).toHaveLength(175)
  for (const sample of samples) {
    const [a, b, ...expected] = sample.split(",").map(Number)
    const { tip, elbow, space, body, point, vs, vb, velocity } = twistJacobians(
      a!,
      b!,
      -0.4,
      1.1
    )
    expect([
      ...tip,
      ...elbow,
      ...space.flat(),
      ...body.flat(),
      ...point.flat(),
    ]).toEqual(expected.map(near))
    const phi = degToRad(a! + b!)
    const c = Math.cos(phi)
    const s = Math.sin(phi)
    expect(vs[0]).toBeCloseTo(0.7, 12)
    expect(vb[0]).toBeCloseTo(0.7, 12)
    expect(velocity).toEqual(
      [vs[1] - vs[0] * tip[1], vs[2] + vs[0] * tip[0]].map(near)
    )
    expect(velocity).toEqual(
      [c * vb[1] - s * vb[2], s * vb[1] + c * vb[2]].map(near)
    )
  }
})

it.each([
  [1, 0, [1, 0, 0], [1, 1, 0.8], [-0.8, 1]],
  [0, 1, [1, 0, -1], [1, 0, 0.8], [-0.8, 0]],
  [1, -1, [0, 0, 1], [0, 1, 0], [0, 1]],
] as const)(
  "reproduces the printed example for rates %i, %i",
  (u, v, space, body, tip) => {
    const result = twistJacobians(0, 90, u, v)
    expect(result.vs).toEqual(space.map(near))
    expect(result.vb).toEqual(body.map(near))
    expect(result.velocity).toEqual(tip.map(near))
  }
)
