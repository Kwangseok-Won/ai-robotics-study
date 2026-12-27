import { calculusLoss } from "@workspace/kinematics/calculus-basics"
import { formatValue as fmt } from "./sample-data"
import type { Experiment, Point, Stroke } from "./spatial-types"

export const calculusExperiment: Experiment = {
  title: "같은 위치에서 서로 다른 속도 비교하기",
  target: "직선 레일을 왕복하는 로봇",
  control: "출발 후 지난 시간",
  unit: "s",
  min: 0,
  max: 2,
  step: 0.125,
  initial: 0.5,
  presets: [0.5, 1, 1.5],
  at(time) {
    const { x, v } = calculusLoss(time, false)
    const focus: Point = [x, 0, 0.1]
    const strokes: Stroke[] = []
    for (const y of [-0.1, 0.1]) {
      strokes.push({
        points: [
          [-0.1, y, 0],
          [1.1, y, 0],
        ],
        tone: "slate",
      })
    }
    for (const tick of [0, 0.25, 0.5, 0.75, 1]) {
      strokes.push({
        points: [
          [tick, -0.15, 0],
          [tick, 0.15, 0],
        ],
        tone: "slate",
      })
    }
    strokes.push({
      points: [[x, -0.1, 0], focus, [x, 0.1, 0]],
      tone: "blue",
      kind: "link",
    })
    if (v !== 0) {
      strokes.push({
        points: [focus, [x + v * 0.2, 0, 0.1]],
        tone: "teal",
        kind: "arrow",
      })
    }
    return {
      center: [0.65, 0, 0.05],
      radius: 0.9,
      focus,
      strokes,
      dots: [],
      result: `위치 ${fmt(x, 4)} m · 속도 ${fmt(v, 2)} m/s`,
    }
  },
}
