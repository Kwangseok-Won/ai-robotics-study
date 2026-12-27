"use client"

/** A hand that learns where to grip a block from the pictures of one camera or of two. */

import type { MainModule } from "@mujoco/mujoco"
import type { Vec3 } from "@workspace/kinematics/se3"
import { useEffect, useId, useMemo, useState } from "react"

import {
  FrictionFigure,
  Playback,
  RadioChoices,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import {
  BLOCK,
  HALF,
  HAND,
  LENS,
  PICTURE,
  openGripper,
  seen,
  type Eye,
  type Gripper,
  type Moment,
} from "./mj-reward-model"
import { usePlayback } from "./mj-shared"
import { svgLine, svgPoints } from "./svg-number"

type Turn = Moment["block"]["turn"]

/** A vector turned by a unit quaternion (w, x, y, z). */
function turned([w, x, y, z]: Turn, [a, b, c]: Vec3): Vec3 {
  const p = [
    y * c - z * b + w * a,
    z * a - x * c + w * b,
    x * b - y * a + w * c,
  ]
  return [
    a + 2 * (y * p[2]! - z * p[1]!),
    b + 2 * (z * p[0]! - x * p[2]!),
    c + 2 * (x * p[1]! - y * p[0]!),
  ]
}

/** The six sides of a box as corners with signs, seen from outside counterclockwise. */
const SIDES: readonly (readonly Vec3[])[] = [0, 1, 2].flatMap((axis) =>
  [1, -1].map((sign) => {
    const [b, c] = [(axis + 1) % 3, (axis + 2) % 3]
    return [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([p, q]) => {
      const corner: Vec3 = [0, 0, 0]
      corner[axis] = sign
      corner[b] = sign * p!
      corner[c] = q!
      return corner
    })
  })
)

type Face = { kind: string; points: [number, number][]; depth: number }

function facesOf(
  eye: Eye,
  kind: string,
  half: Vec3,
  place: (corner: Vec3) => Vec3
): Face[] {
  return SIDES.flatMap((side, i) => {
    const corners = side.map((signs) =>
      seen(eye, place(signs.map((s, k) => s * half[k]!) as Vec3))
    )
    const points = corners.map(([u, v]) => [u, v] as [number, number])
    const area = points.reduce((sum, [u, v], k) => {
      const [a, b] = points[(k + 1) % 4]!
      return sum + u * b - a * v
    }, 0)
    // The picture has y down, so a side that faces the camera has a negative area.
    if (area >= 0) return []
    const shade = ["ahead", "beside", "top"][Math.floor(i / 2)]
    return {
      kind: `${kind} ${shade}`,
      points,
      depth: corners.reduce((sum, corner) => sum + corner[2], 0) / 4,
    }
  })
}

const GRID = [-4, -3, -2, -1, 0, 1, 2, 3, 4].flatMap((i) => [
  [
    [i / 10, -0.4, 0],
    [i / 10, 0.4, 0],
  ] as const,
  [
    [-0.4, i / 10, 0],
    [0.4, i / 10, 0],
  ] as const,
])
/** Part of the line of sight of the first camera that lies in the picture of the second. */
const SIGHT = [0.55, 0].map((part) =>
  BLOCK.map((value, i) => value + part * (LENS.front[i]! - value))
) as [Vec3, Vec3]

function Photo({
  eye,
  moment,
  used,
}: {
  eye: Eye
  moment: Moment
  used: boolean
}) {
  const { hand, closed, block } = moment
  const add = (a: Vec3, b: Vec3) => a.map((value, i) => value + b[i]!) as Vec3
  const part = (name: keyof typeof HAND, inwards: number) =>
    facesOf(eye, "hand", HAND[name].half, (corner) =>
      add(add(hand, HAND[name].at), [corner[0], corner[1] + inwards, corner[2]])
    )
  const faces = [
    ...facesOf(eye, "block", [HALF, HALF, HALF], (corner) =>
      add(block.at, turned(block.turn, corner))
    ),
    ...part("palm", 0),
    ...part("left", -closed),
    ...part("right", closed),
  ].sort((a, b) => b.depth - a.depth)
  const flat = (p: Vec3) => seen(eye, p).slice(0, 2) as [number, number]
  const number = eye === "front" ? 1 : 2
  return (
    <div>
      <h4>
        카메라 {number}의 사진{" "}
        <span>{used ? "점수에 씁니다" : "점수에 쓰지 않습니다"}</span>
      </h4>
      <svg
        className={used ? "used" : ""}
        viewBox={`0 0 ${PICTURE[0]} ${PICTURE[1]}`}
        role="img"
        aria-label={`카메라 ${number}에서 본 손과 블록. ${eye === "front" ? "손의 앞에서" : "손의 옆에서"} 내려다봅니다.`}
      >
        <polygon
          className="table"
          points={svgPoints(
            (
              [
                [-0.4, -0.4, 0],
                [0.4, -0.4, 0],
                [0.4, 0.4, 0],
                [-0.4, 0.4, 0],
              ] as Vec3[]
            ).map(flat)
          )}
        />
        {GRID.map(([a, b], i) => (
          <line key={i} {...svgLine(flat([...a]), flat([...b]))} />
        ))}
        {faces.map(({ kind, points }, i) => (
          <polygon key={i} className={kind} points={svgPoints(points)} />
        ))}
        {eye === "side" && (
          <line
            className="sight"
            {...svgLine(flat(SIGHT[0]), flat(SIGHT[1]))}
          />
        )}
      </svg>
      <style jsx>{`
        div {
          min-width: 0;
        }
        h4 {
          margin: 0 0 0.3rem;
          font-size: 0.9rem;
          font-weight: 600;
        }
        h4 span {
          margin-left: 0.3rem;
          color: var(--fr-muted);
          font-size: 0.8rem;
          font-weight: 400;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 24rem;
          margin: 0 auto;
          border: 2px solid var(--fr-faint);
          border-radius: 0.25rem;
          background: var(--study-soft);
        }
        .used {
          border-color: var(--fr-accent);
        }
        .table {
          fill: var(--study-bg);
        }
        line {
          stroke: var(--study-grid);
          stroke-width: 1px;
        }
        .sight {
          stroke: var(--study-pink);
          stroke-width: 1.5px;
          stroke-dasharray: 5 4;
        }
        .block,
        .hand {
          stroke-width: 0.8px;
          stroke-linejoin: round;
        }
        .block {
          fill: var(--study-orange);
          stroke: var(--study-ink);
        }
        .hand {
          fill: var(--study-blue);
          stroke: var(--study-ink);
        }
        .block.top {
          fill: color-mix(in srgb, var(--study-orange) 45%, var(--study-bg));
        }
        .block.beside {
          fill: color-mix(in srgb, var(--study-orange) 76%, var(--study-bg));
        }
        .hand.top {
          fill: color-mix(in srgb, var(--study-blue) 45%, var(--study-bg));
        }
        .hand.beside {
          fill: color-mix(in srgb, var(--study-blue) 76%, var(--study-bg));
        }
      `}</style>
    </div>
  )
}

const CAMERAS = [
  { value: "1", label: "카메라 1만" },
  { value: "2", label: "카메라 1과 카메라 2" },
] as const

export default function RewardLab({ mj }: { mj: MainModule }) {
  const id = useId()
  const [gripper, setGripper] = useState<Gripper | null>(null)
  const [cameras, setCameras] = useState<"1" | "2">("1")
  const [seed, setSeed] = useState(1)

  useEffect(() => {
    const opened = openGripper(mj)
    setGripper(opened)
    return () => {
      opened.dispose()
      setGripper(null)
    }
  }, [mj])

  const lesson = useMemo(
    () => gripper?.learn(cameras === "1" ? 1 : 2, seed),
    [gripper, cameras, seed]
  )
  const frames = lesson?.frames ?? []
  const { step, reset, controls } = usePlayback(
    Math.max(0, frames.length - 1),
    0.08
  )
  const moment = frames[step]
  if (!lesson || !moment) return null
  const apart = Math.hypot(
    ...moment.hand.map((value, i) => value - moment.block.at[i]!)
  )
  const raised = moment.block.at[2] - HALF
  const done = step === frames.length - 1
  const lifted = raised > 0.1
  const learned = frames[lesson.kept]!
  const cm = (metres: number) => `${fmt(100 * metres, 1).replace("-", "−")} cm`
  return (
    <FrictionFigure label="사진의 점수로 쥐는 자리를 배우는 로봇 손 실습">
      <RadioChoices
        name={`${id}-cameras`}
        label="점수를 매기는 카메라"
        value={cameras}
        options={CAMERAS}
        onChange={(value) => {
          setCameras(value)
          reset()
        }}
      />
      <Verdict tone={!done ? "neutral" : lifted ? "stick" : "slip"}>
        <span role="status">
          {done
            ? lifted
              ? "블록을 들어 올렸습니다."
              : `배운 자리의 점수는 ${fmt(learned.score, 0)}점이지만 허공을 쥐었습니다.`
            : moment.phase === "grip"
              ? "배운 자리에서 손가락을 닫고 들어 올립니다."
              : step === 0
                ? "재생을 누르면 손이 점수가 높은 자리를 찾습니다."
                : `${step}번째로 찾은 더 나은 자리입니다.`}
        </span>
      </Verdict>
      <div className="photos">
        <Photo eye="front" moment={moment} used />
        <Photo eye="side" moment={moment} used={cameras === "2"} />
      </div>
      <Playback>{controls}</Playback>
      <div className="below">
        <Values
          items={[
            [
              moment.phase === "learn" ? "사진의 점수" : "배운 자리의 점수",
              `${fmt(moment.phase === "learn" ? moment.score : learned.score, 0)}점`,
            ],
            ["손끝과 블록 사이의 실제 거리", cm(apart)],
            ["블록이 올라간 높이", cm(Math.max(0, raised))],
          ]}
        />
        <button
          type="button"
          onClick={() => {
            setSeed(seed + 1)
            reset()
          }}
        >
          처음부터 다시 배우기
        </button>
      </div>
      <p>
        카메라 2의 사진에 그은 분홍색 점선은 카메라 1에서 블록을 보는
        시선입니다.
      </p>
      <style jsx>{`
        .photos {
          display: grid;
          gap: 0.75rem;
        }
        .below {
          display: grid;
          gap: 0.6rem;
          align-items: center;
          margin-top: 0.75rem;
        }
        button {
          min-height: 2.5rem;
          padding: 0 0.8rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        p {
          margin: 0.6rem 0 0;
          color: var(--fr-muted);
          font-size: 0.85rem;
        }
        @container (min-width: 560px) {
          .photos {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          }
          .below {
            grid-template-columns: minmax(0, 1fr) auto;
            gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
