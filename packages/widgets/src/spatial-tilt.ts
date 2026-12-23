import {
  DEG,
  bodyFrame,
  restReading,
  rollBand,
} from "@workspace/kinematics/sensor-angles"
import type { Experiment, Point, Stroke } from "./spatial-types"

/** The roll of both boxes, the error of one reading in g, and the pixels of the picture. */
export const ROLL = 20
export const ERROR = 0.01
/** Metres that stand for a reading of 1 g. */
export const ONE_G = 0.75
const HALF: Point = [0.32, 0.2, 0.07]
export const FIRST: Point = [0, 0, 0.85]
export const SECOND: Point = [1.25, 0, 0.85]

type Frame = ReturnType<typeof bodyFrame>

/** The world point of the body point (x, y, z) of a box with this frame and centre. */
const place = (frame: Frame, centre: Point, [x, y, z]: Point): Point => [
  centre[0] + frame[0][0] * x + frame[0][1] * y + frame[0][2] * z,
  centre[1] + frame[1][0] * x + frame[1][1] * y + frame[1][2] * z,
  centre[2] + frame[2][0] * x + frame[2][1] * y + frame[2][2] * z,
]

/** The twelve edges of the box as four strokes: bottom face, top face and two bent posts. */
function box(frame: Frame, centre: Point, tone: Stroke["tone"]): Stroke[] {
  const [a, b, c] = HALF
  const corner = (x: number, y: number, z: number) =>
    place(frame, centre, [x * a, y * b, z * c])
  const face = (z: number) => [
    corner(-1, -1, z),
    corner(1, -1, z),
    corner(1, 1, z),
    corner(-1, 1, z),
    corner(-1, -1, z),
  ]
  return [
    { tone, kind: "link", points: face(-1) },
    { tone, kind: "link", points: face(1) },
    ...[
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([x, y]): Stroke => ({
      tone,
      kind: "link",
      points: [corner(x!, y!, -1), corner(x!, y!, 1)],
    })),
  ]
}

const sign = (value: number) => value.toFixed(3).replace("-", "−")

/**
 * A box with an accelerometer, rolled by 20 degrees and pitched by the slider. The arrow of
 * length 1 g that the sensor measures points up. It splits into the part along the nose of the
 * box (a_x) and the part across it (a_y, a_z), and only that second part carries the roll.
 * A second box, turned by 90 degrees about the vertical, reads the same three numbers.
 */
export const tilt: Experiment = {
  title: "세 축 가속도계가 읽는 중력",
  target: "roll을 정하는 화살표의 끝",
  control: "pitch",
  unit: "°",
  min: 0,
  max: 89,
  step: 1,
  initial: 60,
  presets: [0, 60, 80, 89],
  at(degrees) {
    const frame = bodyFrame(ROLL * DEG, degrees * DEG, 0)
    const turned = bodyFrame(ROLL * DEG, degrees * DEG, 90 * DEG)
    const [ax, ay, az] = restReading(ROLL * DEG, degrees * DEG)
    const up: Point = [FIRST[0], FIRST[1], FIRST[2] + ONE_G]
    // The measured arrow minus its part along the nose: a_y and a_z in the frame of the box.
    const across = place(frame, FIRST, [0, ONE_G * ay, ONE_G * az])
    const band = rollBand(degrees * DEG, ERROR)
    const pitchBand = Math.asin(ERROR) / DEG
    return {
      center: [0.62, 0, 0.95],
      radius: 1.2,
      focus: across,
      strokes: [
        ...box(turned, SECOND, "slate"),
        {
          tone: "slate",
          kind: "arrow",
          points: [SECOND, place(turned, SECOND, [0.55, 0, 0])],
        },
        ...box(frame, FIRST, "blue"),
        {
          tone: "red",
          kind: "arrow",
          points: [FIRST, place(frame, FIRST, [0.55, 0, 0])],
        },
        { tone: "teal", kind: "arrow", points: [FIRST, up] },
        { tone: "violet", kind: "arrow", points: [FIRST, across] },
        { tone: "slate", kind: "line", points: [across, up] },
      ],
      dots: [],
      result: `읽은 값 (${sign(ax)}, ${sign(ay)}, ${sign(az)}) g · roll을 정하는 화살표 ${Math.hypot(ay, az).toFixed(3)} g · 0.01 g 틀리면 roll ±${(band! / DEG).toFixed(2)}°, pitch ±${pitchBand.toFixed(2)}°`,
    }
  },
}
