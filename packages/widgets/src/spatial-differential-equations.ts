import { cartSolution } from "@workspace/kinematics/differential-equations"
import { formatValue as fmt } from "./sample-data"
import type { Experiment, Point, Stroke } from "./spatial-types"

const lanes = [
  { v0: 0, y: 1.25, tone: "blue", name: "북쪽" },
  { v0: 2, y: 0, tone: "amber", name: "가운데" },
  { v0: 4, y: -1.25, tone: "teal", name: "남쪽" },
] as const

export const differentialEquationsExperiment: Experiment = {
  title: "세 카트의 속도가 가까워지면 위치도 가까워질까요?",
  target: "2 m/s를 유지하는 가운데 카트",
  control: "출발 후 지난 시간",
  unit: "s",
  min: 0,
  max: 2,
  step: 0.05,
  initial: 0,
  presets: [0, 1, 2],
  at(t) {
    const strokes: Stroke[] = []
    const carts = lanes.map(({ v0, y, tone, name }) => {
      const { x, v } = cartSolution(t, v0)
      const at: Point = [x, y, 0.28]
      strokes.push({
        points: [
          [0, y, 0],
          [6, y, 0],
        ],
        tone: "slate",
      })
      if (v > 0) {
        strokes.push({
          points: [at, [x + 0.4 * v, y, at[2]]],
          tone,
          kind: "arrow",
        })
      }
      return { at, tone, name, x, v }
    })
    return {
      center: [3, 0, 0],
      radius: 4,
      focus: carts[1]!.at,
      strokes,
      dots: carts.map(({ at, tone }) => ({ at, tone, kind: "box" })),
      result: carts
        .map(({ name, x, v }) => `${name} ${fmt(x)} m, ${fmt(v)} m/s`)
        .join(" · "),
    }
  },
}
