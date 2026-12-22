import {
  gap,
  poleHeight,
  poleRadius,
  scenes,
  shoulder,
} from "./moveit-chomp-data"
import type { Experiment, Point, Stroke } from "./spatial-types"

const { pole, points, paths } = scenes.far
/** The paths that CHOMP reached one update after another. */
const updates = paths.filter((path, i) => path.updates === i)

const rim = (z: number): Stroke => ({
  tone: "violet",
  points: Array.from({ length: 25 }, (_, i): Point => {
    const angle = (i * Math.PI) / 12
    return [
      pole + poleRadius * Math.cos(angle),
      poleRadius * Math.sin(angle),
      z,
    ]
  }),
})

const poleLines: Stroke[] = [
  rim(0),
  rim(poleHeight / 2),
  rim(poleHeight),
  ...[0, 1, 2, 3].map((quarter): Stroke => {
    const angle = (quarter * Math.PI) / 2
    const x = pole + poleRadius * Math.cos(angle)
    const y = poleRadius * Math.sin(angle)
    return {
      tone: "violet",
      points: [
        [x, y, 0],
        [x, y, poleHeight],
      ],
    }
  }),
]

/** The recorded Panda paths next to the pole: x of the arm points east, its left north. */
export const chomp: Experiment = {
  title: "CHOMP가 고친 팔의 경로",
  target: "가운데 자세의 손끝",
  control: "경로를 고친 횟수",
  unit: "회",
  min: 0,
  max: updates.length - 1,
  step: 1,
  initial: 0,
  presets: [0, 2, 3],
  at(count) {
    const { poses, touching } = updates[count]!
    const pose = poses[(poses.length - 1) / 2]!
    const tips = poses.map(({ arm }) => arm.at(-1)!)
    return {
      center: [0.08, 0, 0.5],
      radius: 0.8,
      focus: pose.arm.at(-1)!,
      strokes: [
        ...poleLines,
        { tone: "slate", kind: "link", points: [[0, 0, 0], shoulder] },
        { tone: "teal", points: tips },
        {
          tone: pose.touches ? "red" : "blue",
          kind: "link",
          points: pose.arm,
        },
      ],
      dots: [
        ...poses.flatMap(({ touches }, i) =>
          touches
            ? [{ at: tips[i]!, tone: "red" as const, kind: "point" as const }]
            : []
        ),
        ...pose.arm.slice(0, -1).map((at) => ({
          at,
          tone: "slate" as const,
          kind: "joint" as const,
        })),
      ],
      result: `기둥에 닿는 점 ${touching}개 / ${points}개 · 가운데 자세에서 팔과 기둥 사이: ${gap(pose)}`,
    }
  },
}
