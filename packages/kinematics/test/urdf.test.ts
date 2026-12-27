import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { urdfPose } from "../src/urdf"

const near = (x: number) => expect.closeTo(x, 11)

it("matches 3D FKinSpace for both branches of the tree", () => {
  const samples = readFileSync(
    new URL("../fixtures/urdf.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(samples).toHaveLength(175)
  for (const sample of samples) {
    const [a, b, ...expected] = sample.split(",").map(Number)
    const { elbow, tip, camera } = urdfPose(a!, b!)
    expect([...elbow, ...tip, ...camera]).toEqual(expected.map(near))
  }
})

it("turns the forearm around its origin without moving its sibling camera", () => {
  const reach = 0.8 * Math.SQRT1_2
  for (const sign of [-1, 1]) {
    const { elbow, camera, tip } = urdfPose(0, sign * 45)
    expect(elbow).toEqual([1, 0])
    expect(camera).toEqual([0.5, 0.2])
    expect(tip).toEqual([1 + reach, sign * reach].map(near))
  }
})

it.each([
  [0, 0, [1, 0, 1.8, 0, 0.5, 0.2]],
  [0, 90, [1, 0, 1, 0.8, 0.5, 0.2]],
  [90, -90, [0, 1, 0.8, 1, -0.2, 0.5]],
  [30, 60, [0.866, 0.5, 0.866, 1.3, 0.333, 0.4232]],
] as const)(
  "matches the printed example for %i and %i degrees",
  (a, b, expected) => {
    const { elbow, tip, camera } = urdfPose(a, b)
    expect([...elbow, ...tip, ...camera]).toEqual(
      expected.map((value) => expect.closeTo(value, 4))
    )
  }
)
