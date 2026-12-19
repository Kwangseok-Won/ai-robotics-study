import loadMujoco, {
  type MainModule,
  type MjData,
  type MjModel,
} from "@mujoco/mujoco"
import { beforeAll, afterAll, describe, it, expect } from "vitest"
import reference from "../../kinematics/fixtures/yolo_arm.json"
import {
  at,
  gapMm,
  lowerAt,
  reach,
  reachSamples,
  simulate,
  targets,
  xml,
  lastFrame,
  frameSeconds,
} from "../src/mj-rrrp-model"
import { scene } from "../src/yolo-arm-data"

describe("MuJoCo WASM RRRP reach", () => {
  let mj: MainModule
  let sim: { model: MjModel; data: MjData }
  beforeAll(async () => {
    mj = await loadMujoco()
    const model = mj.MjModel.from_xml_string(xml)
    sim = { model, data: new mj.MjData(model) }
  })
  afterAll(() => {
    sim.data.delete()
    sim.model.delete()
  })

  it.each(reference.detections)(
    "checks both elbow solutions against Octave for $name",
    (ref) => {
      const { solutions, point, truth } = targets.find(
        (d) => d.name === ref.name
      )!
      expect(solutions.map((s) => s.elbow)).toEqual(
        ref.solutions.map((s) => s.elbow)
      )
      if (ref.name === "bottle") {
        expect(Math.hypot(point[0], point[1])).toBeCloseTo(0.8375, 4)
        expect(Math.hypot(point[0], point[1])).toBeGreaterThan(reach)
        expect(simulate(mj, sim)).toHaveLength(1)
      }
      for (const { elbow, joints } of solutions) {
        const expected = ref.solutions.find((s) => s.elbow === elbow)!
        expect(joints).toEqual(
          expected.joints.map((n) => expect.closeTo(n, 10))
        )
        const frames = simulate(mj, sim, joints)
        expect(frames[0]!.joints).toEqual(scene.arm.parked)
        expect(frames[lowerAt]!.tip[2]).toBeCloseTo(0.17, 10)
        expect(frames[lastFrame]!.tip).toEqual(
          ref.point.map((n) => expect.closeTo(n, 6))
        )
        expect(sim.data.time).toBeCloseTo(frameSeconds * lastFrame, 10)
        for (const frame of frames) {
          expect(gapMm(frame.tip, at(frame.joints))).toBeLessThan(1e-9)
        }
        const end = frames[lastFrame]!.tip
        if (ref.name === "apple") expect(gapMm(end, truth)).toBeCloseTo(8.5, 1)
        if (ref.name === "banana") expect(gapMm(end, truth)).toBeCloseTo(53, 1)
      }
    }
  )

  it("follows the native MuJoCo 4.2.0 apple trajectory before and after lowering", () => {
    const apple = targets.find((d) => d.name === "apple")!
    const frames = simulate(mj, sim, apple.solutions[0]!.joints)
    expect(lowerAt * frameSeconds).toBe(1.5)
    expect(lastFrame * frameSeconds).toBe(3)
    expect(frames[25]!.tip).toEqual(
      [0.31265061451, 0.171495777, 0.17].map((n) => expect.closeTo(n, 10))
    )
    expect(frames[80]!.tip).toEqual(
      [0.31206673676, 0.17293236045, 0.08815304069].map((n) =>
        expect.closeTo(n, 10)
      )
    )
    expect(frames[lastFrame]!.joints[3]).toBeCloseTo(0.13, 6)
    expect(gapMm(frames[lastFrame]!.tip, apple.point)).toBeCloseTo(0, 1)
  })

  it("distinguishes distance to the object from distance to the active goal", () => {
    const apple = targets.find((d) => d.name === "apple")!
    const joints = apple.solutions.find((s) => s.elbow === "righty")!.joints
    const frames = simulate(mj, sim, joints)
    const rows = reachSamples(frames, apple.point, apple.truth)
    expect(rows).toHaveLength(151)
    for (const [index, row] of rows.entries()) {
      expect(row.every(Number.isFinite)).toBe(true)
      expect(row[0]).toBeCloseTo(index * 0.02, 10)
    }
    expect(rows[lowerAt]!.slice(3)).toEqual([
      expect.closeTo(170, 8),
      expect.closeTo(0, 8),
    ])
    expect(rows[lastFrame]).toEqual([
      3,
      expect.closeTo(8.5, 1),
      expect.closeTo(0, 1),
      expect.closeTo(40, 1),
      expect.closeTo(130, 1),
    ])
    const manual = at([joints[0], joints[1], joints[2], 0.1])
    const changed = reachSamples(frames, manual, apple.truth)
    expect(changed[lastFrame]![1]).toBe(rows[lastFrame]![1])
    expect(changed[lastFrame]![2]).toBeCloseTo(30, 1)
  })

  it("moves the fourth joint down and leaves both planar coordinates unchanged", () => {
    const apple = targets.find((d) => d.name === "apple")!
    const [a, b, c] = apple.solutions[0]!.joints
    const frames = simulate(mj, sim, [a, b, c, 0.1])
    const tip = frames[lastFrame]!.tip
    expect(tip[2]).toBeCloseTo(0.07, 6)
    expect(gapMm(tip, apple.point)).toBeCloseTo(30, 2)
  })
})
