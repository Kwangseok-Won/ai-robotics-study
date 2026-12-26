import { solveJacobian } from "@workspace/kinematics/jacobian-lab"
import { formatValue } from "./sample-data"
import type { Experiment, Point, Stroke } from "./spatial-types"

// Two branches, obtained by exchanging the absolute headings of two equal links.
export const elbowBranches: Experiment = {
  title: "같은 끝점에 도달하는 두 자세",
  target: "두 자세의 공통 End-effector",
  control: "파란 팔의 팔꿈치 상대각",
  unit: "°",
  min: -90,
  max: 90,
  step: 1,
  initial: 90,
  presets: [90, 0, -90],
  at(angle) {
    const { x, y, det } = solveJacobian(angle)
    const start: Point = [0, 0, 0],
      joint: Point = [1, 0, 0],
      other: Point = [x - 1, y, 0],
      focus: Point = [x, y, 0]
    const split = angle !== 0
    return {
      center: [1, 0, 0],
      radius: 1.6,
      focus,
      strokes: [
        { points: [start, joint, focus], tone: "blue", kind: "link" },
        ...(split
          ? [
              {
                points: [start, other, focus],
                tone: "red",
                kind: "link",
              } satisfies Stroke,
            ]
          : []),
      ],
      dots: [
        { at: start, tone: "slate", kind: "joint" },
        { at: joint, tone: "blue", kind: "joint" },
        ...(split ? [{ at: other, tone: "red", kind: "joint" } as const] : []),
      ],
      result: split
        ? "파란 팔 det J = " +
          formatValue(det) +
          " · 붉은 팔 det J = " +
          formatValue(-det)
        : "두 자세가 겹칩니다. det J = 0",
    }
  },
}
