import { tfWall } from "@workspace/kinematics/tf-wall"
import { fmt } from "./friction-shared"
import type { Experiment, Point } from "./spatial-types"

export const tfExperiment: Experiment = {
  title: "라이다의 측정 시각을 무시하면",
  target: "최신 자세로 놓은 점",
  control: "수신 지연",
  unit: "초",
  min: 0,
  max: 1,
  initial: 0,
  step: 0.1,
  presets: [0, 0.5, 1],
  at(delay) {
    const { base, sensor, displayed, error } = tfWall(delay, "latest")
    const laser: Point = [sensor, 1, 0.4]
    const focus: Point = [displayed, 1, 0.4]
    return {
      center: [3, 1, 0.4],
      radius: 2.5,
      focus,
      strokes: [
        {
          tone: "slate",
          points: [
            [4, 0, 0],
            [4, 2, 0],
            [4, 2, 1],
            [4, 0, 1],
            [4, 0, 0],
          ],
        },
        {
          tone: "teal",
          points: [
            [4, 0, 0.4],
            [4, 2, 0.4],
          ],
        },
        { tone: "blue", kind: "link", points: [[base, 1, 0], laser] },
        { tone: "violet", points: [laser, focus] },
      ],
      dots: [
        { tone: "blue", at: laser, kind: "joint" },
        { tone: "blue", at: [base, 1, 0], kind: "robot" },
      ],
      result: `센서 x = ${fmt(sensor)} m · 표시 x = ${fmt(displayed)} m · 오차 ${fmt(error)} m`,
    }
  },
}
