import {
  elbowLoads,
  truckLoad,
} from "@workspace/kinematics/engineering-dynamics"
import type { Experiment, Point } from "./spatial-types"

export const truckExperiment: Experiment = {
  title: "트럭 위 탁자의 하중 이동",
  target: "바닥 수직항력의 작용점",
  control: "왼쪽 가속도",
  unit: " m/s²",
  min: 0,
  max: 2.5,
  step: 0.25,
  initial: 2,
  presets: [0, 2, 2.5],
  at(a) {
    const { left, right, weight } = truckLoad(a, 0.6)
    const x = (0.15 * (right - left)) / weight
    const focus: Point = [x, 0, 0]
    return {
      center: [0, 0, 0.3],
      radius: 0.64,
      focus,
      strokes: [
        {
          points: [
            [-0.15, 0, 0],
            [-0.15, 0, 0.6],
            [0.15, 0, 0.6],
            [0.15, 0, 0],
          ],
          tone: "slate",
          kind: "link",
        },
        {
          points: [
            [-0.15, 0, 0],
            [0.15, 0, 0],
          ],
          tone: "slate",
        },
        { points: [focus, [x, 0, 0.42]], tone: "blue", kind: "arrow" },
        {
          points: [
            [0, 0, 0.6],
            [0, 0, 0.18],
          ],
          tone: "red",
          kind: "arrow",
        },
      ],
      dots: [{ at: [0, 0, 0.6], tone: "red" }],
      result:
        "작용점이 중앙에서 오른쪽으로 " +
        (x * 100).toFixed(1) +
        " cm 이동했습니다.",
    }
  },
}
export const elbowExperiment: Experiment = {
  title: "팔꿈치가 굽은 수평 로봇 팔",
  target: "End-effector",
  control: "팔꿈치 각도",
  unit: "°",
  min: 0,
  max: 90,
  initial: 0,
  step: 5,
  presets: [0, 60, 90],
  at(q) {
    const { c, s, fx, fy, t1, t2 } = elbowLoads(q, 2)
    const focus: Point = [1 + c, s, 0]
    const x = 1 + c / 2,
      y = s / 2
    return {
      center: [1, 0.35, 0],
      radius: 1.5,
      focus,
      strokes: [
        { points: [[0, 0, 0], [1, 0, 0], focus], kind: "link", tone: "slate" },
        {
          points: [
            [0.5, 0, 0],
            [0.5, 0.15, 0],
          ],
          kind: "arrow",
          tone: "red",
        },
        {
          points: [
            [x, y, 0],
            [x + 0.1 * fx, y + 0.1 * fy, 0],
          ],
          kind: "arrow",
          tone: "red",
        },
      ],
      dots: [
        { at: [0, 0, 0], kind: "joint", tone: "blue" },
        { at: [1, 0, 0], kind: "joint", tone: "teal" },
      ],
      result: "어깨 " + t1.toFixed(2) + " · 팔꿈치 " + t2.toFixed(2) + " N·m",
    }
  },
}
