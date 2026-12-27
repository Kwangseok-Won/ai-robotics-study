import { railMotion } from "@workspace/kinematics/rotating-frames"
import { svgNum } from "./svg-number"
import type { Experiment, Point } from "./spatial-types"

export const rotatingFramesExperiment: Experiment = {
  title: "회전 레일 위 슬라이더의 순간 가속도",
  target: "가속도 화살표의 끝",
  control: "레일을 따라가는 상대 속도",
  unit: " m/s",
  min: -1,
  max: 1,
  initial: 1,
  step: 0.125,
  presets: [-1, 0, 1],
  at(speed) {
    const { radial, transverse } = railMotion(speed)
    const slider: Point = [2, 0, 0.4]
    const focus: Point = [2 + 0.5 * radial, 0.5 * transverse, 0.4]
    return {
      center: [1.4, 0, 0.4],
      radius: 2,
      focus,
      strokes: [
        {
          points: [
            [0, 0, 0],
            [0, 0, 1],
          ],
          tone: "slate",
          kind: "link",
        },
        {
          points: [
            [0, 0, 0.4],
            [2.8, 0, 0.4],
          ],
          tone: "blue",
          kind: "link",
        },
        { points: [slider, focus], tone: "violet", kind: "arrow" },
      ],
      dots: [
        { at: [0, 0, 0.4], tone: "teal", kind: "joint" },
        { at: slider, tone: "blue", kind: "box" },
      ],
      result: `월드 가속도 (${radial}, ${svgNum(transverse)}) m/s² · 화살표 배율 0.5초²`,
    }
  },
}
