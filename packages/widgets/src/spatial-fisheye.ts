import { place } from "@workspace/kinematics/fisheye"
import type { Vec3 } from "@workspace/kinematics/se3"

import type { Experiment, Point } from "./spatial-types"

const DEG = Math.PI / 180
/** The lens, 1 m above the ground, and the picture 1 m (= f) in front of it. */
const LENS: Point = [0, 0, 1]
/** Half width and half height of the picture in m. */
const HALF = [2.55, 1.15] as const
/** The horizon is drawn up to this angle to both sides of the middle. */
const SIDE = 60

/** A point of the picture, u to the right and v down, for a camera that looks north. */
const onPicture = ([u, v]: readonly [number, number], pitch: number): Point => [
  LENS[0] + u,
  LENS[1] + Math.cos(pitch) - v * Math.sin(pitch),
  LENS[2] - Math.sin(pitch) - v * Math.cos(pitch),
]

/** Camera axes of the direction to the horizon, `side` degrees to the right of the middle. */
export const toHorizon = (side: number, pitch: number): Vec3 => [
  Math.sin(side * DEG),
  -Math.cos(side * DEG) * Math.sin(pitch),
  Math.cos(side * DEG) * Math.cos(pitch),
]

/** How far the horizon sinks from the middle of the picture to `SIDE` degrees beside it, in f. */
export const sinks = (lens: "pinhole" | "equidistant", pitch: number) =>
  place(lens, 1, toHorizon(SIDE, pitch))![1] -
  place(lens, 1, toHorizon(0, pitch))![1]

/** The flat horizon, seen through a pinhole and through a fisheye lens that look down. */
export const fisheye: Experiment = {
  title: "카메라를 숙였을 때 사진에 그려지는 지평선",
  target: "어안 사진에서 60° 옆의 지평선",
  control: "카메라를 숙인 각도",
  unit: "°",
  min: 0,
  max: 45,
  step: 1,
  initial: 28,
  presets: [0, 28, 45],
  at(degrees) {
    const pitch = degrees * DEG
    const seen = (lens: "pinhole" | "equidistant", side: number) =>
      onPicture(place(lens, 1, toHorizon(side, pitch))!, pitch)
    const sides = Array.from({ length: 25 }, (_, i) => (i / 12 - 1) * SIDE)
    const corners = (
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
        [-1, -1],
      ] as const
    ).map(([u, v]) => onPicture([u * HALF[0], v * HALF[1]], pitch))
    return {
      center: [0, 0.9, 0.8],
      radius: 3.05,
      focus: seen("equidistant", SIDE),
      strokes: [
        { tone: "slate", kind: "line", points: corners },
        ...[-SIDE, 0, SIDE].map((side) => ({
          tone: "violet" as const,
          kind: "line" as const,
          points: [LENS, seen("pinhole", side)],
        })),
        {
          tone: "teal",
          kind: "line",
          points: [seen("pinhole", -SIDE), seen("pinhole", SIDE)],
        },
        {
          tone: "blue",
          kind: "line",
          points: sides.map((side) => seen("equidistant", side)),
        },
        {
          tone: "slate",
          kind: "arrow",
          points: [LENS, onPicture([0, 0], pitch)],
        },
      ],
      dots: [
        { at: LENS, tone: "slate", kind: "camera" },
        { at: seen("pinhole", SIDE), tone: "teal", kind: "point" },
      ],
      result: `60° 옆의 지평선은 가운데보다 핀홀 사진에서 ${sunk("pinhole", pitch)} f, 어안 사진에서 ${sunk("equidistant", pitch)} f 낮습니다.`,
    }
  },
}

function sunk(lens: "pinhole" | "equidistant", pitch: number) {
  const value = sinks(lens, pitch)
  return (Math.abs(value) < 0.005 ? 0 : value).toFixed(2)
}
