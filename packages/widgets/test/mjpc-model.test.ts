import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import { initialSettings, samplingRun } from "@workspace/kinematics/mujoco-mpc"
import { particleXml, runParticle } from "../src/mjpc-model"

it("scores every sampled candidate in MuJoCo and matches the independent rail equations", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(particleXml)
  const data = new mj.MjData(model)
  try {
    for (const push of [false, true]) {
      const settings = { ...initialSettings, push }
      const frames = runParticle(mj, { model, data }, settings)
      const expected = samplingRun(settings)
      for (const [i, frame] of frames.entries()) {
        expect(frame.best.index).toBe(expected[i]!.best.index)
        for (const trial of frame.candidates) {
          expect(trial.total).toBeCloseTo(
            expected[i]!.candidates[trial.index]!.total,
            11
          )
        }
      }
      const first = frames[0]!.best
      expect(first.index).toBe(31)
      expect(first.total.toFixed(4)).toBe("0.6125")
      expect(first.plan[0]!.toFixed(4)).toBe("0.7163")
      expect(first.steps[0]!.x.toFixed(4)).toBe("0.0287")
      expect(frames[1]!.best.index).toBe(0)
      const next = frames[5]!
      expect(next.state.x.toFixed(4)).toBe("0.2091")
      expect(next.state.v.toFixed(4)).toBe(push ? "0.5139" : "0.1639")
      expect(next.best.plan[0]!.toFixed(4)).toBe(push ? "-1.0000" : "-0.3779")
      expect(next.candidates[0]!.total.toFixed(4)).toBe(
        push ? "1.2723" : "0.0719"
      )
      expect(next.best.total.toFixed(4)).toBe(push ? "0.3626" : "0.0613")
    }
  } finally {
    data.delete()
    model.delete()
  }
})
