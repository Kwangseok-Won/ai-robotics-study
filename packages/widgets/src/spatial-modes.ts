import {
  modeParts,
  modes as modesOf,
  rotorMatrix,
  type Vec2,
} from "@workspace/kinematics/vibration"

import type { Dot, Experiment, Point, Stroke } from "./spatial-types"

const A = rotorMatrix()
const { ratios } = modesOf(A)
/** Each shaft is released with its first rotor at this angle in degrees. */
export const START = 5
/** Spokes are drawn with the angles this many times larger. */
export const ZOOM = 6
/** East coordinate of the two shafts, heights of the two rotors and length of a spoke. */
export const SHAFTS = [-1.6, 1.6] as const
export const HEIGHTS = [1.5, 3] as const
const SPOKE = 1.2
const DEG = Math.PI / 180

/** Height at which the shaft of mode 2 never turns: between the rotors, where the twist is 0. */
export const STILL = HEIGHTS[0] + (HEIGHTS[1] - HEIGHTS[0]) / (1 - ratios[1])

/** Angles in degrees of the two rotors of both shafts at a time in seconds. */
export function shaftAngles(seconds: number): [Vec2, Vec2] {
  const slow = modeParts(A, [START, START * ratios[0]], seconds)[0]
  const fast = modeParts(A, [START, START * ratios[1]], seconds)[1]
  return [slow, fast]
}

/** Twist of a shaft at a height: straight lines from the ground through both rotors. */
export const twistAt = ([first, second]: Vec2, height: number) =>
  height <= HEIGHTS[0]
    ? (first * height) / HEIGHTS[0]
    : first +
      ((second - first) * (height - HEIGHTS[0])) / (HEIGHTS[1] - HEIGHTS[0])

const spokeEnd = (east: number, height: number, degrees: number): Point => [
  east + SPOKE * Math.sin(ZOOM * degrees * DEG),
  -SPOKE * Math.cos(ZOOM * degrees * DEG),
  height,
]
const levels = Array.from({ length: 5 }, (_, i) => 0.75 * i)
const number = (value: number) => value.toFixed(2).replace("-", "−")

export const modes: Experiment = {
  title: "두 진동 모드로 비틀리는 축",
  target: "모드 2에서 돌지 않는 점",
  control: "놓은 뒤의 시간",
  unit: "초",
  min: 0,
  max: 1.02,
  step: 0.01,
  initial: 0,
  presets: [0, 0.19, 0.51],
  at(seconds) {
    const angles = shaftAngles(seconds)
    const strokes: Stroke[] = []
    const dots: Dot[] = []
    SHAFTS.forEach((east, shaft) => {
      const tone = shaft === 0 ? "blue" : "red"
      strokes.push({
        tone: "slate",
        kind: "link",
        points: [
          [east, 0, 0],
          [east, 0, HEIGHTS[1]],
        ],
      })
      // The edge joins the ends of the spokes and shows the twist along the shaft.
      strokes.push({
        tone,
        points: levels.map((height) =>
          spokeEnd(east, height, twistAt(angles[shaft]!, height))
        ),
      })
      for (const height of levels)
        strokes.push({
          tone: HEIGHTS.includes(height as 1.5 | 3) ? tone : "slate",
          kind: HEIGHTS.includes(height as 1.5 | 3) ? "arrow" : "line",
          points: [
            [east, 0, height],
            spokeEnd(east, height, twistAt(angles[shaft]!, height)),
          ],
        })
      dots.push({ at: [east, 0, 0], tone: "slate", kind: "box" })
    })
    return {
      center: [0, 0, 1.5],
      radius: 3.4,
      focus: [SHAFTS[1], 0, STILL],
      strokes,
      dots,
      result: `모드 1(왼쪽): 1번 ${number(angles[0][0])}°, 2번 ${number(angles[0][1])}° · 모드 2(오른쪽): 1번 ${number(angles[1][0])}°, 2번 ${number(angles[1][1])}°`,
    }
  },
}
