import { turnInput } from "@workspace/kinematics/machine-basics"

import { formatValue as fmt } from "./sample-data"
import type { Experiment, Point } from "./spatial-types"

const radius = 0.04
const axis: Point = [0, 0, 0]
const rim = (degrees: number, north: number): Point => {
  const q = (Math.PI * degrees) / 180
  return [-radius * Math.sin(q), north, radius * Math.cos(q)]
}
const outline = (north: number) =>
  Array.from({ length: 73 }, (_, i) => rim(5 * i, north))

/** Viewed from the south, the right tangent moves upward. */
export const liftExperiment: Experiment = {
  title: "드럼의 한 점과 상자의 이동 비교",
  target: "드럼에 붙인 표시",
  control: "모터가 돈 각도",
  unit: "°",
  min: 0,
  max: 720,
  initial: 360,
  presets: [0, 360, 720],
  step: 15,
  at(degrees) {
    const { drumDegrees, woundCm } = turnInput(degrees, 4, 100 * radius)
    const focus = rim(drumDegrees, 0)
    const load: Point = [radius, 0, -0.18 + woundCm / 100]
    return {
      center: [0, 0, -0.07],
      radius: 0.16,
      focus,
      strokes: [
        { points: outline(-0.025), tone: "slate" },
        { points: outline(0.025), tone: "slate" },
        {
          points: [
            [0, -0.045, 0],
            [0, 0.045, 0],
          ],
          tone: "slate",
          kind: "link",
        },
        { points: [axis, focus], tone: "blue", kind: "link" },
        {
          points: [rim(drumDegrees, -0.025), rim(drumDegrees, 0.025)],
          tone: "blue",
        },
        { points: [[radius, 0, 0], load], tone: "teal" },
      ],
      dots: [
        { at: axis, tone: "slate", kind: "joint" },
        { at: load, tone: "teal", kind: "box" },
      ],
      result: `드럼 회전각 ${drumDegrees}° · 상자가 올라간 거리 ${fmt(woundCm, 2)} cm`,
    }
  },
}
