import {
  LOOPS,
  LOOP_RADIUS,
  STRONGEST,
  circleFlight,
} from "@workspace/kinematics/quadrotor-tracking"
import type { Experiment, Point } from "./spatial-types"

/** Height of the circle over the floor in m, as in equation (36) of arXiv:2109.01365. */
const HEIGHT = 5
/** Newtons per metre of arrow. */
const FORCE_SCALE = 10
/** Length of a rotor arm in m: four times the real one, to be seen from outside. */
const ARM = 0.56

const drone: Point = [LOOP_RADIUS, 0, HEIGHT]
/** End of a thrust arrow. The centre of the circle is to the west of the drone. */
const thrustEnd = (lean: number, newtons: number): Point => [
  drone[0] - (newtons / FORCE_SCALE) * Math.sin(lean),
  0,
  HEIGHT + (newtons / FORCE_SCALE) * Math.cos(lean),
]
const circle = (height: number) =>
  Array.from({ length: 73 }, (_, i): Point => {
    const angle = (i * Math.PI) / 36
    return [
      LOOP_RADIUS * Math.cos(angle),
      LOOP_RADIUS * Math.sin(angle),
      height,
    ]
  })

/** A drone on the level loops of Table VI: how far it leans and how hard its rotors push. */
export const rollout: Experiment = {
  title: "반지름 5 m인 원을 도는 드론의 기울기",
  target: "드론",
  control: "속력",
  unit: "m/s",
  min: 0,
  max: 16,
  step: 0.1,
  initial: LOOPS.A.speed,
  presets: [LOOPS.A.speed, LOOPS.B.speed, LOOPS.C.speed],
  at(speed) {
    const { thrust, lean, feasible } = circleFlight(speed)
    const along = ARM * Math.cos(lean)
    const up = ARM * Math.sin(lean)
    return {
      center: [0, 0, 4],
      radius: 6.7,
      focus: drone,
      strokes: [
        { tone: "slate", points: circle(0) },
        { tone: "teal", points: circle(HEIGHT) },
        { tone: "slate", points: [[LOOP_RADIUS, 0, 0], drone] },
        {
          tone: "violet",
          kind: "link",
          points: [
            [drone[0] - along, 0, HEIGHT - up],
            [drone[0] + along, 0, HEIGHT + up],
          ],
        },
        {
          tone: "violet",
          kind: "link",
          points: [
            [drone[0], -ARM, HEIGHT],
            [drone[0], ARM, HEIGHT],
          ],
        },
        // As far as an arrow of the largest thrust reaches, from upright to level.
        {
          tone: "red",
          points: Array.from({ length: 25 }, (_, i) =>
            thrustEnd((i * Math.PI) / 48, STRONGEST)
          ),
        },
        {
          tone: "blue",
          kind: "arrow",
          points: [drone, thrustEnd(lean, thrust)],
        },
      ],
      dots: [],
      result: `기울기 ${((lean * 180) / Math.PI).toFixed(1)}° · 필요한 추력 ${thrust.toFixed(1)} N · ${feasible ? "낼 수 있음" : `한계 ${STRONGEST} N을 넘음`}`,
    }
  },
}
