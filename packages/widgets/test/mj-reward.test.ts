/** A hand that learns from pictures, in MuJoCo. */
import loadMujoco from "@mujoco/mujoco"
import type { Vec3 } from "@workspace/kinematics/se3"
import { afterAll, describe, expect, it } from "vitest"

import {
  BLOCK,
  EYES,
  HALF,
  LENS,
  LIFT,
  START,
  openGripper,
  seen,
  type Lesson,
} from "../src/mj-reward-model"

const mj = await loadMujoco()
const gripper = openGripper(mj)
afterAll(() => gripper.dispose())

const apart = (a: Vec3, b: Vec3) => Math.hypot(...a.map((v, i) => v - b[i]!))
const learned = ({ frames, kept }: Lesson) => frames[kept]!
const raised = ({ frames }: Lesson) => frames.at(-1)!.block.at[2] - HALF

it("sees the same pixels as MuJoCo's camera sensors", () => {
  for (const eye of EYES)
    for (const p of [START, [0.05, -0.1, 0.2], [-0.1, 0.02, 0.05]] as Vec3[]) {
      const [a, b] = [seen(eye, p), seen(eye, BLOCK)]
      // The sensor computes in single precision.
      expect(
        Math.abs(gripper.gap(eye, p) - Math.hypot(a[0] - b[0], a[1] - b[1]))
      ).toBeLessThan(1e-3)
    }
})

it("gives every point on the line of sight the full score", () => {
  for (const part of [0.1, 0.3, 0.6]) {
    const p = BLOCK.map(
      (value, i) => value + part * (LENS.front[i]! - value)
    ) as Vec3
    expect(gripper.gap("front", p)).toBeLessThan(1e-3)
    expect(gripper.gap("side", p)).toBeGreaterThan(20)
  }
})

describe("learning from the score", () => {
  const seeds = Array.from({ length: 40 }, (_, i) => i + 1)

  it("grips the air with one camera, except for a few lucky starts", () => {
    const lessons = seeds.map((seed) => gripper.learn(1, seed))
    for (const lesson of lessons)
      expect(learned(lesson).score).toBeGreaterThan(99.5)
    const missed = lessons.filter((lesson) => raised(lesson) < 0.001)
    expect(missed).toHaveLength(32)
    for (const lesson of missed) {
      // Between the camera and the block, not behind it.
      const { hand } = learned(lesson)
      expect(hand[0]).toBeGreaterThan(0.03)
      expect(hand[0]).toBeLessThan(LENS.front[0])
    }
    for (const lesson of lessons.filter((one) => !missed.includes(one)))
      expect(apart(learned(lesson).hand, BLOCK)).toBeLessThan(0.04)
  }, 60_000)

  it("lifts the block with two cameras every time", () => {
    for (const seed of seeds) {
      const lesson = gripper.learn(2, seed)
      expect(learned(lesson).score).toBeGreaterThan(95)
      expect(apart(learned(lesson).hand, BLOCK)).toBeLessThan(0.02)
      expect(raised(lesson)).toBeGreaterThan(LIFT - 0.01)
    }
  }, 60_000)

  it("gives the numbers in the lesson", () => {
    const one = gripper.learn(1, 1)
    expect(learned(one).score).toBeCloseTo(100, 0)
    expect(100 * apart(learned(one).hand, BLOCK)).toBeCloseTo(28.1, 1)
    const two = gripper.learn(2, 1)
    expect(100 * apart(learned(two).hand, BLOCK)).toBeLessThan(0.05)
    expect(100 * raised(two)).toBeCloseTo(14.9, 1)
    // The same start repeats the same lesson.
    expect(gripper.learn(1, 1)).toEqual(one)
  })

  it("loses the block from the picture while it lifts the air", () => {
    const { frames } = gripper.learn(1, 1)
    expect(frames.at(-1)!.score).toBeLessThan(30)
  })
})
