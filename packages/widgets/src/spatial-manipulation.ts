import { cupOnTray, type Cup } from "@workspace/kinematics/manipulation"

import type { Experiment, Point, Stroke } from "./spatial-types"

/** A slim cup. The tray lies at the height of 1 m and accelerates to the east. */
export const CUP: Cup = { height: 0.1, radius: 0.035, mu: 0.5 }
const TRAY = 1
const RIM = 0.16
/** The arrow of the force goes on beyond the centre of mass, so that it shows above the cup. */
const REACH = 1.9

const ring = (
  x: number,
  z: number,
  radius: number,
  tone: Stroke["tone"]
): Stroke => ({
  tone,
  points: Array.from({ length: 33 }, (_, i): Point => {
    const angle = (i * Math.PI) / 16
    return [x + radius * Math.cos(angle), radius * Math.sin(angle), z]
  }),
})

/** Lines from `bottom` to `top` around a circle, for the side of a cup or of a cone. */
const sides = (
  count: number,
  line: (cos: number, sin: number) => [Point, Point],
  tone: Stroke["tone"]
) =>
  Array.from({ length: count }, (_, i): Stroke => {
    const angle = (2 * Math.PI * i) / count
    return { tone, points: line(Math.cos(angle), Math.sin(angle)) }
  })

export const manipulation: Experiment = {
  title: "가속하는 쟁반 위의 컵",
  target: "쟁반이 컵을 미는 점",
  control: "쟁반의 가속도",
  unit: "g",
  min: 0,
  max: 0.6,
  step: 0.05,
  initial: 0.2,
  presets: [0.2, 0.4, 0.6],
  at(acceleration) {
    const { height, radius, mu } = CUP
    const { offset, slides, tips } = cupOnTray(CUP, acceleration)
    const foot: Point = [-offset, 0, TRAY]
    const cup = tips ? "red" : "blue"
    // The friction cone at the place where the force of the tray acts.
    const wide = mu * height
    return {
      center: [0, 0, TRAY + 0.06],
      radius: 0.22,
      focus: foot,
      strokes: [
        {
          tone: "slate",
          points: [
            [-0.17, -0.1, TRAY],
            [0.17, -0.1, TRAY],
            [0.17, 0.1, TRAY],
            [-0.17, 0.1, TRAY],
            [-0.17, -0.1, TRAY],
          ],
        },
        ring(0, TRAY, radius, cup),
        ring(0, TRAY + RIM, radius, cup),
        ...sides(
          6,
          (cos, sin) => [
            [radius * cos, radius * sin, TRAY],
            [radius * cos, radius * sin, TRAY + RIM],
          ],
          cup
        ),
        ring(-offset, TRAY + height, wide, "teal"),
        ...sides(
          12,
          (cos, sin) => [
            foot,
            [-offset + wide * cos, wide * sin, TRAY + height],
          ],
          "teal"
        ),
        {
          tone: slides ? "red" : "violet",
          kind: "arrow",
          points: [foot, [(REACH - 1) * offset, 0, TRAY + REACH * height]],
        },
        ...(acceleration > 0
          ? [
              {
                tone: "amber" as const,
                kind: "arrow" as const,
                points: [
                  [0.06, -0.075, TRAY],
                  [0.06 + 0.18 * acceleration, -0.075, TRAY],
                ] as Point[],
              },
            ]
          : []),
      ],
      dots: [{ at: [0, 0, TRAY + height], tone: "violet", kind: "point" }],
      result: `미는 점이 ${(100 * offset).toFixed(1)} cm 뒤로 감 · ${
        tips ? "컵이 넘어감" : "컵이 서 있음"
      }`,
    }
  },
}
