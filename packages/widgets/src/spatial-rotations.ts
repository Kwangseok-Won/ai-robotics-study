import {
  column,
  firstOrderFrame,
  frameShape,
  type Vec3,
} from "@workspace/kinematics/small-rotations"

import type { Experiment, Point, Stroke } from "./spatial-types"

/** The frame turns once about this slanted axis (east, north, up). */
export const AXIS: Vec3 = [1 / 3, 2 / 3, 2 / 3]
/** The origin of the frame floats above the ground, so that no axis dips below it. */
const HEIGHT = 1.2
const from = ([x, y, z]: Vec3): Point => [x, y, z + HEIGHT]
const ORIGIN = from([0, 0, 0])
const TONES = ["red", "teal", "blue"] as const

/** The frame after `steps` first-order steps that add up to one turn. */
export const frameAfterTurn = (steps: number) =>
  firstOrderFrame(AXIS, (2 * Math.PI) / steps, steps)

export const rotations: Experiment = {
  title: "작은 걸음으로 한 바퀴 돌린 좌표계",
  target: "한 바퀴 뒤 첫째 축의 끝",
  control: "한 바퀴를 나눈 걸음 수",
  unit: "걸음",
  min: 36,
  max: 360,
  step: 36,
  initial: 36,
  presets: [36, 72, 360],
  at(steps) {
    const frame = frameAfterTurn(steps)
    const { lengths, angles, determinant } = frameShape(frame)
    // The way of the tip of the first axis, one point for each step.
    const way = Array.from({ length: steps + 1 }, (_, i) =>
      from(column(firstOrderFrame(AXIS, (2 * Math.PI) / steps, i), 0))
    )
    const exact: Stroke[] = [0, 1, 2].map((j) => ({
      tone: "slate",
      points: [ORIGIN, from([0, 1, 2].map((i) => (i === j ? 1 : 0)) as never)],
    }))
    const turned: Stroke[] = [0, 1, 2].map((j) => ({
      tone: TONES[j]!,
      kind: "arrow",
      points: [ORIGIN, from(column(frame, j))],
    }))
    return {
      center: ORIGIN,
      radius: 2,
      focus: from(column(frame, 0)),
      strokes: [
        {
          tone: "violet",
          points: [
            from(AXIS.map((v) => -0.5 * v) as never),
            from(AXIS.map((v) => 1.7 * v) as never),
          ],
        },
        ...exact,
        { tone: "amber", points: way },
        ...turned,
      ],
      dots: [{ at: ORIGIN, tone: "slate", kind: "point" }],
      result: `세 축의 길이 ${lengths.map((v) => v.toFixed(3)).join(", ")} · 둘째와 셋째 축 사이 ${((angles[2]! * 180) / Math.PI).toFixed(1)}° · 부피 ${determinant.toFixed(3)}배`,
    }
  },
}
