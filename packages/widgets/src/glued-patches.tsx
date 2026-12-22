"use client"

/**
 * Lesson 5, the flat patches of table 2.2 (Modern Robotics, p. 26, right column). The
 * table marks edges that are glued together with the same arrowheads. Its picture may not
 * be copied, so this figure computes what the gluing does: one motion runs on the torus,
 * the cylinder and the sphere at the same time, and on each patch the point leaves through
 * an edge and comes back in where that edge is glued.
 *
 * One arrowhead marks the left and right edges and two mark the top and bottom ones, as in
 * the widget CSpaceTorus of the same lesson. The math is glued-patches.ts, tested against
 * Octave.
 */

import { useId, useState } from "react"

import type { Vec2 } from "@workspace/kinematics"
import {
  PATCHES,
  edgeCrossings,
  movedPoint,
  patchTrack,
  type PatchMove,
  type PatchName,
  type PatchPoint,
} from "@workspace/kinematics/glued-patches"

import { Choices, RangeField, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints, svgViewBox } from "./svg-number"

const MOVES: { value: PatchMove; label: string }[] = [
  { value: "across", label: "가로로" },
  { value: "up", label: "세로로" },
]

/** Once around, in degrees. */
const TURN = 360

const signed = (value: number, digits: number) =>
  fmt(value, digits).replace("-", "−")
const deg = (value: number) => `${signed(value, 0)}°`

/* --------------------------------- Drawing --------------------------------- */

/** Sizes in CSS px on a phone, where a drawing is WIDTH wide. */
const WIDTH = 190
const BOX = { left: 38, width: 138 }

interface Look {
  title: string
  system: string
  /** The part of the plane that the box shows. */
  window: { left: number; right: number; bottom: number; top: number }
  /** Height of the box and the room above and below it. */
  height: number
  above: number
  below: number
}

/** The strip is drawn to scale: its height is the way around a cylinder of radius 1. */
const STRIP = { left: -1.4, right: 7.7 }

const LOOKS: Record<PatchName, Look> = {
  torus: {
    title: "토러스",
    system: "2R 로봇 팔",
    window: { left: 0, right: 360, bottom: 0, top: 360 },
    height: BOX.width,
    above: 9,
    below: 21,
  },
  cylinder: {
    title: "원기둥",
    system: "회전하며 미끄러지는 손잡이",
    window: { ...STRIP, bottom: 0, top: 360 },
    height: (BOX.width * 2 * Math.PI) / (STRIP.right - STRIP.left),
    above: 9,
    below: 21,
  },
  sphere: {
    title: "구면",
    system: "구면 진자",
    window: { left: -180, right: 180, bottom: -90, top: 90 },
    height: BOX.width / 2,
    above: 21,
    below: 37,
  },
}

/** An edge with arrowheads in its middle, pointing up or to the right. */
function GluedEdge({
  from,
  to,
  heads,
}: {
  from: Vec2
  to: Vec2
  heads: 1 | 2
}) {
  const upward = from[0] === to[0]
  const middle: Vec2 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]
  const at = (along: number, side: number): Vec2 =>
    upward
      ? [middle[0] + side, middle[1] - along]
      : [middle[0] + along, middle[1] + side]
  return (
    <g className={heads === 1 ? "one" : "two"}>
      <line {...svgLine(from, to)} />
      {(heads === 1 ? [0] : [-4, 4]).map((shift) => (
        <polyline
          key={shift}
          points={svgPoints([
            at(shift - 4, -5),
            at(shift + 4, 0),
            at(shift - 4, 5),
          ])}
        />
      ))}
      <style jsx>{`
        g {
          --tone: var(--fr-force);
        }
        .two {
          --tone: var(--fr-cone);
        }
        line,
        polyline {
          fill: none;
          stroke: var(--tone);
          stroke-width: 2.5px;
          stroke-linecap: round;
          stroke-linejoin: round;
          vector-effect: non-scaling-stroke;
        }
      `}</style>
    </g>
  )
}

interface Label {
  at: Vec2
  text: string
  anchor?: "start" | "end"
  bold?: true
}

function PatchView({
  name,
  move,
  s,
  label,
}: {
  name: PatchName
  move: PatchMove
  s: number
  label: string
}) {
  const { window, height, above, below } = LOOKS[name]
  const right = BOX.left + BOX.width
  const bottom = above + height
  const at = ([u, v]: PatchPoint): Vec2 => [
    BOX.left + ((u - window.left) / (window.right - window.left)) * BOX.width,
    above + ((window.top - v) / (window.top - window.bottom)) * height,
  ]
  const pieces = patchTrack(name, move, s)
  const crossed = edgeCrossings(name, move, s)
  // The two places on the edges where the point has left and come back in.
  const doors = crossed.flatMap((c) => {
    const before = patchTrack(name, move, c).at(-1)!.to
    const after = patchTrack(name, move, c + 1).at(-1)!.from
    return [before, after]
  })
  const [u, v] = movedPoint(name, move, s)
  const last = pieces.at(-1)!
  const point = u === null ? null : at([u, v])
  // At an edge the point already stands where it comes back in; it moves on from there.
  const next = patchTrack(name, move, s + 1).at(-1)!
  const falling = next.to[1] < next.from[1]
  const heading: Vec2 = move === "across" ? [1, 0] : falling ? [0, 1] : [0, -1]
  const nose =
    point &&
    [
      [9, -4.5],
      [16, 0],
      [9, 4.5],
    ].map(([ahead, side]): Vec2 => [
      point[0] + heading[0] * ahead! - heading[1] * side!,
      point[1] + heading[1] * ahead! + heading[0] * side!,
    ])
  const start = at(PATCHES[name].start)

  const middle = BOX.left + BOX.width / 2
  const side = BOX.left - 6
  const labels: Label[] = [
    {
      at: [start[0] + 7, start[1] + 12],
      text: "출발",
      anchor: "start",
      bold: true,
    },
  ]
  if (name === "sphere")
    labels.push(
      { at: [middle, above - 11], text: "북극 (한 점)" },
      { at: [middle, bottom + 12], text: "남극 (한 점)" },
      { at: [BOX.left, bottom + 27], text: "−180°" },
      { at: [middle, bottom + 28], text: "경도", bold: true },
      { at: [right, bottom + 27], text: "180°" },
      { at: [side, above + 2], text: "90°", anchor: "end" },
      {
        at: [side, above + height / 2],
        text: "위도",
        anchor: "end",
        bold: true,
      },
      { at: [side, bottom - 2], text: "−90°", anchor: "end" }
    )
  else
    labels.push(
      { at: [side, above + 3], text: "360°", anchor: "end" },
      { at: [side, bottom - 3], text: "0°", anchor: "end" }
    )
  if (name === "torus")
    labels.push(
      { at: [side, above + height / 2], text: "θ₂", anchor: "end", bold: true },
      { at: [BOX.left, bottom + 12], text: "0°" },
      { at: [middle, bottom + 13], text: "θ₁", bold: true },
      { at: [right, bottom + 12], text: "360°" }
    )
  if (name === "cylinder")
    labels.push(
      {
        at: [side, above + 0.28 * height],
        text: "θ",
        anchor: "end",
        bold: true,
      },
      { at: [at([0, 0])[0], bottom + 12], text: "0" },
      { at: [middle, bottom + 13], text: "x", bold: true },
      { at: [at([2 * Math.PI, 0])[0], bottom + 12], text: "2π" }
    )
  // The strip goes on to both sides: three dots instead of an edge.
  const dots =
    name === "cylinder"
      ? [-17, -12, -7, BOX.width + 4, BOX.width + 8, BOX.width + 12].map(
          (x): Vec2 => [BOX.left + x, above + height * 0.55]
        )
      : []

  return (
    <svg
      className="patch"
      viewBox={svgViewBox(0, 0, WIDTH, bottom + below)}
      role="img"
      aria-label={label}
    >
      <rect
        className="area"
        x={svgNum(BOX.left)}
        y={svgNum(above)}
        width={svgNum(BOX.width)}
        height={svgNum(height)}
      />
      {name !== "cylinder" && (
        <>
          <GluedEdge
            from={[BOX.left, bottom]}
            to={[BOX.left, above]}
            heads={1}
          />
          <GluedEdge from={[right, bottom]} to={[right, above]} heads={1} />
        </>
      )}
      {name !== "sphere" ? (
        <>
          <GluedEdge from={[BOX.left, above]} to={[right, above]} heads={2} />
          <GluedEdge from={[BOX.left, bottom]} to={[right, bottom]} heads={2} />
        </>
      ) : (
        [above, bottom].map((y) => (
          <line
            key={y}
            className={
              point === null && at([0, v])[1] === y ? "pole here" : "pole"
            }
            {...svgLine([BOX.left, y], [right, y])}
          />
        ))
      )}
      {pieces.map((piece) => (
        <line
          key={piece.begin}
          className="track"
          {...svgLine(at(piece.from), at(piece.to))}
        />
      ))}
      {doors
        .filter((door) => point !== null || door[1] !== v)
        .map((door, i) => (
          <circle key={i} className="door" {...svgCircle(at(door), 4.5)} />
        ))}
      <circle className="start" {...svgCircle(start, 3.5)} />
      {point && nose && (
        <>
          <polygon className="nose" points={svgPoints(nose)} />
          <circle className="point" {...svgCircle(point, 6)} />
        </>
      )}
      {dots.map((dot) => (
        <circle key={dot[0]} className="dot" {...svgCircle(dot, 1.4)} />
      ))}
      {labels.map((label, i) => (
        <text
          key={i}
          className={label.bold && "name"}
          x={svgNum(label.at[0])}
          y={svgNum(label.at[1])}
          dy="0.35em"
          textAnchor={label.anchor ?? "middle"}
        >
          {label.text}
        </text>
      ))}
      <style jsx>{`
        .patch {
          display: block;
          width: 100%;
          height: auto;
        }
        line,
        circle {
          vector-effect: non-scaling-stroke;
        }
        .area {
          fill: var(--fr-gap);
        }
        .pole {
          stroke: currentColor;
          stroke-width: 4px;
          stroke-linecap: round;
        }
        .here {
          stroke: var(--fr-accent);
          stroke-width: 9px;
        }
        .track {
          stroke: var(--fr-accent);
          stroke-width: 3px;
        }
        .door {
          fill: var(--fr-gap);
          stroke: var(--fr-accent);
          stroke-width: 2px;
        }
        .start,
        .dot {
          fill: currentColor;
        }
        .point {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .nose {
          fill: var(--fr-accent);
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }
        .name {
          fill: currentColor;
          font-weight: 600;
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- Words ---------------------------------- */

/** The coordinates of the point, as [name, value] pairs. */
function reading(
  name: PatchName,
  move: PatchMove,
  s: number
): [string, string][] {
  const [u, v] = movedPoint(name, move, s)
  if (name === "sphere")
    return [
      ["경도", u === null ? "정해지지 않음" : deg(u)],
      ["위도", deg(v)],
    ]
  return name === "torus"
    ? [
        ["θ₁", deg(u!)],
        ["θ₂", deg(v)],
      ]
    : [
        ["x", signed(u!, 2)],
        ["θ", deg(v)],
      ]
}

/** What has happened to the point on the way. */
function story(name: PatchName, move: PatchMove, s: number): string {
  const crossed = edgeCrossings(name, move, s).length
  if (name === "cylinder" && move === "across")
    return s === TURN
      ? "한 바퀴만큼 가도 돌아오지 않습니다."
      : "가장자리가 없어 계속 멀어집니다."
  if (s === TURN) return "출발점으로 돌아왔습니다."
  if (crossed === 0) return "아직 가장자리를 넘지 않았습니다."
  if (name === "sphere" && move === "up") {
    const pole = crossed === 1 ? "북극" : "남극"
    return movedPoint(name, move, s)[0] === null
      ? `파란 가장자리가 모두 ${pole}입니다.`
      : `${pole}을 넘어 경도가 180° 바뀌었습니다.`
  }
  return move === "across"
    ? "오른쪽 → 왼쪽으로 넘었습니다."
    : "위쪽 → 아래쪽으로 넘었습니다."
}

/* ---------------------------------- Widget --------------------------------- */

export function GluedPatches() {
  const id = useId()
  const [move, setMove] = useState<PatchMove>("across")
  const [s, setS] = useState(150)

  return (
    <RebuiltFigure
      label="토러스, 원기둥, 구면을 펼친 조각에서 가장자리를 넘는 점의 그림"
      title="펼친 조각의 가장자리를 넘는 점"
      source={{
        name: "Modern Robotics 표 2.2(26쪽)",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=44",
      }}
      note="출발점과 원기둥의 반지름 1은 이 수업이 정했습니다. 화살촉의 개수는 아래의 토러스 실습에 맞추었습니다. 교재의 토러스에서는 1개와 2개가 서로 바뀌어 있습니다."
    >
      <Choices label="방향" value={move} options={MOVES} onChange={setMove} />
      <RangeField
        id={`${id}-s`}
        label="움직인 각도 s"
        value={s}
        min={0}
        max={TURN}
        step={5}
        display={deg(s)}
        onChange={setS}
      />
      <div className="patches">
        {(Object.keys(LOOKS) as PatchName[]).map((name) => {
          const values = reading(name, move, s)
          const said = story(name, move, s)
          return (
            <div key={name} className="panel">
              <div className="head">
                <strong>{LOOKS[name].title}</strong>
                <span className="system">{LOOKS[name].system}</span>
              </div>
              <div className="drawing">
                <PatchView
                  name={name}
                  move={move}
                  s={s}
                  label={`${LOOKS[name].title}의 펼친 조각입니다. ${values.map(([k, v]) => `${k} ${v}`).join(", ")}. ${said}`}
                />
              </div>
              <div className="says">
                <div className="values">
                  {values.map(([k, v], i) => (
                    <span
                      key={k}
                      className={
                        (move === "across") === (i === 0) ? "moving" : undefined
                      }
                    >
                      {k === "경도" || k === "위도"
                        ? `${k} ${v}`
                        : `${k} = ${v}`}
                    </span>
                  ))}
                </div>
                <p>{said}</p>
              </div>
            </div>
          )
        })}
      </div>
      <style jsx>{`
        .patches {
          display: grid;
          gap: 0.75rem;
          margin-top: 0.75rem;
        }
        .panel {
          display: grid;
          grid-template-columns: minmax(0, 190fr) minmax(0, 128fr);
          grid-template-rows: auto 1fr;
          grid-template-areas: "drawing head" "drawing says";
          gap: 0.35rem 0.5rem;
        }
        .drawing {
          grid-area: drawing;
        }
        .head {
          grid-area: head;
          line-height: 1.4;
        }
        .system {
          display: block;
          color: var(--fr-muted);
          font-size: 0.8rem;
        }
        .says {
          grid-area: says;
          font-size: 0.875rem;
          line-height: 1.45;
        }
        .values span {
          display: block;
          font-variant-numeric: tabular-nums;
        }
        .values .moving {
          color: var(--fr-accent);
          font-weight: 600;
        }
        p {
          min-height: 2.9em;
          margin: 0.3rem 0 0;
        }
        @container (min-width: 640px) {
          .patches {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 1rem;
          }
          .panel {
            grid-template-columns: minmax(0, 1fr);
            grid-template-rows: auto 1fr auto;
            grid-template-areas: "head" "drawing" "says";
          }
          .drawing {
            align-self: center;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
