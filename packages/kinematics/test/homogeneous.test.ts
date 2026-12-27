import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { wristTransform } from "../src/homogeneous"

const near = (x: number) => expect.closeTo(x, 11)

it("matches 3D Modern Robotics transforms for all slider and offset combinations", () => {
  const samples = readFileSync(
    new URL("../fixtures/homogeneous.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(samples).toHaveLength(50)
  for (const sample of samples) {
    const [degrees, shifted, ...expected] = sample.split(",").map(Number)
    const { point, displacement, translated, reversed } = wristTransform(
      degrees!,
      shifted === 1
    )
    expect([...point, ...displacement, ...translated, ...reversed]).toEqual(
      expected.map(near)
    )
  }
})

it("distinguishes a tip, a displacement, and the reversed operation", () => {
  const result = wristTransform(90, true)
  expect(result.point).toEqual([3, 3, 1].map(near))
  expect(result.displacement).toEqual([0, 2, 0].map(near))
  expect(result.translated).toEqual([5, 1, 1])
  expect(result.reversed).toEqual([-1, 5, 1].map(near))
})

it("the two orders agree when either operation is the identity", () => {
  for (const { point, reversed } of [
    wristTransform(0, true),
    wristTransform(90, false),
  ]) {
    expect(point).toEqual(reversed)
  }
})
