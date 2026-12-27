import { dhRow, type DhPoint } from "./dh-row"
import type { Experiment, Point } from "./spatial-types"

const metres = ([x, y, z]: DhPoint): Point => [x / 100, y / 100, z / 100]
const path = Array.from({ length: 73 }, (_, i) =>
  metres(dhRow(90, 1, i * 2.5).marker)
)

export const dhExperiment: Experiment = {
  title: "기울어진 축을 중심으로 도는 표식",
  target: "표식 M",
  control: "회전각 φ",
  unit: "°",
  min: 0,
  max: 180,
  step: 10,
  initial: 90,
  presets: [0, 90, 180],
  at(phi) {
    const { origin, marker } = dhRow(90, 1, phi)
    const focus = metres(marker),
      pivot = metres(origin)
    return {
      center: [0.015, -0.005, 0],
      radius: 0.022,
      focus,
      strokes: [
        {
          tone: "slate",
          kind: "link",
          points: [
            [0, 0, 0],
            [0.02, 0, 0],
          ],
        },
        {
          tone: "teal",
          kind: "arrow",
          points: [
            [0, 0, 0],
            [0, 0, 0.01],
          ],
        },
        {
          tone: "blue",
          kind: "arrow",
          points: [
            [0.02, 0, 0],
            [0.02, -0.016, 0],
          ],
        },
        { tone: "violet", kind: "link", points: [pivot, focus] },
        { tone: "amber", points: path },
      ],
      dots: [{ at: pivot, kind: "joint", tone: "blue" }],
      result: `M (${marker.map((v) => v.toFixed(3)).join(", ")}) cm`,
    }
  },
}
