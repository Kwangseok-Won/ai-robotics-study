import { projectBoard } from "@workspace/kinematics/transform-examples"
import type { Experiment, Point } from "./spatial-types"

export const projectiveExperiment: Experiment = {
  title: "렌즈 중심에서 판의 네 꼭짓점까지",
  target: "판의 오른쪽 먼 모서리 P",
  control: "기울기 sin θ",
  unit: "",
  min: 0,
  max: 0.6,
  initial: 0.6,
  step: 0.05,
  presets: [0, 0.3, 0.6],
  at(sine) {
    const { farY, depth, farWidth } = projectBoard(sine, 1)
    // Optical z points north. Camera y is down.
    const focus: Point = [2, depth, -farY]
    const corners: Point[] = [[-2, 4, 0], [2, 4, 0], focus, [-2, depth, -farY]]
    const camera: Point = [0, 0, 0]
    return {
      center: [0, 3, -1.6],
      radius: 5,
      focus,
      strokes: [
        { tone: "blue", points: [...corners, corners[0]!] },
        ...corners.map((point) => ({
          tone: "teal" as const,
          points: [camera, point],
        })),
      ],
      dots: [{ at: camera, tone: "slate", kind: "camera" }],
      result:
        "P 깊이 " +
        depth.toFixed(2) +
        " m · 사진 속 먼 변 " +
        farWidth.toFixed(1) +
        " px",
    }
  },
}
