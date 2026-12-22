"use client"

/**
 * A small round window of a camera picture (flow.ts). The object behind it always moves by
 * the same two pixels to the right and one down. One pixel on a straight edge only allows a
 * line of motions; two pixels on edges with different directions meet in one.
 */

import { useId, useState } from "react"

import {
  STRIPE,
  brightness,
  edgeChange,
  edgesOf,
  motionFromTwo,
  normalFlow,
  pictureMotion,
  type Pattern,
  type PixelChange,
  type Vec2,
} from "@workspace/kinematics/flow"

import {
  Choices,
  DEG,
  FrictionFigure,
  Legend,
  Playback,
  RangeField,
  Verdict,
  arrow,
  fmt,
  svgId,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { PointLegend } from "./point-legend"
import { svgCircle, svgLine, svgNum } from "./svg-number"

const text = (value: number) => fmt(value, 1).replace("-", "−")
const words = ([u, v]: Vec2) => `오른쪽 ${text(u)}, 아래 ${text(v)}`

/** Distance of the measured pixels from the corner of the object. */
const ARM = 4

/** The measured pixels: one on every edge that the pattern shows. */
function measured(pattern: Pattern, across: number) {
  const turned = (angle: number, length: number): Vec2 => [
    length * Math.cos(angle),
    length * Math.sin(angle),
  ]
  const places: Vec2[] =
    pattern === "edge"
      ? [[0, 0]]
      : pattern === "stripe"
        ? [[0, 0], turned(across, -STRIPE)]
        : [turned(across + Math.PI / 2, -ARM), turned(across, -ARM)]
  return edgesOf(pattern, across).map((edge, i) => ({
    place: places[i]!,
    change: edgeChange(edge),
  }))
}

type Pixel = ReturnType<typeof measured>[number]

/* The window: a round piece of the picture, about 15 pixels across. */
const CELL = 10
const RADIUS = 77
const EYE: Vec2 = [79, 114]
const look = ([right, down]: Vec2): Vec2 => [
  EYE[0] + CELL * right,
  EYE[1] + CELL * down,
]
const cells = Array.from({ length: 17 }, (_, i) => i - 8)
const seen = cells.flatMap((down) =>
  cells
    .filter((right) => right * right + down * down <= 69)
    .map((right): Vec2 => [right, down])
)

/* The plane of motions: right and down, in pixels per frame. */
const STEP = 38
const PLANE = { left: 180, top: 38, size: 152 }
const ORIGIN: Vec2 = [PLANE.left + 0.8 * STEP, PLANE.top + 1.2 * STEP]
const plane = ([u, v]: Vec2): Vec2 => [
  ORIGIN[0] + STEP * u,
  ORIGIN[1] + STEP * v,
]

function Pictures({
  pattern,
  across,
  frame,
  pixels,
  answer,
}: {
  pattern: Pattern
  across: number
  frame: number
  pixels: Pixel[]
  answer: Vec2
}) {
  const id = useId()
  const board = svgId(id, "plane")
  const hole = svgId(id, "window")
  /** All motions that explain what a pixel saw: ix u + iy v + it = 0. */
  const allowed = ({ ix, iy, it }: PixelChange) => {
    const [u, v] = normalFlow({ ix, iy, it })
    const size = Math.hypot(ix, iy)
    const along: Vec2 = [-iy / size, ix / size]
    return svgLine(
      plane([u - 6 * along[0], v - 6 * along[1]]),
      plane([u + 6 * along[0], v + 6 * along[1]])
    )
  }
  const shown = arrow(EYE, look(answer), 8)
  const vector = arrow(ORIGIN, plane(answer), 9)
  const { left, top, size } = PLANE
  return (
    <svg
      viewBox="0 0 332 212"
      role="img"
      aria-label={`왼쪽은 카메라의 작은 창입니다. ${frame + 1}번째 사진의 밝기가 보입니다. 오른쪽은 가능한 움직임입니다. 계산한 움직임은 ${words(answer)}, 물체의 실제 움직임은 ${words(pictureMotion)}입니다.`}
    >
      <defs>
        <clipPath id={board}>
          <rect x={left} y={top} width={size} height={size} rx="6" />
        </clipPath>
        <clipPath id={hole}>
          <circle {...svgCircle(EYE, RADIUS)} />
        </clipPath>
      </defs>
      <text className="title" x={EYE[0]} y="13" textAnchor="middle">
        작은 창으로 본 물체
      </text>
      <circle className="paper" {...svgCircle(EYE, RADIUS)} />
      <g clipPath={`url(#${hole})`}>
        {seen.map((pixel) => {
          const [x, y] = look(pixel)
          return (
            <rect
              key={pixel.join()}
              className="pixel"
              x={x - CELL / 2}
              y={y - CELL / 2}
              width={CELL}
              height={CELL}
              fillOpacity={svgNum(
                1 - brightness(pattern, across, pixel, frame) / 255
              )}
            />
          )
        })}
      </g>
      <circle className="ring" {...svgCircle(EYE, RADIUS)} />
      {pixels.map(({ place }, i) => {
        const [x, y] = look([Math.round(place[0]), Math.round(place[1])])
        const box = { x: x - 7, y: y - 7, width: 14, height: 14, rx: 2 }
        return (
          <g key={i} className={`frame first${i}`}>
            <rect className="casing" {...box} />
            <rect {...box} />
          </g>
        )
      })}
      {shown && (
        <g className="answer">
          <line className="casing" {...shown.line} />
          <line {...shown.line} />
          <polygon points={shown.head} />
        </g>
      )}
      <text className="title" x={left + size / 2} y="13" textAnchor="middle">
        가능한 움직임
      </text>
      <rect
        className="board"
        x={left}
        y={top}
        width={size}
        height={size}
        rx="6"
      />
      <g clipPath={`url(#${board})`}>
        {[1, 2, 3].map((k) => (
          <g key={k} className="grid">
            <line {...svgLine(plane([k, -2]), plane([k, 4]))} />
            <line {...svgLine(plane([-2, k]), plane([4, k]))} />
          </g>
        ))}
        <line className="axis" {...svgLine(plane([-2, 0]), plane([4, 0]))} />
        <line className="axis" {...svgLine(plane([0, -2]), plane([0, 4]))} />
        {pixels.map(({ change }, i) => (
          <line key={i} className={`allowed first${i}`} {...allowed(change)} />
        ))}
      </g>
      {[0, 1, 2, 3].map((k) => (
        <text
          key={k}
          className="tick"
          x={svgNum(plane([k, 0])[0])}
          y={top - 5}
          textAnchor="middle"
        >
          {k}
        </text>
      ))}
      {[0, 1, 2].map((k) => (
        <text
          key={k}
          className="tick"
          x={left - 5}
          y={svgNum(plane([0, k])[1] + 4)}
          textAnchor="end"
        >
          {k}
        </text>
      ))}
      {vector && (
        <g className="answer">
          <line {...vector.line} />
          <polygon points={vector.head} />
        </g>
      )}
      <circle className="true" {...svgCircle(plane(pictureMotion), 4.5)} />
      <text className="tick" x={left + size} y="206" textAnchor="end">
        가로는 오른쪽, 세로는 아래
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 32rem;
          margin: 0.25rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .title {
          font-weight: 600;
        }
        .tick {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .paper {
          fill: #ffffff;
        }
        .ring {
          fill: none;
          stroke: var(--fr-weight);
          stroke-width: 2px;
        }
        .pixel {
          fill: #000000;
          stroke: #808080;
          stroke-opacity: 0.35;
          stroke-width: 0.5px;
        }
        .board {
          fill: var(--fr-body);
        }
        .grid line {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .axis {
          stroke: var(--fr-weight);
          stroke-width: 1.5px;
        }
        .frame rect {
          fill: none;
          stroke-width: 2.5px;
        }
        .first0 rect,
        .allowed.first0 {
          stroke: var(--fr-cone);
        }
        .first1 rect,
        .allowed.first1 {
          stroke: var(--fr-tangent);
        }
        .allowed {
          stroke-width: 3px;
        }
        .allowed.first1 {
          stroke-dasharray: 8 6;
        }
        .answer line {
          stroke: var(--fr-force);
          stroke-width: 3px;
        }
        .answer polygon {
          fill: var(--fr-force);
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-linejoin: round;
          stroke-width: 3px;
        }
        .answer .casing,
        .frame .casing {
          stroke: var(--fr-gap);
          stroke-width: 6px;
        }
        .true {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
      `}</style>
    </svg>
  )
}

/** What the pixels measure when the edge passes them, as a small table. */
function Changes({ pixels }: { pixels: Pixel[] }) {
  return (
    <table>
      <caption>변이 지나갈 때 pixel이 잰 밝기의 차이</caption>
      <thead>
        <tr>
          <th scope="col" />
          <th scope="col">오른쪽 pixel</th>
          <th scope="col">아래 pixel</th>
          <th scope="col">다음 사진</th>
        </tr>
      </thead>
      <tbody>
        {pixels.map(({ change }, i) => (
          <tr key={i}>
            <th scope="row">pixel {i + 1}</th>
            <td>{text(change.ix)}</td>
            <td>{text(change.iy)}</td>
            <td>{text(change.it)}</td>
          </tr>
        ))}
      </tbody>
      <style jsx>{`
        table {
          width: 100%;
          margin: 0.6rem 0 0;
          border-collapse: collapse;
          display: table;
          font-size: 0.82rem;
          font-variant-numeric: tabular-nums;
        }
        caption {
          padding-bottom: 0.2rem;
          color: inherit;
          font-weight: 600;
          text-align: left;
        }
        th,
        td {
          padding: 0.25rem 0.2rem;
          border: 0;
          border-bottom: 1px solid var(--fr-border);
          background: transparent;
          text-align: right;
        }
        thead th {
          color: var(--fr-muted);
          font-weight: 400;
        }
        th[scope="row"] {
          font-weight: 400;
          text-align: left;
          white-space: nowrap;
        }
        td {
          font-weight: 600;
        }
      `}</style>
    </table>
  )
}

export function OpticalFlow() {
  const id = useId()
  const [pattern, setPattern] = useState<Pattern>("edge")
  const [degrees, setDegrees] = useState(0)
  const { step, reset, controls } = usePlayback(3, 0.5)
  const across = degrees * DEG
  const pixels = measured(pattern, across)
  const [first, second] = pixels
  const crossing =
    first && second ? motionFromTwo(first.change, second.change) : null
  const answer = crossing ?? normalFlow(first!.change)
  return (
    <FrictionFigure label="작은 창으로 본 물체의 움직임을 pixel로 계산하는 실습">
      <Choices
        label="창에 보이는 것"
        value={pattern}
        options={[
          { value: "edge", label: "변 하나" },
          { value: "stripe", label: "나란한 변" },
          { value: "corner", label: "꼭짓점" },
        ]}
        onChange={(next) => {
          setPattern(next)
          reset()
        }}
      />
      <RangeField
        id={`${id}-direction`}
        label="변을 돌린 각도"
        value={degrees}
        min={0}
        max={90}
        step={15}
        display={`${degrees}°`}
        onChange={(next) => {
          setDegrees(next)
          reset()
        }}
      />
      <Verdict tone={crossing ? "stick" : "neutral"}>
        {crossing
          ? `두 줄이 한 점에서 만납니다. 움직임은 ${words(answer)} pixel입니다.`
          : `${second ? "두 줄이 겹쳐" : "줄이 하나라"} 답이 정해지지 않습니다. 가장 짧은 답은 ${words(answer)} pixel입니다.`}
      </Verdict>
      <div className="layout">
        <div>
          <Pictures
            pattern={pattern}
            across={across}
            frame={step}
            pixels={pixels}
            answer={answer}
          />
          <Playback>{controls}</Playback>
        </div>
        <div>
          <Legend
            items={[
              {
                tone: "cone",
                label: "pixel 1과 맞는 움직임",
                shape: "line",
              },
              ...(second
                ? [
                    {
                      tone: "tangent" as const,
                      label: "pixel 2와 맞는 움직임",
                      shape: "dash" as const,
                    },
                  ]
                : []),
              { tone: "force", label: "계산한 움직임", shape: "line" },
            ]}
          />
          <PointLegend items={[{ tone: "weight", label: "실제 움직임" }]} />
          <Changes pixels={pixels} />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 0.6rem 1.25rem;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
            align-items: center;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
