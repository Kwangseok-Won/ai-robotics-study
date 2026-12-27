import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { px100Pose } from "../src/px100"

const near = (x: number) => expect.closeTo(x, 10)

it("matches Modern Robotics FKinSpace and JacobianSpace, including all 16 slider corners", () => {
  const samples = readFileSync(
    new URL("../fixtures/px100.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(samples).toHaveLength(21)
  for (const sample of samples) {
    const row = sample.split(",").map(Number)
    const angles = row.slice(0, 4)
    const { points, rotation, velocity } = px100Pose(angles)
    expect(
      [...points.flat(), ...rotation.flat(), ...velocity],
      angles.join(",")
    ).toEqual(row.slice(4).map(near))
  }
})

it("the Lab 9 elbow and wrist rotations change the tool position but cancel in orientation", () => {
  const home = px100Pose([0, 0, 0, 0])
  const lab = px100Pose([0, 0, -90, 90])
  expect(home.points[4]).toEqual([248.575, 0, 193.1].map(near))
  expect(lab.points[4]).toEqual([148.575, 0, 293.1].map(near))
  expect(lab.rotation).toEqual(home.rotation)
  expect(lab.velocity).toEqual([0, 148.575, 0].map(near))
})

it("rotating the waist by a quarter turn rotates the velocity and preserves height", () => {
  const lab = px100Pose([90, 0, -90, 90])
  expect(lab.points[4]).toEqual([0, 148.575, 293.1].map(near))
  expect(lab.velocity).toEqual([-148.575, 0, 0].map(near))
})

it("holds the tool axes fixed along the joint interpolation between demonstrations", () => {
  const start = px100Pose([90, -45, 0, 45])
  const mid = px100Pose([90, -22.5, -45, 67.5])
  const end = px100Pose([90, 0, -90, 90])
  expect(start.rotation).toEqual(end.rotation)
  expect(mid.rotation).toEqual(end.rotation)
  expect(start.points[4]).toEqual(
    [0, 138.3237373415292, 259.2700935788387].map(near)
  )
  expect(mid.points[4]).toEqual(
    [0, 145.910783637895, 291.2698266350355].map(near)
  )
})

it("requires four finite angles", () => {
  for (const angles of [
    [0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, NaN, 0, 0],
    [0, 0, 0, Infinity],
  ]) {
    expect(() => px100Pose(angles)).toThrow(RangeError)
  }
})
