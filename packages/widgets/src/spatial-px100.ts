import { px100Pose } from "@workspace/kinematics/px100"
import type { Experiment, Point } from "./spatial-types"

// Lab 5/6 to Lab 9 with the waist already at 90°. The sum of
// pitch angles stays zero even though their axes are not coincident.
const pose = (percent: number) => {
  const t = percent / 100
  return px100Pose([90, -45 + 45 * t, -90 * t, 45 + 45 * t])
}
const metres = ([x, y, z]: Point): Point => [x / 1000, y / 1000, z / 1000]
const path = Array.from({ length: 101 }, (_, i) => metres(pose(i).points[4]))

export const px100Experiment: Experiment = {
  title: "도구 방향을 유지하면서 손끝 옮기기",
  target: "End-effector",
  control: "두 자세 사이의 진행률",
  unit: "%",
  min: 0,
  max: 100,
  step: 1,
  initial: 0,
  presets: [0, 50, 100],
  at(percent) {
    const { points } = pose(percent)
    const arm = points.map(metres)
    const tip = arm[4]!
    return {
      center: [0, 0.075, 0.155],
      radius: 0.22,
      focus: tip,
      strokes: [
        { tone: "slate", points: pose(0).points.map(metres) },
        { tone: "teal", points: path },
        { tone: "blue", kind: "link", points: arm },
        {
          tone: "red",
          kind: "arrow",
          points: [tip, [tip[0], tip[1] + 0.055, tip[2]]],
        },
      ],
      dots: arm.slice(1, 4).map((at) => ({ at, tone: "slate", kind: "joint" })),
      result: `도구 앞쪽은 +y 방향 · y ${points[4][1].toFixed(3)} mm · 높이 ${points[4][2].toFixed(3)} mm`,
    }
  },
}
