import { observeAxes } from "@workspace/kinematics/linear-basics"
import type { Experiment, Point } from "./spatial-types"
import { formatValue as fmt } from "./sample-data"
export const linearExperiment: Experiment = {
  title: "두 방향의 측정으로 표지 찾기",
  target: "추정 위치",
  control: "센서가 동쪽과 이루는 각도",
  unit: "°",
  min: 0,
  max: 90,
  step: 5,
  initial: 30,
  presets: [0, 5, 45, 90],
  at(degrees) {
    const q = observeAxes(degrees)
    const origin: Point = [0, 0, 0],
      focus: Point = [q.x, q.y, 0]
    return {
      center: [1, 0, 0],
      radius: 3.5,
      focus,
      strokes: [
        {
          points: [origin, [2.5 * q.c, 2.5 * q.s, 0]],
          tone: "blue",
          kind: "arrow",
        },
        {
          points: [origin, [2.5 * q.c, -2.5 * q.s, 0]],
          tone: "amber",
          kind: "arrow",
        },
        { points: [[2, 1, 0], focus], tone: "red" },
      ],
      dots: [{ at: [2, 1, 0], tone: "slate" }],
      result: `추정 위치 (` + fmt(q.x, 2) + ", " + fmt(q.y, 2) + ") m",
    }
  },
}
