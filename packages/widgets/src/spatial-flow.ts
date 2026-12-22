import { turningVelocity, type Vec2 } from "@workspace/kinematics/flow"

import type { Experiment, Point, Stroke } from "./spatial-types"

/** Turning rate of the robot in rad/s and the radius of its circle in meters. */
export const RATE = 0.5
export const CIRCLE = 4
/** Drawn length of an arrow for 1 m/s. */
export const REACH = 2

const flat = ([x, y]: Vec2): Point => [x, y, 0]

/** Part of a circle about a point of the x axis, from `from` to `to` degrees. */
const arc = (
  middle: number,
  radius: number,
  from: number,
  to: number,
  tone: Stroke["tone"]
): Stroke => ({
  tone,
  points: Array.from({ length: 49 }, (_, i): Point => {
    const angle = ((from + ((to - from) * i) / 48) * Math.PI) / 180
    return [middle + radius * Math.cos(angle), radius * Math.sin(angle), 0]
  }),
})

/**
 * A robot drives on a circle, and an imagined plate turns with it. A post at the origin of
 * {s} reads the velocity of the plate there, which is v_s of the robot's spatial twist.
 */
export const flow: Experiment = {
  title: "도는 로봇과 원점에 선 말뚝",
  target: "원점의 말뚝",
  control: "말뚝에서 회전축까지",
  unit: "m",
  min: 0,
  max: 8,
  step: 1,
  initial: 4,
  presets: [0, 4, 8],
  at(distance) {
    const axis: Vec2 = [distance, 0]
    const robot: Vec2 = [distance, CIRCLE]
    const velocity = (place: Vec2) => turningVelocity(RATE, axis, place)
    const arrow = (place: Vec2, tone: Stroke["tone"]): Stroke => {
      const [vx, vy] = velocity(place)
      return {
        tone,
        kind: "arrow",
        points: [
          flat(place),
          [place[0] + REACH * vx, place[1] + REACH * vy, 0],
        ],
      }
    }
    const speed = (place: Vec2) => Math.hypot(...velocity(place)).toFixed(1)
    return {
      // The lines E and N cross at the origin of {s}, where the post stands.
      center: [0, 0, 0],
      radius: 12,
      focus: [0, 0, 0],
      strokes: [
        arc(distance, CIRCLE, 0, 360, "blue"),
        ...(distance > 0
          ? [
              arc(distance, distance, 120, 240, "teal"),
              { tone: "slate" as const, points: [flat(axis), flat([0, 0])] },
              arrow([0, 0], "red"),
            ]
          : []),
        { tone: "slate", points: [flat(axis), flat(robot)] },
        { tone: "slate", kind: "link", points: [flat(axis), [distance, 0, 4]] },
        arrow(robot, "blue"),
      ],
      dots: [{ at: flat(robot), tone: "blue", kind: "robot" }],
      result: `말뚝이 읽는 속도 ${speed([0, 0])} m/s · 로봇 ${speed(robot)} m/s`,
    }
  },
}
