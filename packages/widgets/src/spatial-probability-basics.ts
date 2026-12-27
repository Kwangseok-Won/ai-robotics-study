import { sensorReadings } from "@workspace/kinematics/probability-basics"
import type { Dot, Experiment } from "./spatial-types"

export const probabilityExperiment: Experiment = {
  title: "벽의 실제 위치와 센서가 추정한 위치",
  target: "네 번 측정한 벽 위치의 평균",
  control: "X에 더할 값",
  unit: "cm",
  min: -5,
  max: 5,
  step: 1,
  initial: 0,
  presets: [0, 2, 3],
  at(offset) {
    const { meanX, varX, x } = sensorReadings(offset)
    // Lateral separation only identifies the sample. Only east is measured.
    const dots: Dot[] = x.map((value, i) => ({
      at: [value / 100, (i - 1.5) * 0.02, 0],
      tone: "blue",
    }))
    return {
      center: [1, 0, 0],
      radius: 0.08,
      focus: [meanX / 100, 0, 0],
      strokes: [
        {
          points: [
            [1, -0.05, 0],
            [1, 0.05, 0],
          ],
          tone: "red",
          kind: "link",
        },
        {
          points: [
            [0.925, 0, 0],
            [1.075, 0, 0],
          ],
          tone: "slate",
        },
        ...dots.map(({ at, tone }) => ({
          points: [[at[0], 0, 0] as const, at],
          tone,
        })),
      ],
      dots,
      result: `실제 100 cm · 평균 ${meanX} cm · 분산 ${varX} cm²`,
    }
  },
}
