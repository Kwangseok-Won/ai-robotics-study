"use client"

/**
 * Why the kinetic energy minus the potential energy? The reader bends a path between two
 * fixed ends and watches its action. The path that really happens is the one where the
 * action curve is flat: a valley for the thrown box, sometimes a hill for a spring.
 */

import { useId, useState } from "react"

import {
  detour,
  detourAction,
  detourSlope,
  throwAction,
  throwHeight,
  throwPath,
  throwSlope,
} from "@workspace/kinematics/lagrangian"

import { Ledger } from "./arm-parts"
import {
  Choices,
  FrictionFigure,
  Legend,
  RadioChoices,
  RangeField,
  Verdict,
  fmt,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const text = (value: number, digits = 2) => fmt(value, digits).replace("-", "−")

const BOX = { mass: 1, duration: 1 }
const SPRING = { mass: 1, stiffness: 4 }
/** A slope that reads as 0.0 counts as flat. */
const isFlat = (slope: number) => Math.abs(slope) < 0.05

interface Study {
  /** Heading of the plot with the path. */
  title: string
  duration: number
  /** Metres shown above and below zero, for the path and for its one free number. */
  reach: number
  path: (t: number) => number
  real: (t: number) => number
  size: number
  action: (size: number) => number
  slope: number
  /** Action at the lower and upper edge of the plot, and the ticks between them. */
  span: readonly [number, number]
  ticks: readonly number[]
}

const TOP = 30
const BOTTOM = 176
const LEFT = { from: 30, to: 154 }
const RIGHT = { from: 208, to: 332 }

function Plots({ study }: { study: Study }) {
  const { duration, reach, path, real, size, action, slope, span } = study
  const timeX = (t: number) =>
    LEFT.from + ((LEFT.to - LEFT.from) * t) / duration
  const metreY = (metres: number) =>
    (TOP + BOTTOM) / 2 - ((BOTTOM - TOP) / 2) * (metres / reach)
  const sizeX = (metres: number) =>
    (RIGHT.from + RIGHT.to) / 2 +
    ((RIGHT.to - RIGHT.from) / 2) * (metres / reach)
  const perAction = (BOTTOM - TOP) / (span[1] - span[0])
  const actionY = (value: number) => BOTTOM - perAction * (value - span[0])
  const curve = (f: (t: number) => number) =>
    svgPoints(
      Array.from({ length: 49 }, (_, i) => {
        const t = (duration * i) / 48
        return [timeX(t), metreY(f(t))] as const
      })
    )
  const actions = Array.from({ length: 65 }, (_, i) => {
    const metres = -reach + (2 * reach * i) / 64
    return [sizeX(metres), actionY(action(metres))] as const
  })
  const point = [sizeX(size), actionY(action(size))] as const
  // The tangent has the same length for every slope and stays inside the plot.
  const steep = (slope * perAction) / (sizeX(1) - sizeX(0))
  const half = 34 / Math.hypot(1, steep)
  const start = Math.max(RIGHT.from, point[0] - half)
  const end = Math.min(RIGHT.to, point[0] + half)
  return (
    <svg
      viewBox="0 0 340 198"
      role="img"
      aria-label={`왼쪽은 시간에 따른 길, 오른쪽은 길을 바꿀 때의 작용 곡선. 크기 ${text(size)} m에서 작용 ${text(action(size))} J·s, 기울기 ${text(slope, 1)} J·s/m.`}
    >
      <text className="title" x="8" y="16">
        {study.title}
      </text>
      <text className="title" x="184" y="16">
        작용 (J·s)
      </text>
      {[reach, 0, -reach].map((value) => (
        <g key={value}>
          <line
            className="grid"
            {...svgLine([LEFT.from, metreY(value)], [LEFT.to, metreY(value)])}
          />
          <text
            className="tick"
            x={LEFT.from - 6}
            y={svgNum(metreY(value) + 4)}
            textAnchor="end"
          >
            {text(value, 0)}
          </text>
        </g>
      ))}
      <text className="tick" x={LEFT.from} y="194" textAnchor="middle">
        0
      </text>
      <text className="tick" x={LEFT.to} y="194" textAnchor="end">
        {duration}초
      </text>
      <polyline className="trial" points={curve(path)} />
      <polyline className="real" points={curve(real)} />
      {[0, duration].map((t) => (
        <circle
          key={t}
          className="end"
          {...svgCircle([timeX(t), metreY(0)], 4)}
        />
      ))}
      {study.ticks.map((value) => (
        <g key={value}>
          <line
            className="grid"
            {...svgLine(
              [RIGHT.from, actionY(value)],
              [RIGHT.to, actionY(value)]
            )}
          />
          <text
            className="tick"
            x={RIGHT.from - 6}
            y={svgNum(actionY(value) + 4)}
            textAnchor="end"
          >
            {text(value, 0)}
          </text>
        </g>
      ))}
      {[-reach, 0, reach].map((value) => (
        <text
          key={value}
          className="tick"
          x={svgNum(sizeX(value))}
          y="194"
          textAnchor={value > 0 ? "end" : value < 0 ? "start" : "middle"}
        >
          {text(value, 0)}
          {value > 0 && " m"}
        </text>
      ))}
      <polyline className="curve" points={svgPoints(actions)} />
      <line
        className="tangent"
        {...svgLine(
          [start, point[1] + steep * (point[0] - start)],
          [end, point[1] - steep * (end - point[0])]
        )}
      />
      <circle className="point" {...svgCircle(point, 5)} />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.6rem auto 0;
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
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .real {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.5px;
          stroke-dasharray: 5 5;
        }
        .trial {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 5px;
          stroke-linejoin: round;
        }
        .end {
          fill: currentColor;
        }
        .curve {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 2px;
        }
        .tangent {
          stroke: var(--fr-tangent);
          stroke-width: 4px;
          stroke-linecap: round;
        }
        .point {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}

const HEIGHTS = ["0.50", "1.23", "2.00", "-1.23"] as const
const SIZES = ["0.00", "0.50"] as const

export function ActionLab() {
  const id = useId()
  const [scene, setScene] = useState<"box" | "spring">("box")
  const [height, setHeight] = useState(0.5)
  const [sign, setSign] = useState<"minus" | "plus">("minus")
  const [size, setSize] = useState(0.5)
  const [seconds, setSeconds] = useState<"1" | "2">("1")

  const isBox = scene === "box"
  const minus = sign === "minus"
  const { mass, duration } = BOX
  const time = Number(seconds)
  const study: Study = isBox
    ? {
        title: "상자의 높이 (m)",
        duration,
        reach: 2,
        path: (t) => throwPath(t, height, duration),
        real: (t) => throwPath(t, throwHeight(duration), duration),
        size: height,
        action: (h) => throwAction(h, mass, duration, minus ? 1 : -1),
        slope: throwSlope(height, mass, duration, minus ? 1 : -1),
        span: [-7, 24],
        ticks: [20, 10, 0],
      }
    : {
        title: "추의 위치 (m)",
        duration: time,
        reach: 1,
        path: (t) => detour(t, size, time),
        real: () => 0,
        size,
        action: (a) => detourAction(a, SPRING.mass, SPRING.stiffness, time),
        slope: detourSlope(size, SPRING.mass, SPRING.stiffness, time),
        span: [-1.2, 1.6],
        ticks: [1, 0, -1],
      }
  const flat = isFlat(study.slope)
  const real = isBox ? isFlat(throwSlope(height, mass, duration)) : flat
  const verdict = isBox
    ? flat
      ? minus
        ? "평평합니다. 상자가 실제로 가는 길입니다."
        : "평평하지만 상자가 갈 수 없는 길입니다."
      : real
        ? "실제로 가는 길인데 평평하지 않습니다."
        : "기울어 있습니다. 상자는 이 길로 가지 않습니다."
    : flat
      ? time === 1
        ? "평평합니다. 골짜기의 바닥입니다."
        : "평평합니다. 이번에는 언덕의 꼭대기입니다."
      : "기울어 있습니다. 추는 이 길로 가지 않습니다."
  return (
    <FrictionFigure label="길과 작용 실습">
      <RadioChoices
        name={`${id}-scene`}
        label="움직이는 것"
        value={scene}
        options={[
          { value: "box", label: "던진 상자" },
          { value: "spring", label: "용수철에 달린 추" },
        ]}
        onChange={setScene}
      />
      {isBox ? (
        <>
          <RadioChoices
            name={`${id}-sign`}
            label="에너지"
            value={sign}
            options={[
              { value: "minus", label: "운동 − 위치" },
              { value: "plus", label: "운동 + 위치" },
            ]}
            onChange={setSign}
          />
          <RangeField
            id={`${id}-height`}
            label="길의 높이"
            value={height}
            min={-2}
            max={2}
            step={0.01}
            display={`${text(height)} m`}
            onChange={setHeight}
          />
          <Choices
            label="높이"
            value={HEIGHTS.find((h) => Number(h) === height) ?? null}
            options={HEIGHTS.map((value) => ({
              value,
              label: value.replace("-", "−"),
            }))}
            onChange={(value) => setHeight(Number(value))}
          />
        </>
      ) : (
        <>
          <RadioChoices
            name={`${id}-time`}
            label="시간"
            value={seconds}
            options={[
              { value: "1", label: "1초" },
              { value: "2", label: "2초" },
            ]}
            onChange={setSeconds}
          />
          <RangeField
            id={`${id}-size`}
            label="길의 크기"
            value={size}
            min={-1}
            max={1}
            step={0.05}
            display={`${text(size)} m`}
            onChange={setSize}
          />
          <Choices
            label="크기"
            value={SIZES.find((a) => Number(a) === size) ?? null}
            options={SIZES.map((value) => ({ value, label: value }))}
            onChange={(value) => setSize(Number(value))}
          />
        </>
      )}
      <Plots study={study} />
      <Ledger
        items={[
          {
            term: "작용",
            value: `${text(study.action(study.size))} J·s`,
            widest: "00.00 J·s",
          },
          {
            term: "곡선의 기울기",
            value: `${text(study.slope, 1)} J·s/m`,
            widest: "−00.0 J·s/m",
            tone: "tangent",
          },
        ]}
      />
      <div className="verdict">
        <Verdict tone={flat ? (real ? "stick" : "slip") : "neutral"}>
          {verdict}
        </Verdict>
      </div>
      <Legend
        items={[
          { tone: "accent", label: "바꾸어 본 길", shape: "line" },
          { tone: "muted", label: "실제로 가는 길", shape: "dash" },
        ]}
      />
      <style jsx>{`
        .verdict {
          margin-top: 0.6rem;
        }
      `}</style>
    </FrictionFigure>
  )
}
