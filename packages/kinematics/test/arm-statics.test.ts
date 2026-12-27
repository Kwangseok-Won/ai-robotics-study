import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { armStatics } from "../src/arm-statics"

const near = (x: number) => expect.closeTo(x, 11)

it("matches Modern Robotics wrench transforms and both Jacobian transposes", () => {
  const samples = readFileSync(
    new URL("../fixtures/arm-statics.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(samples).toHaveLength(144)
  for (const sample of samples) {
    const [a, b, fx, fy, m, ...expected] = sample.split(",").map(Number)
    const pose = armStatics(a!, b!, fx!, fy!, m!)
    expect([...pose.spaceWrench, ...pose.bodyWrench, ...pose.torques]).toEqual(
      expected.map(near)
    )
    expect(pose.fromSpace).toEqual(pose.torques.map(near))
    expect(pose.fromBody).toEqual(pose.torques.map(near))
  }
})

it.each([
  [90, 2, 3, 0, [1.4, -1.6]],
  [90, 2, 3, 1, [2.4, -0.6]],
  [90, 0, 3, 0, [3, 0]],
  [0, 2, 0, 0, [0, 0]],
] as const)(
  "reproduces the printed torques at b=%i for (%i,%i,%i)",
  (b, fx, fy, m, expected) => {
    expect(armStatics(0, b, fx, fy, m).torques).toEqual(expected.map(near))
  }
)
