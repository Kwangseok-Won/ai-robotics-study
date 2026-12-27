import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { bodyPoe } from "../src/body-poe"
import { degToRad, type JointAngles } from "../src/planar3r"

const near = (x: number) => expect.closeTo(x, 11)

it("matches 3D FKinBody and FKinSpace with axes from Adjoint(TransInv(M))", () => {
  const samples = readFileSync(
    new URL("../fixtures/body-poe.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
  expect(samples).toHaveLength(76)
  for (const sample of samples) {
    const row = sample.split(",").map(Number)
    const { body, space, wrong, phi } = bodyPoe(row.slice(0, 3) as JointAngles)
    const angle = degToRad(phi)
    expect([
      ...body,
      ...space,
      ...wrong,
      Math.cos(angle),
      Math.sin(angle),
    ]).toEqual(row.slice(3).map(near))
    // Moving M without changing axes adds (I - R) p to the tip.
    expect(wrong[0] - space[0]).toBeCloseTo(2.2 * (1 - Math.cos(angle)), 11)
    expect(wrong[1] - space[1]).toBeCloseTo(-2.2 * Math.sin(angle), 11)
  }
})

it("distinguishes the three single-joint pivots", () => {
  expect(bodyPoe([90, 0, 0]).body).toEqual([0, 2.2].map(near))
  const elbow = bodyPoe([0, 90, 0])
  expect(elbow.body).toEqual([1, 1.2].map(near))
  expect(elbow.wrong).toEqual([3.2, -1].map(near))
  expect(bodyPoe([0, 0, 90]).body).toEqual([1.8, 0.4].map(near))
})

it("shows how a zero total rotation can hide a frame error", () => {
  const pose = bodyPoe([90, -90, 0])
  expect(pose.body).toEqual([1.2, 1].map(near))
  expect(pose.wrong).toEqual(pose.body.map(near))
  expect(pose.phi).toBe(0)
})

it("matches the worked example printed by all three scripts", () => {
  const { body, space, wrong, phi } = bodyPoe([30, 45, -60])
  expect(phi).toBe(15)
  expect(
    [...space, ...body, ...wrong].map((value) => value.toFixed(4))
  ).toEqual(["1.4595", "1.3763", "1.4595", "1.3763", "1.5344", "0.8069"])
})
