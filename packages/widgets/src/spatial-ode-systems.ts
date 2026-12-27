import { springState } from "@workspace/kinematics/ode-systems"
import { formatValue as fmt } from "./sample-data"
import type { Experiment, Point, Stroke } from "./spatial-types"

export const odeSystemsExperiment: Experiment = {
  title: "같은 위치에서 서로 반대 방향으로 출발하면 어떻게 될까요?",
  target: "오른쪽으로 출발한 북쪽 질량",
  control: "출발 후 지난 시간",
  unit: "s",
  min: 0,
  max: 4,
  step: 0.01,
  initial: 0,
  presets: [0, 0.5, 2],
  at(t) {
    const strokes: Stroke[] = []
    const dots = [1, -1].map((v0) => {
      const { x, v } = springState(t, v0, 0)
      const y = v0 * 0.6
      const at: Point = [x, y, 0.15]
      const tone = v0 > 0 ? ("amber" as const) : ("blue" as const)
      strokes.push(
        {
          points: [
            [-1.2, y, 0],
            [1.2, y, 0],
          ],
          tone: "slate",
        },
        {
          points: Array.from({ length: 17 }, (_, i) => [
            -1.2 + ((1.2 + x) * i) / 16,
            y + (i === 0 || i === 16 ? 0 : i % 2 ? 0.086 : -0.086),
            0.15,
          ]),
          tone: "teal",
        }
      )
      if (Math.abs(v) > 1e-9)
        strokes.push({
          points: [at, [x + 0.25 * v, y, 0.15]],
          tone,
          kind: "arrow",
        })
      return { at, tone, x, v }
    })
    return {
      center: [0, 0, 0],
      radius: 2,
      focus: dots[0]!.at,
      strokes,
      dots: dots.map(({ at, tone }) => ({ at, tone, kind: "box" })),
      result: dots
        .map(
          ({ x, v }, i) =>
            `${i === 0 ? "북쪽" : "남쪽"} ${fmt(x)} m, ${fmt(v)} m/s`
        )
        .join(" · "),
    }
  },
}
