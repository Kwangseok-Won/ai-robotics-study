import {
  advance,
  atAngle,
  bearings,
  slope,
  START,
  temperature,
  type Vec2,
} from "@workspace/kinematics/directional-derivative"
import { formatValue as fmt } from "./sample-data"
import type { Experiment, Point } from "./spatial-types"

// Rotate counterclockwise from the gradient. The blue segment and all
// candidate endpoints lie on the floor, so z stays in metres throughout.
const floor = ([x, y]: Vec2): Point => [x, y, 0]
const center = floor(START)
const circle = Array.from({ length: 73 }, (_, i) =>
  floor(advance(START, atAngle(5 * i), 1))
)
const [gx, gy] = bearings.up

export const probeDirection: Experiment = {
  title: "같은 거리에서 방향과 온도 비교하기",
  target: "1 m 이동한 센서의 위치",
  control: "그레이디언트에서 반시계 방향으로 돌린 각",
  unit: "°",
  min: 0,
  max: 180,
  step: 1,
  initial: 0,
  presets: [0, 90, 180],
  at(degrees) {
    const [c, s] = atAngle(degrees)
    const unit: Vec2 = [gx * c - gy * s, gy * c + gx * s]
    const end = advance(START, unit, 1)
    const focus = floor(end)
    return {
      center,
      radius: 1.3,
      focus,
      strokes: [
        { points: circle, tone: "slate" },
        {
          points: [center, floor(advance(START, bearings.up, 1.2))],
          tone: "red",
          kind: "arrow",
        },
        { points: [center, focus], tone: "blue", kind: "link" },
      ],
      dots: [{ at: center, tone: "slate", kind: "robot" }],
      result: `출발점의 방향 미분 ${fmt(slope(unit))} °C/m · 1 m 뒤 온도 ${fmt(temperature(end))} °C`,
    }
  },
}
