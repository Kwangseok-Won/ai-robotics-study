import { carTwist } from "@workspace/kinematics/transform-examples"
import { svgNum } from "./svg-number"
import type { Experiment, Point, Stroke } from "./spatial-types"

export const adjointExperiment: Experiment = {
  title: "같은 차체 위 두 점의 순간 속도",
  target: "B에서 그린 속도 화살표 끝",
  control: "월드 각속도",
  unit: " rad/s",
  min: -2,
  max: 2,
  initial: 2,
  step: 0.25,
  presets: [-2, 0, 2],
  at(rate) {
    const { vx, vy, sx, sy } = carTwist(rate)
    const s: Point = [0, 0, 0],
      b: Point = [4, 0.4, 0],
      focus: Point = [4 + vx * 0.4, 0.4 + vy * 0.4, 0]
    const arrows: Stroke[] =
      rate === 0
        ? []
        : [
            {
              points: [s, [sx * 0.4, sy * 0.4, 0]],
              tone: "blue",
              kind: "arrow",
            },
            { points: [b, focus], tone: "violet", kind: "arrow" },
          ]
    return {
      center: [2, 0, 0],
      radius: 4.6,
      focus,
      strokes: [
        { points: [s, [2, -1, 0], b], tone: "slate" },
        {
          points: [
            [2, -1, -1],
            [2, -1, 1],
          ],
          tone: "teal",
        },
        ...arrows,
      ],
      dots: [
        { at: s, tone: "blue" },
        { at: b, tone: "violet" },
      ],
      result:
        "B의 속도 (" +
        svgNum(vx) +
        ", " +
        svgNum(vy) +
        ") m/s · 화살표 배율 0.4초",
    }
  },
}
