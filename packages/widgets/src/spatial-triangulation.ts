import { SIGHT, sightWithError } from "@workspace/kinematics/triangulation"
import type { Experiment, Point } from "./spatial-types"

const DEG = Math.PI / 180
/** How far the two lines of sight are drawn. */
const REACH = 4.2

const along = (from: Point, direction: Point, length: number): Point => [
  from[0] + length * direction[0],
  from[1] + length * direction[1],
  from[2] + length * direction[2],
]
const post = ([x, y, z]: Point): [Point, Point] => [
  [x, y, 0],
  [x, y, z],
]

/**
 * Two cameras half a metre apart look at a ball three metres away. The second camera reports a
 * direction that is off by the chosen angle, so the two lines of sight pass each other in space.
 */
export const triangulation: Experiment = {
  title: "공간에서 엇갈리는 두 시선",
  target: "두 시선에서 구한 공의 위치",
  control: "두 번째 카메라의 방향 오차",
  unit: "°",
  min: 0,
  max: 2,
  step: 0.1,
  initial: 0.5,
  presets: [0, 0.5, 2],
  at(degrees) {
    const [first, second] = SIGHT.cameras
    const { u1, u2, p1, p2, mid, gap, miss } = sightWithError(degrees * DEG)
    return {
      center: [0, 2.1, 0.8],
      radius: 2.6,
      focus: mid,
      strokes: [
        { tone: "slate", kind: "link", points: [first, second] },
        { tone: "slate", points: post(first) },
        { tone: "slate", points: post(second) },
        { tone: "slate", points: post(SIGHT.ball) },
        { tone: "blue", points: [first, along(first, u1, REACH)] },
        { tone: "red", points: [second, along(second, u2, REACH)] },
        { tone: "violet", kind: "link", points: [p1, p2] },
      ],
      dots: [
        { at: first, tone: "blue", kind: "camera" },
        { at: second, tone: "red", kind: "camera" },
        { at: SIGHT.ball, tone: "teal", kind: "point" },
      ],
      result: `두 시선 사이의 틈 ${(100 * gap).toFixed(1)} cm · 공에서 ${(100 * miss).toFixed(1)} cm 벗어남`,
    }
  },
}
