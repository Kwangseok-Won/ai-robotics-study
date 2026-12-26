import { sensorPoint } from "@workspace/kinematics/math-basics"
import { formatValue as fmt } from "./sample-data"
import type { Experiment, Point } from "./spatial-types"

export const pointExperiment: Experiment = {
  title: "센서에서 두 화살표를 이어 물체 찾기",
  target: "물체",
  control: "동쪽에서 잰 센서 방향",
  unit: "°",
  min: 0,
  max: 360,
  step: 5,
  initial: 90,
  presets: [0, 90, 180],
  at(degrees) {
    const { x, y, cornerX, cornerY } = sensorPoint(degrees)
    const origin: Point = [2, 1, 0],
      corner: Point = [cornerX, cornerY, 0],
      focus: Point = [x, y, 0]
    return {
      center: origin,
      radius: 6.4,
      focus,
      strokes: [
        { points: [[0, 0, 0], origin], tone: "slate" },
        { points: [origin, corner], tone: "blue", kind: "arrow" },
        { points: [corner, focus], tone: "teal", kind: "arrow" },
        { points: [origin, focus], tone: "violet" },
      ],
      dots: [
        { at: [0, 0, 0], tone: "slate" },
        { at: origin, tone: "blue", kind: "camera" },
      ],
      result: `물체의 월드 좌표 (${fmt(x, 2)}, ${fmt(y, 2)}) m · 센서와의 거리 5 m`,
    }
  },
}
