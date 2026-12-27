import loadMujoco from "@mujoco/mujoco"
import { railMotion } from "@workspace/kinematics/rotating-frames"
import { renderToStaticMarkup } from "react-dom/server"
import { it, expect } from "vitest"
import { RotatingFramesLab } from "../src/rotating-frames-lab"
import { railSweep, railXml } from "../src/mj-rotating-frames-model"
import { rotatingFramesExperiment } from "../src/spatial-rotating-frames"

it("shows inward and transverse components in the initial diagram", () => {
  const html = renderToStaticMarkup(<RotatingFramesLab />)
  expect(html).toContain("월드 속도 (1, 2) m/s · 월드 가속도 (-2, 2) m/s²")
  expect(html).toContain("구심 성분 -2 m/s² · 코리올리 성분 2 m/s²")
})

it("checks the rotating-frame formula and acceleration arrows with MuJoCo's site sensors", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(railXml)
  const data = new mj.MjData(model)
  try {
    const frames = railSweep(mj, { model, data })
    expect(frames).toHaveLength(17)
    frames.forEach(({ speed, vx, vy, ax, ay }, i) => {
      expect(speed).toBe((i - 8) / 8)
      const ref = railMotion(speed)
      expect(vx).toBeCloseTo(ref.radialSpeed, 9)
      expect(vy).toBeCloseTo(ref.transverseSpeed, 9)
      expect(ax).toBeCloseTo(ref.radial, 9)
      expect(ay).toBeCloseTo(ref.transverse, 9)
      expect(rotatingFramesExperiment.at(speed).focus).toEqual([
        expect.closeTo(2 + 0.5 * ax, 9),
        expect.closeTo(0.5 * ay, 9),
        0.4,
      ])
    })
    expect(frames[16]!.ay - frames[0]!.ay).toBeCloseTo(4, 9)
  } finally {
    data.delete()
    model.delete()
  }
})
