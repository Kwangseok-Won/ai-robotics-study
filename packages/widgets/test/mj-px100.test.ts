import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { px100Pose } from "@workspace/kinematics/px100"
import { pxSweep, pxXml } from "../src/mj-px100-model"
import { px100Experiment } from "../src/spatial-px100"

it("reads tip position and linear velocity from the two sensors throughout a waist turn", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(pxXml)
  const data = new mj.MjData(model)
  try {
    const frames = pxSweep(mj, { model, data })
    expect(frames).toHaveLength(19)
    for (const { degrees, x, y, z, vx, vy, vz } of frames) {
      const { points, velocity } = px100Pose([degrees, 0, -90, 90])
      ;[x, y, z].forEach((v, i) => expect(v).toBeCloseTo(points[4][i]!, 9))
      ;[vx, vy, vz].forEach((v, i) => expect(v).toBeCloseTo(velocity[i]!, 9))
      expect(Math.hypot(vx, vy)).toBeCloseTo(148.575, 9)
      expect(x * vx + y * vy).toBeCloseTo(0, 8)
    }
  } finally {
    data.delete()
    model.delete()
  }
})
it("compares the tool origin in Labs 5/6 and 9 with the same orientation", () => {
  const a = px100Experiment.at(0).focus
  const b = px100Experiment.at(100).focus
  expect(a[1]).toBeCloseTo(0.138324, 6)
  expect(a[2]).toBeCloseTo(0.25927, 6)
  expect(b[1]).toBeCloseTo(0.148575, 6)
  expect(b[2]).toBeCloseTo(0.2931, 6)
  expect(Math.hypot(...b.map((v, i) => v - a[i]!))).toBeCloseTo(0.035349, 6)
  for (let t = 0; t <= 100; t++) {
    const { focus, strokes } = px100Experiment.at(t)
    const { rotation, points } = px100Pose([
      90,
      -45 + 0.45 * t,
      -0.9 * t,
      45 + 0.45 * t,
    ])
    expect(strokes[1]!.points[t]).toEqual(focus)
    rotation.forEach((row, i) => {
      expect(row[0]).toBeCloseTo(i === 1 ? 1 : 0, 10)
      expect(focus[i]).toBeCloseTo(points[4][i]! / 1000, 10)
    })
  }
})
