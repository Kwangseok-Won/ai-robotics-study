import loadMujoco from "@mujoco/mujoco"
import { radToDeg } from "@workspace/kinematics/planar3r"
import { beforeAll, afterEach, describe, expect, it } from "vitest"
import reference from "../../kinematics/fixtures/mujoco.json"
import {
  createArm,
  example,
  gapMillimetres,
  goalPoint,
  lastStep,
  lengths,
  radians,
  type Arm,
} from "../src/mujoco-model"

describe("MuJoCo WASM planar arm", () => {
  let mj: Awaited<ReturnType<typeof loadMujoco>>
  let arm: Arm
  const target = radians(example)
  beforeAll(async () => {
    mj = await loadMujoco()
  })
  afterEach(() => arm.dispose())
  it("matches the recorded motion and the independent Modern Robotics tip at the same instant", () => {
    arm = createArm(mj)
    expect(mj.mj_versionString()).toBe("4.2.0")
    expect(lengths).toEqual(reference.lengths)
    expect(example).toEqual(reference.target.thetaDeg)
    expect(64 * target[0]).toBeCloseTo(33.51, 2)
    const goal = goalPoint(target)
    const close = (x: number) => expect.closeTo(x, 10)
    expect(goal).toEqual(reference.target.tip.map(close))
    let frame = arm.reset()
    for (const sample of reference.samples) {
      frame = arm.advance(sample.step - frame.step, target)
      expect(frame.step).toBe(sample.step)
      expect(frame.time).toBeCloseTo(sample.time, 10)
      expect(frame.angles.map(radToDeg)).toEqual(sample.thetaDeg.map(close))
      expect(frame.tip).toEqual(sample.tip.map(close))
      expect(gapMillimetres(frame.tip, goal)).toBeCloseTo(
        sample.error * 1000,
        8
      )
    }
  })

  it("resets velocity and history and caps playback at five seconds regardless of frame rate", () => {
    arm = createArm(mj)
    const initial = arm.reset()
    const early = arm.advance(50, target)
    const end = arm.advance(lastStep, target)
    expect(end.step).toBe(2500)
    expect(end.trail).toHaveLength(251)
    expect(end.trail.at(-1)).toEqual(end.tip)
    expect(arm.reset()).toEqual(initial)
    for (let i = 0; i < 10; i++) arm.advance(5, target)
    expect(arm.advance(0, target)).toEqual(early)
    expect(arm.advance(2450, target)).toEqual(end)
    expect(arm.reset()).toEqual(initial)
    expect(arm.advance(500, [0, 0, 0]).tip).toEqual(initial.tip)
  })

  it("moves both neighbouring joints when only the elbow is commanded", () => {
    arm = createArm(mj)
    arm.reset()
    const elbow = radians([0, 90, 0])
    expect(goalPoint(elbow)).toEqual([1, expect.closeTo(1.2, 12)])
    const frame = arm.advance(50, elbow)
    expect(radToDeg(frame.angles[0])).toBeCloseTo(-7.13, 2)
    expect(radToDeg(frame.angles[2])).toBeCloseTo(-0.62, 2)
  })
  it("reverses the direction of motion for reflected joint goals", () => {
    arm = createArm(mj)
    arm.reset()
    const a = arm.advance(500, target)
    arm.reset()
    const b = arm.advance(500, radians([-30, -45, 60]))
    expect(a.tip[0]).toBeCloseTo(b.tip[0], 12)
    expect(a.tip[1]).toBeCloseTo(-b.tip[1], 12)
  })
})
