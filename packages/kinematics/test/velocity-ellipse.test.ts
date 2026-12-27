import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { velocityEllipse } from "../src/velocity-ellipse"

it("matches Modern Robotics and GNU Octave SVD, including the major axis up to sign", () => {
  const samples = readFileSync(
    new URL("../fixtures/manipulability.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(samples).toHaveLength(100)
  for (const sample of samples) {
    const [b, t, ...values] = sample.split(",").map(Number)
    const { tip, velocity, point, major, minor, areaFactor, rank, angle } =
      velocityEllipse(b!, t!)
    expect([
      ...tip,
      ...velocity,
      ...point.flat(),
      major,
      minor,
      areaFactor,
      rank,
    ]).toEqual(values.slice(0, -2).map((value) => expect.closeTo(value, 11)))
    const [x, y] = values.slice(-2)
    expect(Math.abs(x! * Math.cos(angle) + y! * Math.sin(angle))).toBeCloseTo(
      1,
      11
    )
    expect(major * minor).toBeCloseTo(areaFactor, 12)
  }
})

it.each([-180, 0, 180])(
  "collapses to a vertical segment at %i degrees",
  (b) => {
    const result = velocityEllipse(b, 45)
    expect(result.rank).toBe(1)
    expect(result.velocity[0]).toBe(0)
    expect(result.minor).toBe(0)
    expect(result.areaFactor).toBe(0)
    expect(result.angle).toBe(Math.PI / 2)
  }
)

it("retains both axes very close to the straight pose", () => {
  const result = velocityEllipse(1e-8, 0)
  expect(result.rank).toBe(2)
  expect(result.minor).toBeGreaterThan(0)
  expect(result.areaFactor).toBeCloseTo(
    0.8 * Math.sin((1e-8 * Math.PI) / 180),
    15
  )
})
