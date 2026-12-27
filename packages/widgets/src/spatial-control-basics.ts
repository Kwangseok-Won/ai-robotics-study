import { velocityResponse } from "@workspace/kinematics/control-basics"
import type { Experiment } from "./spatial-types"

const slow = velocityResponse(2).samples
const fast = velocityResponse(6).samples

export const controlExperiment: Experiment = {
  title: "같은 목표에 접근하는 두 로봇",
  target: "이득 2인 로봇",
  control: "명령을 실행한 횟수",
  unit: "회",
  min: 0,
  max: slow.length - 1,
  step: 1,
  initial: 0,
  presets: [0, 1, 2],
  at(k) {
    const first = slow[k]!
    const second = fast[k]!
    return {
      center: [0.75, 0.4, 0],
      radius: 2,
      focus: [first.x, 0, 0],
      strokes: [
        {
          points: [
            [0, 0, 0],
            [1.65, 0, 0],
          ],
          tone: "slate",
        },
        {
          points: [
            [0, 0.8, 0],
            [1.65, 0.8, 0],
          ],
          tone: "slate",
        },
        {
          points: [
            [1, -0.25, 0],
            [1, 1.05, 0],
          ],
          tone: "red",
        },
      ],
      dots: [{ at: [second.x, 0.8, 0], tone: "blue", kind: "box" }],
      result: `이득 2에서 ${first.x.toFixed(3)} m · 이득 6에서 ${second.x.toFixed(3)} m`,
    }
  },
}
