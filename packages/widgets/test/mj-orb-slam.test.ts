import loadMujoco from "@mujoco/mujoco"
import { afterAll, expect, it } from "vitest"

import reference from "../../kinematics/fixtures/orb-slam.json"
import { measureStereo, stereoXml } from "../src/mj-orb-slam-model"

const mj = await loadMujoco()
const model = mj.MjModel.from_xml_string(stereoXml)
const data = new mj.MjData(model)
const measure = (baseline: number, depth: number) =>
  measureStereo(mj, { model, data }, baseline, depth)

afterAll(() => {
  data.delete()
  model.delete()
})

it("projects the Octave reference point onto the same row of both cameras", () => {
  expect(Array.from(model.cam_resolution)).toEqual([640, 480, 640, 480])
  for (const { x, depth, uRight, disparity } of reference.cases) {
    const obs = measure(reference.baseline, depth)
    expect(data.site_xpos[0]).toBeCloseTo(x, 8)
    expect(data.sensordata[1]).toBeCloseTo(reference.cy, 4)
    expect(data.sensordata[3]).toBeCloseTo(reference.cy, 4)
    expect(obs.left).toBeCloseTo(reference.uLeft, 4)
    expect(obs.right).toBeCloseTo(uRight, 4)
    expect(obs.disparity).toBeCloseTo(disparity, 4)
    expect(obs.estimatedDepth).toBeCloseTo(depth, 4)
  }
})

it.each([
  [0.06, [348, 354, 357]],
  [0.12, [336, 348, 354]],
  [0.24, [312, 336, 348]],
] as const)("moves the right projection at a baseline of %s m", (b, right) => {
  for (const [i, depth] of [2, 4, 8].entries()) {
    const obs = measure(b, depth)
    expect(obs.left).toBeCloseTo(360, 4)
    expect(obs.right).toBeCloseTo(right[i]!, 4)
    expect(obs.estimatedDepth).toBeCloseTo(depth, 4)
  }
})

it("cannot recover depth from the same ray at zero baseline", () => {
  for (const depth of [2, 4, 8]) {
    const obs = measure(0, depth)
    expect(obs.left).toBeCloseTo(360, 4)
    expect(obs.disparity).toBeCloseTo(0, 4)
    expect(obs.estimatedDepth).toBeNull()
  }
})
