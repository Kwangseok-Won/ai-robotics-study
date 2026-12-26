import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { sensorPoint } from "../src/math-basics"

it("separates point and vector coordinates as in Modern Robotics RpToTrans", () => {
  const csv = readFileSync(
    new URL("../fixtures/math-basics.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(csv).toHaveLength(73 * 4)
  for (const line of csv) {
    const [degrees, forward, left, ...expected] = line.split(",").map(Number)
    const { cornerX, cornerY, dx, dy, x, y, length, projection } = sensorPoint(
      degrees!,
      forward,
      left
    )
    expect([cornerX, cornerY, dx, dy, x, y, length, projection]).toEqual(
      expected.map((v) => expect.closeTo(v, 11))
    )
  }
})

it("changes the world reading but preserves forward distance", () => {
  expect(sensorPoint(0)).toMatchObject({ x: 5, y: 5, projection: 3, length: 5 })
  expect(sensorPoint(90)).toMatchObject({
    x: expect.closeTo(-2),
    y: 4,
    projection: expect.closeTo(3),
  })
  expect(sensorPoint(180)).toMatchObject({
    x: expect.closeTo(-1),
    y: expect.closeTo(-3),
  })
})
