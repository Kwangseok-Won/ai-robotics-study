import { aroundCircle } from "@workspace/kinematics/reward-design"

import type { Experiment, Point } from "./spatial-types"

/** From the middle of the circle to the goal and the radius of the circle, in m. */
const DISTANCE = 4
const RADIUS = 1
/** Height of the hill at the goal. It loses 0.5 m for every metre away from the goal. */
const TOP = 3
const SLOPE = 0.5

const heightAt = (distance: number) => TOP - SLOPE * distance

/** On the floor: the goal is at the origin, the robot starts on the far side of the circle. */
const floor = (turn: number): Point => [
  -DISTANCE - RADIUS * Math.cos(turn),
  RADIUS * Math.sin(turn),
  0,
]
const raise = ([x, y]: Point): Point => [x, y, heightAt(Math.hypot(x, y))]
const along = (from: number, to: number) =>
  Array.from({ length: 49 }, (_, i) => floor(from + ((to - from) * i) / 48))
/** A place on the side of the hill where the robot drives, `side` degrees off the middle. */
const onHill = (distance: number, side: number): Point => {
  const turn = (side * Math.PI) / 180
  return [
    -distance * Math.cos(turn),
    distance * Math.sin(turn),
    heightAt(distance),
  ]
}
/** Lines of equal height and lines straight up to the goal. */
const HILL: Point[][] = [
  ...(
    [
      [1, 180],
      [3, 75],
      [5, 38],
    ] as const
  ).map(([distance, wide]) =>
    Array.from({ length: 49 }, (_, i) => onHill(distance, (i / 24 - 1) * wide))
  ),
  ...[-38, 0, 38].map((side) => [onHill(5, side), onHill(0, side)]),
]

/** Metres climbed and descended after `degrees` on the circle. */
export function climb(degrees: number) {
  const { closer, away } = aroundCircle(
    DISTANCE,
    RADIUS,
    (degrees * Math.PI) / 180
  )
  return { up: SLOPE * closer, down: SLOPE * away }
}

const metres = (value: number) =>
  (Math.abs(value) < 0.005 ? 0 : value).toFixed(2)

/** The potential as a hill with its top above the goal. */
export const reward: Experiment = {
  title: "목적지가 꼭대기인 언덕에서 원을 도는 로봇",
  target: "언덕 위의 로봇",
  control: "원을 돈 각도",
  unit: "°",
  min: 0,
  max: 360,
  step: 10,
  initial: 120,
  presets: [120, 180, 360],
  at(degrees) {
    const turn = (degrees * Math.PI) / 180
    const robot = floor(turn)
    const { up, down } = climb(degrees)
    const goal: Point = [0, 0, 0]
    return {
      center: [-2.2, 0, 1.2],
      radius: 4.2,
      focus: raise(robot),
      strokes: [
        ...HILL.map((points) => ({
          tone: "slate" as const,
          kind: "line" as const,
          points,
        })),
        { tone: "slate", kind: "link", points: [goal, raise(goal)] },
        { tone: "violet", kind: "line", points: along(0, 2 * Math.PI) },
        { tone: "violet", kind: "line", points: [robot, raise(robot)] },
        {
          tone: "teal",
          kind: "line",
          points: along(0, Math.PI).map(raise),
        },
        {
          tone: "red",
          kind: "line",
          points: along(Math.PI, 2 * Math.PI).map(raise),
        },
      ],
      dots: [
        { at: raise(goal), tone: "blue", kind: "point" },
        { at: robot, tone: "violet", kind: "robot" },
      ],
      result: `지금까지 ${metres(up)} m 올라가고 ${metres(down)} m 내려왔습니다. 출발한 곳보다 ${metres(up - down)} m 높습니다.`,
    }
  },
}
