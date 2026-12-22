import {
  GRAVITY,
  gravityTorque,
  massPositions,
  unitArm,
  type Pair,
} from "@workspace/kinematics/lagrangian"
import type { Dot, Experiment, Point, Stroke } from "./spatial-types"

/** The arm swings in a vertical plane that is turned by 30 degrees from the east axis. */
const TURN = Math.PI / 6
/** Height of joint 1 over the floor in m. */
const POST = 0.6
const place = ([along, up]: Pair): Point => [
  along * Math.cos(TURN),
  along * Math.sin(TURN),
  POST + up,
]
/** Length of the arrow for the weight of 1 kg in m. */
const WEIGHT = 0.42
/**
 * The arrows stand this far in front of the arm in m. No link hides them there, and
 * from above, where they have no length, they stay under the joints.
 */
const FRONT = 0.06

const text = (value: number) =>
  (Math.abs(value) < 0.005 ? 0 : value).toFixed(2).replace("-", "−")
const weight = ([x, y, z]: Point): Stroke => {
  const [east, north] = [x + FRONT * Math.sin(TURN), y - FRONT * Math.cos(TURN)]
  return {
    tone: "red",
    kind: "arrow",
    points: [
      [east, north, z],
      [east, north, z - WEIGHT],
    ],
  }
}
const joint = (at: Point): Dot => ({ at, tone: "slate", kind: "joint" })

/** The arm of the lesson stands upright and rests. How much do its motors hold? */
export const lagrangian: Experiment = {
  title: "수직으로 세운 팔을 붙잡고 있는 토크",
  target: "추 2",
  control: "팔꿈치 각도",
  unit: "°",
  min: 0,
  max: 180,
  step: 5,
  initial: 0,
  presets: [0, 90, 180],
  at(degrees) {
    const theta: Pair = [0, (degrees * Math.PI) / 180]
    const [elbow, hand] = massPositions(theta, unitArm)
    const [first, second] = gravityTorque(theta, unitArm, GRAVITY)
    const shoulder = place([0, 0])
    const middle = place(elbow)
    const tip = place(hand)
    const floor: Point = [tip[0], tip[1], 0]
    return {
      center: [Math.cos(TURN), Math.sin(TURN), 0.7],
      radius: 1.25,
      focus: tip,
      strokes: [
        { tone: "slate", kind: "link", points: [[0, 0, 0], shoulder] },
        { tone: "slate", points: [tip, floor] },
        ...(hand[0] > 0.01
          ? [{ tone: "teal", points: [[0, 0, 0], floor] } satisfies Stroke]
          : []),
        { tone: "blue", kind: "link", points: [shoulder, middle, tip] },
        weight(middle),
        weight(tip),
      ],
      dots: [joint(shoulder), joint(middle)],
      result: `버티는 토크 joint 1 ${text(first)} N·m, joint 2 ${text(second)} N·m · joint 1에서 추 2까지 수평 거리 ${text(hand[0])} m`,
    }
  },
}
