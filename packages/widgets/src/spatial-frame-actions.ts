import { frameActions } from "@workspace/kinematics/frame-actions"
import { transToRp, type Mat4 } from "@workspace/kinematics/se3"
import { svgNum } from "./svg-number"
import type { Experiment, Point, Stroke, Tone } from "./spatial-types"

// Trace the origins. Show the moving y axes at their actual orientations,
// including the body axis that points down at the end of stage two.
function yAxis(transform: Mat4, tone: Tone): Stroke {
  const { r, p } = transToRp(transform)
  const tip: Point = [p[0] + r[0][1], p[1] + r[1][1], p[2] + r[2][1]]
  return { kind: "arrow", tone, points: [p, tip] }
}

const path = Array.from(
  { length: 41 },
  (_, i) => transToRp(frameActions(i * 2.5).space).p
)
function xy(p: Point) {
  return `(${svgNum(p[0])}, ${svgNum(p[1])})`
}

export const frameExperiment: Experiment = {
  title: "같은 변환을 왼쪽과 오른쪽에 곱하기",
  target: "왼쪽 곱으로 옮긴 원점",
  control: "두 동작의 진행률",
  unit: "%",
  min: 0,
  max: 100,
  step: 5,
  initial: 50,
  presets: [0, 50, 100],
  at(percent) {
    const { space, body } = frameActions(percent)
    const focus = transToRp(space).p
    const other = transToRp(body).p
    return {
      center: [0, -1, 0],
      radius: 4.4,
      focus,
      strokes: [
        { tone: "blue", points: path },
        {
          tone: "violet",
          points: [
            [0, -2, 0],
            [0, -4, 0],
          ],
        },
        yAxis(space, "blue"),
        yAxis(body, "violet"),
      ],
      dots: [
        { at: [0, 0, 0], tone: "slate" },
        { at: other, tone: "violet", kind: "joint" },
      ],
      result: `왼쪽 곱 · ${xy(focus)} m · 오른쪽 곱 · ${xy(other)} m`,
    }
  },
}
