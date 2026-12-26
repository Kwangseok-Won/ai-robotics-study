import { brakingCart } from "@workspace/kinematics/physics-basics"
import { formatValue as fmt } from "./sample-data"
import type { Experiment, Point, Stroke } from "./spatial-types"

// East is positive. Pin the reference at 1 s to compare the two 1 s intervals.
export const brakingExperiment: Experiment = {
  title: "카트가 같은 시간에 간 거리 비교",
  target: "카트의 중심",
  control: "브레이크를 건 뒤 지난 시간",
  unit: "s",
  min: 0,
  max: 2,
  step: 0.1,
  initial: 1,
  presets: [0, 1, 2],
  at(t) {
    const { x, v, force } = brakingCart(2, 2, t / 2)
    const focus: Point = [x, 0, 0.25]
    const strokes: Stroke[] = []
    // Rails and sleepers are only visual landmarks.
    for (const y of [-0.18, 0.18]) {
      strokes.push({
        points: [
          [-0.4, y, 0],
          [2.4, y, 0],
        ],
        tone: "slate",
      })
    }
    for (const post of [0, 0.5, 1, 1.5, 2]) {
      strokes.push({
        points: [
          [post, -0.3, 0],
          [post, 0.3, 0],
        ],
        tone: "slate",
      })
    }
    // A crossbar spans the rails. The two arrows have different scales.
    strokes.push({
      points: [[x, -0.18, 0.04], focus, [x, 0.18, 0.04]],
      tone: "blue",
      kind: "link",
    })
    if (v > 0) {
      strokes.push(
        {
          points: [focus, [x + 0.5 * v, 0, 0.25]],
          tone: "teal",
          kind: "arrow",
        },
        {
          points: [focus, [x + 0.3 * force, 0, 0.25]],
          tone: "red",
          kind: "arrow",
        }
      )
    }
    return {
      center: [1, 0, 0.15],
      radius: 2.4,
      focus,
      strokes,
      dots: [
        { at: [x, -0.18, 0.04], tone: "blue", kind: "point" },
        { at: [x, 0.18, 0.04], tone: "blue", kind: "point" },
      ],
      result: `위치 ${fmt(x)} m · 속도 ${fmt(v, 1)} m/s · 알짜힘 ${force} N`,
    }
  },
}
