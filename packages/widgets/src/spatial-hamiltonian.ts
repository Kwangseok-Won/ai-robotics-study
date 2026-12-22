import {
  CRANE,
  loadTrack,
  otherAngle,
  type LoadSample,
} from "@workspace/kinematics/hamiltonian"
import type { Experiment, Point, Stroke } from "./spatial-types"

/** Height of the hook over the floor in m; the load hangs 0.4 m over the floor. */
const HOOK = CRANE.length + 0.4
const TIME = 10
const fromHook = ([x, y, z]: LoadSample["at"]): Point => [x, y, HOOK + z]

/** The circle on which the cable leans by this angle. */
const ring = (angle: number, tone: Stroke["tone"]): Stroke => ({
  tone,
  points: Array.from({ length: 49 }, (_, i): Point => {
    const turn = (i * Math.PI) / 24
    const reach = CRANE.length * Math.sin(angle)
    return [
      reach * Math.cos(turn),
      reach * Math.sin(turn),
      HOOK - CRANE.length * Math.cos(angle),
    ]
  }),
})

/** Angle of the cable where the load comes closest to the vertical axis. */
export const closest = (momentum: number) =>
  Math.min(CRANE.start, otherAngle(momentum))

/** Where the load passes the axis at the smallest distance for the first time. */
function firstPass(track: LoadSample[]): LoadSample["at"] {
  const distance = ({ at }: LoadSample) => Math.hypot(at[0], at[1])
  const i = track.findIndex(
    (sample, k) =>
      k === track.length - 1 || distance(sample) <= distance(track[k + 1]!)
  )
  const { at, velocity } = track[i]!
  // There the horizontal velocity is at a right angle to the way to the axis.
  const along = velocity[0] ** 2 + velocity[1] ** 2
  const late = along ? (at[0] * velocity[0] + at[1] * velocity[1]) / along : 0
  return [
    at[0] - late * velocity[0],
    at[1] - late * velocity[1],
    at[2] - late * velocity[2],
  ]
}

/** A load on a crane cable: pulled to the east and pushed to the north. */
export const hamiltonian: Experiment = {
  title: "크레인 줄에 매단 짐이 지나는 길",
  target: "축에 가장 가까운 곳",
  control: "각운동량",
  unit: "kg·m²/s",
  min: 0,
  max: 2.38,
  step: 0.01,
  initial: 0.5,
  presets: [0, 0.5, 2.38],
  at(momentum) {
    const angle = closest(momentum)
    const near = CRANE.length * Math.sin(angle)
    const height = CRANE.length * (1 - Math.cos(angle))
    const run = loadTrack(momentum, TIME)
    const track = run.filter((_, i) => i % 4 === 0).map(({ at }) => at)
    const nearest = firstPass(run)
    const hook: Point = [0, 0, HOOK]
    return {
      center: [0, 0, 1.2],
      radius: 1.35,
      focus: fromHook(nearest),
      strokes: [
        { tone: "slate", points: [hook, [0, 0, 0]] },
        ring(CRANE.start, "slate"),
        ...(near > 0.01 ? [ring(angle, "violet")] : []),
        { tone: "teal", points: track.map(fromHook) },
        { tone: "blue", kind: "link", points: [hook, fromHook(nearest)] },
      ],
      dots: [
        { at: hook, tone: "slate", kind: "joint" },
        { at: fromHook(track[0]!), tone: "blue", kind: "point" },
      ],
      result: `축까지 가장 가까운 거리 ${(100 * near).toFixed(1)} cm · 그때 높이는 가장 낮은 점보다 ${(100 * height).toFixed(1)} cm 위`,
    }
  },
}
