import { ARM, forward, twoPostures } from "@workspace/kinematics/arm-triangles"
import type { Experiment, Point, Stroke } from "./spatial-types"

const DEG = Math.PI / 180
/** The shoulder is this high above the table, on a column that turns about its axis. */
export const SHOULDER_HEIGHT = 0.2
/** The cup stands on the table this far from the column. */
export const CUP_RADIUS = 0.35
const { l1, l2 } = ARM

/**
 * The triangle in the vertical plane through the column and the cup: horizontal distance
 * from the column and height above the shoulder. It is the same for every direction.
 */
export const triangle = twoPostures(l1, l2, [CUP_RADIUS, -SHOULDER_HEIGHT])!
/** The elbow above the line to the cup, and the mirror posture with the elbow below it. */
export const above = forward(l1, l2, triangle.lefty)
export const below = forward(l1, l2, triangle.righty)

const circle: Stroke = {
  tone: "slate",
  points: Array.from({ length: 49 }, (_, i): Point => {
    const angle = (i * Math.PI) / 24
    return [CUP_RADIUS * Math.cos(angle), CUP_RADIUS * Math.sin(angle), 0]
  }),
}
const degrees = (radians: number) =>
  (radians / DEG).toFixed(1).replace("-", "−")

/** A point of the vertical plane in the direction `phi`, counted from east towards north. */
const lift =
  (phi: number) =>
  ([r, z]: readonly [number, number]): Point => [
    r * Math.cos(phi),
    r * Math.sin(phi),
    SHOULDER_HEIGHT + z,
  ]

export const triangles: Experiment = {
  title: "밑동을 돌려도 같은 삼각형",
  target: "컵",
  control: "컵의 방향",
  unit: "°",
  min: -180,
  max: 180,
  step: 5,
  initial: 30,
  presets: [-60, 30, 120],
  at(direction) {
    const place = lift(direction * DEG)
    const shoulder = place([0, 0])
    const cup = place([CUP_RADIUS, -SHOULDER_HEIGHT])
    return {
      center: [0, 0, 0.15],
      radius: 0.5,
      focus: cup,
      strokes: [
        circle,
        { tone: "slate", kind: "link", points: [[0, 0, 0], shoulder] },
        { tone: "teal", points: [shoulder, cup] },
        { tone: "red", points: [shoulder, place(below.elbow), cup] },
        {
          tone: "blue",
          kind: "link",
          points: [shoulder, place(above.elbow), cup],
        },
      ],
      dots: [shoulder, place(above.elbow)].map((at) => ({
        at,
        tone: "slate" as const,
        kind: "joint" as const,
      })),
      result: `밑동 ${degrees(direction * DEG)}° · 어깨 ${degrees(triangle.lefty.theta1)}° · 팔꿈치 ${degrees(-triangle.lefty.theta2)}° · 어깨에서 컵까지 ${triangle.d.toFixed(3)} m`,
    }
  },
}
