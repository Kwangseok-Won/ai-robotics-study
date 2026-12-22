import { codeAt } from "@workspace/kinematics/graph-routes-disc"
import type { Experiment, Point, Stroke } from "./spatial-types"

const TRACKS = 3
const SECTORS = 8
const sectors = Array.from({ length: SECTORS }, (_, k) => k)

/** Corner of a cube for three bits: the last bit east, the middle one north, the first up. */
const corner = (bits: readonly number[]): Point => [
  bits[2]!,
  bits[1]!,
  bits[0]!,
]
const gray = sectors.map((k) => codeAt(k, TRACKS, "gray"))
const natural = sectors.map((k) => codeAt(k, TRACKS, "natural"))
const changes = (a: readonly number[], b: readonly number[]) =>
  a.filter((bit, i) => bit !== b[i]).length

const edges = natural.flatMap((a, i) =>
  natural
    .slice(i + 1)
    .filter((b) => changes(a, b) === 1)
    .map((b): Stroke => ({ tone: "slate", points: [corner(a), corner(b)] }))
)

/** The Gray code as a walk along the edges of a cube, next to the steps of plain binary. */
export const routes: Experiment = {
  title: "정육면체의 꼭짓점을 한 번씩 지나는 그레이 코드",
  target: "그레이 코드의 꼭짓점",
  control: "구간 번호",
  unit: "",
  min: 0,
  max: SECTORS - 1,
  step: 1,
  initial: 4,
  presets: [0, 4, 7],
  at(k) {
    const before = (k + SECTORS - 1) % SECTORS
    const step = (code: number[][]) =>
      `${code[before]!.join("")} → ${code[k]!.join("")}, ${changes(code[before]!, code[k]!)}비트`
    return {
      center: [0.5, 0.5, 0.5],
      radius: 1,
      focus: corner(gray[k]!),
      strokes: [
        ...edges,
        ...sectors.slice(1, k + 1).map((i): Stroke => ({
          tone: "teal",
          kind: "link",
          points: [corner(gray[i - 1]!), corner(gray[i]!)],
        })),
        {
          tone: "red",
          kind: "arrow",
          points: [corner(natural[before]!), corner(natural[k]!)],
        },
      ],
      dots: gray.map((bits, i) => ({
        at: corner(bits),
        tone: i <= k ? "teal" : "slate",
        kind: "joint",
      })),
      result: `그레이 코드 ${step(gray)} · 이진수 ${step(natural)}`,
    }
  },
}
