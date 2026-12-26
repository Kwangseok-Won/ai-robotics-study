import { corridorPredictions } from "@workspace/kinematics/ml-basics"
import type { Experiment, Point, Stroke } from "./spatial-types"

// Display three parallel rulers north of the track. Their heights are
// illustrative; each horizontal length alone represents a distance.
function ruler(length: number, row: number, tone: Stroke["tone"]): Stroke {
  const start: Point = [0, row * 0.8, row * 0.12]
  return { points: [start, [length, start[1], start[2]]], tone, kind: "link" }
}

const dock = 0.5
export const distanceExperiment: Experiment = {
  title: "충전대를 옮긴 뒤 로봇의 복귀 거리",
  target: "로봇의 중심",
  control: "로봇의 동쪽 위치 x",
  unit: "m",
  min: -2,
  max: 2,
  step: 0.25,
  initial: 0.5,
  presets: [-0.5, 0.5, 1.25],
  at(x) {
    const { line, relu } = corridorPredictions(x, dock)
    const actual = Math.abs(x - dock)
    const bars = [
      ruler(actual, 1, "red"),
      ruler(line, 2, "blue"),
      ruler(relu, 3, "teal"),
    ]
    return {
      center: [0.25, 1.2, 0],
      radius: 3,
      focus: [x, 0, 0],
      strokes: [
        {
          points: [
            [-2, 0, 0],
            [2, 0, 0],
          ],
          tone: "slate",
        },
        ...bars,
      ],
      dots: [
        { at: [dock, 0, 0], tone: "red", kind: "box" },
        ...bars.map(({ points, tone }) => ({ at: points[1]!, tone })),
      ],
      result: `실제 ${actual.toFixed(2)} m · 직선 ${line.toFixed(2)} m · ReLU ${relu.toFixed(2)} m`,
    }
  },
}
