import type { Experiment, Point } from "./spatial-types"
import { svgNum } from "./svg-number"

// Length unit = 10 cm. The camera slides along y while the mount turns.
function tipAt(degrees: number): Point {
  const a = (degrees * Math.PI) / 180
  return [0.1 * Math.cos(a), (0.1 * degrees) / 90, -0.1 * Math.sin(a)]
}
const path = Array.from({ length: 19 }, (_, i) => tipAt(i * 5))

export const handEyeExperiment: Experiment = {
  title: "카메라와 함께 움직이는 손끝",
  target: "손끝",
  control: "카메라 회전각",
  unit: "°",
  min: 0,
  max: 90,
  step: 5,
  initial: 0,
  presets: [0, 45, 90],
  at(degrees) {
    const focus = tipAt(degrees)
    const camera: Point = [0, focus[1], 0]
    return {
      center: [0.05, 0.05, -0.05],
      radius: 0.15,
      focus,
      strokes: [
        {
          tone: "blue",
          points: [
            [0, 0, 0],
            [0, 0.1, 0],
          ],
        },
        { tone: "violet", points: path },
        { tone: "slate", kind: "link", points: [camera, focus] },
      ],
      dots: [{ at: camera, tone: "blue", kind: "joint" }],
      result: `월드에서 본 손끝 (${focus.map((x) => svgNum(x * 100)).join(", ")}) cm`,
    }
  },
}
