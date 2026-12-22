"use client"

/**
 * LQR and MPC lesson, "입력에 가중치를 주는 이유". Slide 39 of the MIT 6.3100 lecture
 * shows one column per state weight Q: position, speed and support, from bottom to top.
 * The slide may not be copied, and every column has its own scale, which hides how much
 * the input grows. Here all runs share one scale (two-mass-lqr.ts). The run of slide 40
 * without a weight on the speeds shows why the position hardly gains on slide 39.
 */

import { useId, useState } from "react"

import {
  TWO_MASS_TICK,
  TWO_MASS_TICKS,
  twoMassRun,
  type StateWeighting,
  type TwoMassFrame,
} from "@workspace/kinematics/two-mass-lqr"

import { RadioChoices, RangeField, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const WEIGHTINGS: { value: StateWeighting; label: string }[] = [
  { value: "I", label: "I₄" },
  { value: "10I", label: "10I₄" },
  { value: "100I", label: "100I₄" },
  { value: "positions", label: "위치에만 100" },
]
const SECONDS = TWO_MASS_TICK * TWO_MASS_TICKS

/** A readout number with a real minus sign, and never a negative zero. */
const num = (value: number) => {
  const text = fmt(value)
  return text === "-0.00" ? "0.00" : text.replace("-", "−")
}

/* --------------------------------- Graphs ---------------------------------- */

const LEFT = 40
const at = (tick: number) => LEFT + (272 * tick) / TWO_MASS_TICKS
/** `title` is the baseline of the row's name and `top` the upper end of the cursor. */
const ROWS = [
  {
    key: "u",
    name: "입력 u (지지점의 위치)",
    title: 13,
    top: 24,
    zero: 134,
    unit: 7.2,
    ticks: [0, 5, 10, 15],
  },
  {
    key: "v",
    name: "아래 물체의 속도",
    title: 164,
    top: 172,
    zero: 226,
    unit: 58,
    ticks: [0, 0.5],
  },
  {
    key: "x",
    name: "아래 물체의 위치",
    title: 256,
    top: 264,
    zero: 328,
    unit: 56,
    ticks: [0, 1],
  },
] as const
type Row = (typeof ROWS)[number]

const point = (row: Row, frame: TwoMassFrame, tick: number) =>
  [at(tick), row.zero - row.unit * frame[row.key]] as [number, number]

function Graphs({
  weighting,
  tick,
}: {
  weighting: StateWeighting
  tick: number
}) {
  const { frames } = twoMassRun(weighting)
  const now = frames[tick]!
  const label = WEIGHTINGS.find((w) => w.value === weighting)!.label
  const others = WEIGHTINGS.filter((w) => w.value !== weighting)
  const start = point(ROWS[0], frames[0]!, 0)
  // A low start would put its label on the curves, which all settle at 1.
  const startY = Math.min(start[1] + 4, ROWS[0].zero - 20)
  const path = (row: Row, all: TwoMassFrame[]) =>
    svgPoints(all.map((frame, i) => point(row, frame, i)))
  return (
    <svg
      viewBox="0 0 324 350"
      role="img"
      aria-label={`Q가 ${label}일 때 지지점은 처음에 ${num(frames[0]!.u)}까지 움직입니다. ${fmt(tick * TWO_MASS_TICK, 1)}초에 지지점은 ${num(now.u)}, 아래 물체의 속도는 ${num(now.v)}, 위치는 ${num(now.x)}입니다. 목표 위치는 1입니다.`}
    >
      {ROWS.map((row) => (
        <g key={row.key}>
          <text className="name" x={0} y={row.title}>
            {row.name} <tspan className="value">{num(now[row.key])}</tspan>
          </text>
          {row.ticks.map((value) => (
            <g key={value}>
              <line
                className={row.key === "x" && value === 1 ? "goal" : "grid"}
                {...svgLine(
                  [at(0), row.zero - row.unit * value],
                  [at(TWO_MASS_TICKS), row.zero - row.unit * value]
                )}
              />
              <text
                className="tick"
                x={LEFT - 6}
                y={svgNum(row.zero - row.unit * value + 4)}
                textAnchor="end"
              >
                {row.key === "x" && value === 1 ? "목표 1" : value}
              </text>
            </g>
          ))}
          {others.map((other) => (
            <polyline
              key={other.value}
              className="other"
              points={path(row, twoMassRun(other.value).frames)}
            />
          ))}
          <line
            className="cursor"
            {...svgLine([at(tick), row.top], [at(tick), row.zero + 6])}
          />
          <polyline className="chosen" points={path(row, frames)} />
          <circle {...svgCircle(point(row, now, tick), 4.5)} />
        </g>
      ))}
      <line
        className="lead"
        {...svgLine([start[0] + 6, start[1]], [start[0] + 44, startY - 4])}
      />
      <circle className="first" {...svgCircle(start, 4.5)} />
      <text x={start[0] + 48} y={svgNum(startY)}>
        처음 <tspan className="value">{num(frames[0]!.u)}</tspan>
      </text>
      {[0, 1, 2, 3, 4].map((second) => (
        <text
          key={second}
          className="tick"
          x={svgNum(at(second / TWO_MASS_TICK))}
          y={346}
          textAnchor="middle"
        >
          {second === SECONDS ? `${second}초` : second}
        </text>
      ))}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0 auto;
        }
        text {
          fill: currentColor;
          font-size: 12.5px;
          font-variant-numeric: tabular-nums;
        }
        .value {
          font-weight: 700;
        }
        .tick {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .goal {
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
          stroke-dasharray: 5 3;
        }
        .cursor {
          stroke: currentColor;
          opacity: 0.5;
        }
        .lead {
          stroke: var(--fr-muted);
          stroke-dasharray: 2 3;
        }
        polyline {
          fill: none;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        .other {
          stroke: color-mix(in srgb, currentColor 38%, transparent);
          stroke-width: 1.5px;
        }
        .chosen {
          stroke: var(--fr-accent);
          stroke-width: 2.5px;
        }
        circle {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .first {
          fill: var(--fr-gap);
          stroke: var(--fr-accent);
          stroke-width: 2.25px;
        }
      `}</style>
    </svg>
  )
}

/* ------------------------------- Comparison -------------------------------- */

function Runs({
  weighting,
  tick,
}: {
  weighting: StateWeighting
  tick: number
}) {
  return (
    <table className="runs">
      <thead>
        <tr>
          <th scope="col">Q</th>
          <th scope="col">처음 입력</th>
          <th scope="col">{fmt(tick * TWO_MASS_TICK, 1)}초의 위치</th>
        </tr>
      </thead>
      <tbody>
        {WEIGHTINGS.map(({ value, label }) => {
          const { frames } = twoMassRun(value)
          return (
            <tr
              key={value}
              className={value === weighting ? "chosen" : undefined}
            >
              <th scope="row">{label}</th>
              <td>{num(frames[0]!.u)}</td>
              <td>{num(frames[tick]!.x)}</td>
            </tr>
          )
        })}
      </tbody>
      <style jsx>{`
        /* The class comes first to outrank the table styles of both sites. */
        .runs {
          display: table;
          width: 100%;
          margin: 0.5rem 0 0;
          border-collapse: collapse;
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
        }
        .runs thead,
        .runs tr {
          background: transparent;
          border: 0;
        }
        .runs th,
        .runs td {
          padding: 0.3rem 0.4rem;
          border: 0;
          border-bottom: 1px solid var(--fr-border);
          background: transparent;
          color: inherit;
          font-weight: 400;
          text-align: right;
          white-space: nowrap;
        }
        .runs thead th {
          color: var(--fr-muted);
        }
        .runs th:first-child {
          text-align: left;
        }
        .runs .chosen th,
        .runs .chosen td {
          font-weight: 700;
          background: color-mix(in srgb, var(--fr-accent) 12%, transparent);
        }
      `}</style>
    </table>
  )
}

/* ---------------------------------- Figure --------------------------------- */

export function LqrStateWeights() {
  const id = useId()
  const [weighting, setWeighting] = useState<StateWeighting>("I")
  const [tick, setTick] = useState(Math.round(2 / TWO_MASS_TICK))
  return (
    <RebuiltFigure
      label="상태 가중치를 키운 네 번의 실험"
      title="Q를 100배로 키우면 무엇이 얼마나 달라질까요?"
      source={{
        name: "MIT 6.3100, Linear Quadratic Regulator, 슬라이드 39~40쪽",
        href: "https://introcontrol.mit.edu/_static/fall24/lectures/Linear_Quadratic_Regulator.pdf#page=39",
      }}
      note="운동방정식은 같은 강의 32쪽, m = 1, k = 2, b = 1.4는 27쪽의 값이고 R = 1입니다. 위치에만 100을 준 실험은 40쪽에 있습니다. 원본은 실험마다 눈금이 다르고 지지점을 1만큼 높여 그립니다. 여기서는 같은 눈금을 쓰고 지지점을 처음 위치에서 잽니다. 위 물체의 곡선은 뺐습니다."
    >
      <div className="layout">
        <Graphs weighting={weighting} tick={tick} />
        <div className="panel">
          <RadioChoices
            name={`${id}-weighting`}
            label="Q"
            value={weighting}
            options={WEIGHTINGS}
            onChange={(v) => setWeighting(v as StateWeighting)}
          />
          <RangeField
            id={`${id}-time`}
            label="시각"
            value={tick * TWO_MASS_TICK}
            min={0}
            max={SECONDS}
            step={2 * TWO_MASS_TICK}
            display={`${fmt(tick * TWO_MASS_TICK, 1)}초`}
            onChange={(seconds) => setTick(Math.round(seconds / TWO_MASS_TICK))}
          />
          <Runs weighting={weighting} tick={tick} />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        .panel {
          container-type: inline-size;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
