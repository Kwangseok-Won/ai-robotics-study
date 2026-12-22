"use client"

/**
 * LQR and MPC lesson, "MIT에서 두 움직임을 비교하는 방법". Slide 16 of the MIT 6.3100
 * lecture shows two controllers in two columns: the top of the spring (the input), the
 * position and the velocity of the mass. The slide may not be copied and does not state
 * the spring, so this figure computes both columns from the printed poles, the equation
 * of motion of slide 10 and a spring of the lesson's choice (spring-input.ts).
 *
 * The upper drawing is to scale: one unit is the way the mass has to go, so the reader
 * sees how much further the top travels than the mass.
 */

import { Fragment, useId, useState } from "react"

import {
  SPRING_CONTROLLERS,
  SPRING_STIFFNESSES,
  springSamples,
  type SpringController,
} from "@workspace/kinematics/spring-input"

import {
  RadioChoices,
  RangeField,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Stiffness = (typeof SPRING_STIFFNESSES)[number]
type Sample = ReturnType<typeof springSamples>[number]

const TITLES: Record<SpringController, string> = {
  A: "극점 −2.58 ± 2.77j",
  B: "극점 −5, −5.5",
}

/** A readout number with a real minus sign. */
const num = (value: number) => fmt(value).replace("-", "−")

/* ----------------------------- Springs to scale ---------------------------- */

/** Width of one controller's half of either drawing. */
const HALF = 162
/** Pixels per unit of displacement, for the top and for the mass alike. */
const UNIT = 8
const REST = { top: 138, mass: 182 }
const MASS_HEIGHT = 24
const FLOOR = 244

/** The zigzag of a spring between two heights, with a straight end on both sides. */
function coil(x: number, from: number, to: number) {
  const lead = 5
  const turns = 12
  const points: [number, number][] = [[x, from]]
  for (let i = 0; i <= turns; i++) {
    const side = i === 0 || i === turns ? 0 : i % 2 === 0 ? 9 : -9
    points.push([x + side, from + lead + ((to - from - 2 * lead) * i) / turns])
  }
  points.push([x, to])
  return points
}

function SpringColumn({
  controller,
  sample,
}: {
  controller: SpringController
  sample: Sample
}) {
  const x = 56
  const bar = REST.top - UNIT * sample.u
  const mass = REST.mass - UNIT * sample.y
  const stretch = sample.u - sample.y
  const move = arrow([98, REST.top], [98, bar], 9)
  // The word beside the spring stays clear of the line of the rest height.
  const middle = (bar + mass) / 2 + 4
  const onLine = middle > REST.top - 8 && middle < REST.top + 16
  const wordY = onLine ? REST.top - 8 : middle
  return (
    <g className={controller}>
      <text className="name" x={6} y={17}>
        {controller}
      </text>
      <line className="rest" x1={14} y1={REST.top} x2={106} y2={REST.top} />
      <text x={104} y={REST.top + 15}>
        처음 높이
      </text>
      <polyline className="coil" points={svgPoints(coil(x, bar, mass))} />
      <rect
        className="bar"
        x={x - 28}
        y={svgNum(bar - 5)}
        width={56}
        height={5}
        rx={1}
      />
      {move && (
        <>
          <line className="shaft" {...move.line} />
          <polygon className="head" points={move.head} />
        </>
      )}
      <text className="value" x={106} y={svgNum(Math.min(bar + 9, 126))}>
        u {num(sample.u)}
      </text>
      {Math.abs(stretch) > 0.005 && (
        <text x={2} y={svgNum(wordY)}>
          {stretch > 0 ? "늘어남" : "눌림"}
        </text>
      )}
      <line
        className="rest"
        x1={82}
        y1={REST.mass + MASS_HEIGHT / 2 - UNIT}
        x2={106}
        y2={REST.mass + MASS_HEIGHT / 2 - UNIT}
      />
      <text x={110} y={REST.mass + MASS_HEIGHT / 2 - UNIT + 4}>
        목표 1
      </text>
      <rect
        className="mass"
        x={x - 23}
        y={svgNum(mass)}
        width={46}
        height={MASS_HEIGHT}
        rx={3}
      />
      <polygon
        className="pointer"
        points={svgPoints([
          [x + 23, mass + MASS_HEIGHT / 2 - 5],
          [x + 32, mass + MASS_HEIGHT / 2],
          [x + 23, mass + MASS_HEIGHT / 2 + 5],
        ])}
      />
      <text className="inside" x={x} y={svgNum(mass + 16)} textAnchor="middle">
        물체
      </text>
      {/* The damper resists the speed of the mass, so its housing stands on the floor. */}
      <line
        className="rod"
        {...svgLine([x, mass + MASS_HEIGHT], [x, mass + MASS_HEIGHT + 30])}
      />
      <line
        className="rod"
        {...svgLine(
          [x - 7, mass + MASS_HEIGHT + 30],
          [x + 7, mass + MASS_HEIGHT + 30]
        )}
      />
      <path
        className="rod"
        d={`M${x - 11} 221V${FLOOR}M${x + 11} 221V${FLOOR}`}
      />
      <text x={x + 18} y={238}>
        댐퍼
      </text>
      <line className="floor" x1={14} y1={FLOOR} x2={112} y2={FLOOR} />
      <style jsx>{`
        text {
          fill: currentColor;
          font-size: 12.5px;
        }
        .name {
          font-size: 15px;
          font-weight: 700;
        }
        .value {
          font-weight: 700;
        }
        .inside {
          font-weight: 600;
        }
        .rest {
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
          stroke-dasharray: 5 3;
        }
        .coil {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.75px;
          stroke-linejoin: round;
        }
        .bar,
        .head,
        .pointer {
          fill: var(--tone);
        }
        .shaft {
          stroke: var(--tone);
          stroke-width: 2.25px;
        }
        .mass {
          fill: color-mix(in srgb, var(--tone) 26%, var(--fr-gap));
          stroke: var(--tone);
          stroke-width: 1.5px;
        }
        .rod {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.75px;
        }
        .floor {
          stroke: currentColor;
          stroke-width: 1.25px;
        }
      `}</style>
    </g>
  )
}

function Springs({ current }: { current: Record<SpringController, Sample> }) {
  const time = `${fmt(current.A.t)}초`
  const words = SPRING_CONTROLLERS.map(
    (c) => `${c}의 윗끝 ${num(current[c].u)}, 물체 ${num(current[c].y)}`
  )
  return (
    <svg
      viewBox="0 0 324 250"
      role="img"
      aria-label={`${time}의 두 스프링. ${words.join(". ")}. 물체의 목표는 1입니다.`}
    >
      {SPRING_CONTROLLERS.map((c, i) => (
        <g key={c} transform={`translate(${i * HALF} 0)`}>
          <SpringColumn controller={c} sample={current[c]} />
        </g>
      ))}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0 auto;
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- Graphs --------------------------------- */

const GRAPH = { left: 26, width: 140, gap: 14 }
/** The three rows of the slide. Each row has one scale for both columns. */
const ROWS = [
  { key: "u", name: "윗끝 u", zero: 128, unit: 6, ticks: [0, 5, 10] },
  { key: "y", name: "위치 y", zero: 210, unit: 46, ticks: [0, 1] },
  { key: "v", name: "속도", zero: 284, unit: 24, ticks: [0, 1, 2] },
] as const
const ROW_TOPS = [40, 158, 234] as const

const timeX = (column: number, t: number) =>
  GRAPH.left + column * (GRAPH.width + GRAPH.gap) + (GRAPH.width * t) / 2

function Graphs({
  samples,
  tick,
}: {
  samples: Record<SpringController, Sample[]>
  tick: number
}) {
  const words = SPRING_CONTROLLERS.map((c) => {
    const s = samples[c][tick]!
    return `${c}: 윗끝 ${num(s.u)}, 위치 ${num(s.y)}, 속도 ${num(s.v)}`
  })
  return (
    <svg
      viewBox="0 0 324 312"
      role="img"
      aria-label={`두 제어기의 윗끝, 위치, 속도 그래프. ${fmt(tick / 100)}초에 ${words.join(". ")}. 처음 윗끝은 A ${num(samples.A[0]!.u)}, B ${num(samples.B[0]!.u)}입니다.`}
    >
      {ROWS.map((row) =>
        row.ticks.map((value) => (
          <text
            key={row.key + value}
            className="tick"
            x={GRAPH.left - 5}
            y={row.zero - row.unit * value + 4}
            textAnchor="end"
          >
            {value}
          </text>
        ))
      )}
      {SPRING_CONTROLLERS.map((c, column) => {
        const left = timeX(column, 0)
        const right = timeX(column, 2)
        const now = timeX(column, tick / 100)
        return (
          <g key={c} className={c}>
            <text x={left} y={14}>
              <tspan className="name">{c}</tspan> {TITLES[c]}
            </text>
            {ROWS.map((row, i) => (
              <Fragment key={row.key}>
                <text x={left} y={ROW_TOPS[i]! - 6}>
                  {row.name}{" "}
                  <tspan className="value">
                    {num(samples[c][tick]![row.key])}
                  </tspan>
                </text>
                {row.ticks.map((value) => (
                  <line
                    key={value}
                    className={
                      row.key === "y" && value === 1 ? "target" : "grid"
                    }
                    x1={left}
                    x2={right}
                    y1={row.zero - row.unit * value}
                    y2={row.zero - row.unit * value}
                  />
                ))}
              </Fragment>
            ))}
            {[0, 1, 2].map((t) => (
              <text
                key={t}
                className="tick"
                x={timeX(column, t)}
                y={306}
                textAnchor={t === 0 ? "start" : t === 1 ? "middle" : "end"}
              >
                {t === 2 ? "2초" : t}
              </text>
            ))}
            {/* The cursor stops at every row's name, so that it never crosses text. */}
            {ROWS.map((row, i) => (
              <line
                key={row.key}
                className="cursor"
                {...svgLine([now, ROW_TOPS[i]!], [now, row.zero + 6])}
              />
            ))}
            {ROWS.map((row) => (
              <polyline
                key={row.key}
                points={svgPoints(
                  samples[c].map((s) => [
                    timeX(column, s.t),
                    row.zero - row.unit * s[row.key],
                  ])
                )}
              />
            ))}
            {ROWS.map((row) => (
              <circle
                key={row.key}
                {...svgCircle(
                  [now, row.zero - row.unit * samples[c][tick]![row.key]],
                  4.5
                )}
              />
            ))}
          </g>
        )
      })}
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
        .name {
          font-size: 15px;
          font-weight: 700;
        }
        .value {
          font-weight: 700;
        }
        .tick {
          fill: var(--fr-muted);
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 16%, transparent);
        }
        .target {
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
          stroke-dasharray: 5 3;
        }
        .cursor {
          stroke: currentColor;
          stroke-width: 1px;
          opacity: 0.55;
        }
        polyline {
          fill: none;
          stroke: var(--tone);
          stroke-width: 2.25px;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        circle {
          fill: var(--tone);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- Figure --------------------------------- */

export function LqrSpringInput() {
  const id = useId()
  const [stiffness, setStiffness] = useState<Stiffness>(2)
  const [tick, setTick] = useState(0)
  const samples = {
    A: springSamples("A", stiffness),
    B: springSamples("B", stiffness),
  }
  const current = { A: samples.A[tick]!, B: samples.B[tick]! }
  const first = { A: samples.A[0]!.u, B: samples.B[0]!.u }
  return (
    <RebuiltFigure
      label="스프링 윗끝을 움직이는 두 제어기"
      title="물체를 1만큼 올리려면 윗끝은 얼마나 움직일까요?"
      source={{
        name: "MIT 6.3100, Linear Quadratic Regulator, 슬라이드 16쪽",
        href: "https://introcontrol.mit.edu/_static/fall24/lectures/Linear_Quadratic_Regulator.pdf#page=16",
      }}
      note="극점은 슬라이드에 적힌 값입니다. k/m과 b/m은 16쪽에 없어 수업에서 정했습니다. k/m = 2 (1/s²)와 b/m = 1.4 (1/s)는 같은 강의 27쪽이 두 물체 예제에 쓴 값이고, 4와 8은 비교용입니다. 원본의 윗끝 그래프는 2에서 멈춥니다. 여기서는 윗끝을 처음 높이부터 재므로 1에서 멈춥니다."
    >
      <div className="layout">
        <div className="springs">
          <Springs current={current} />
        </div>
        <div className="panel">
          <RangeField
            id={`${id}-time`}
            label="시각"
            value={tick / 100}
            min={0}
            max={2}
            step={0.01}
            display={`${fmt(tick / 100)}초`}
            onChange={(seconds) => setTick(Math.round(seconds * 100))}
          />
          <RadioChoices
            name={`${id}-stiffness`}
            label="스프링 k/m"
            value={String(stiffness)}
            options={SPRING_STIFFNESSES.map((s) => ({
              value: String(s),
              label: String(s),
            }))}
            onChange={(v) => setStiffness(Number(v) as Stiffness)}
          />
          <Verdict tone="neutral">
            출발할 때 윗끝은 A에서 {num(first.A)}, B에서 {num(first.B)}까지
            올라갑니다. B가 {num(first.B / first.A)}배입니다.
          </Verdict>
        </div>
        <div className="graphs">
          <Graphs samples={samples} tick={tick} />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > div {
          min-width: 0;
        }
        .layout :global(.A) {
          --tone: var(--fr-cone);
        }
        .layout :global(.B) {
          --tone: var(--fr-tangent);
        }
        .panel {
          container-type: inline-size;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            grid-template-areas: "springs graphs" "panel graphs";
            align-items: start;
            column-gap: 1.25rem;
          }
          .springs {
            grid-area: springs;
          }
          .panel {
            grid-area: panel;
          }
          .graphs {
            grid-area: graphs;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
