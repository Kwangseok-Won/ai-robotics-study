import type { Experiment, Point } from "./spatial-types"

/** Two robots on one floor. Only the second one turns. Meters, on the map. */
const A = [1, 0] as const
const B = [6, 1] as const
/** Robot A measures an obstacle this far ahead of its base_link. */
const AHEAD = 2

/** A point of a robot's base_link on the map. */
const onMap = (
  [x, y]: readonly [number, number],
  degrees: number,
  [forward, left]: readonly [number, number]
): Point => {
  const turn = (degrees * Math.PI) / 180
  return [
    x + forward * Math.cos(turn) - left * Math.sin(turn),
    y + forward * Math.sin(turn) + left * Math.cos(turn),
    0,
  ]
}

/** Outline of a robot that points along its x axis. */
const body = (place: readonly [number, number], degrees: number) =>
  (
    [
      [-0.35, -0.28],
      [0.25, -0.28],
      [0.5, 0],
      [0.25, 0.28],
      [-0.35, 0.28],
      [-0.35, -0.28],
    ] as const
  ).map((corner) => onMap(place, degrees, corner))

const show = ([x, y]: Point) =>
  `(${[x, y].map((value) => (Math.abs(value) < 0.05 ? 0 : value).toFixed(1)).join(", ")})`

/** One measurement of robot A, placed with the pose of A and with the pose of B. */
export const names: Experiment = {
  title: "base_link가 두 개일 때 장애물이 나타나는 자리",
  target: "로봇 B의 base_link로 옮긴 장애물",
  control: "로봇 B의 방향",
  unit: "°",
  min: 0,
  max: 360,
  step: 5,
  initial: 90,
  presets: [0, 90, 180],
  at(degrees) {
    const real = onMap(A, 0, [AHEAD, 0])
    const wrong = onMap(B, degrees, [AHEAD, 0])
    return {
      center: [4, 0.8, 0],
      radius: 4.3,
      focus: wrong,
      strokes: [
        {
          tone: "slate",
          kind: "arrow",
          points: [
            [0, 0, 0],
            [0.6, 0, 0],
          ],
        },
        {
          tone: "slate",
          kind: "arrow",
          points: [
            [0, 0, 0],
            [0, 0.6, 0],
          ],
        },
        { tone: "blue", kind: "link", points: body(A, 0) },
        { tone: "red", kind: "link", points: body(B, degrees) },
        { tone: "teal", kind: "arrow", points: [[...A, 0], real] },
        { tone: "red", kind: "arrow", points: [[...B, 0], wrong] },
      ],
      dots: [{ at: real, tone: "teal", kind: "box" }],
      result: `실제 장애물 ${show(real)} m · 잘못 옮긴 장애물 ${show(wrong)} m · ${Math.hypot(wrong[0] - real[0], wrong[1] - real[1]).toFixed(1)} m 차이`,
    }
  },
}
