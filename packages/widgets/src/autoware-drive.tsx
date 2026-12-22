"use client"

/**
 * Ten recorded seconds of Autoware around a corner (autoware-drive-data.ts). The view from
 * above and the two plots share one time, so that the reader can compare what MPC and pure
 * pursuit commanded at the same place, and check the lesson's formulas against the latter.
 */

import { type PointerEvent, type ReactNode } from "react"

import { arcTo, type Point } from "@workspace/kinematics/pure-pursuit"

import {
  last,
  lesson,
  mpc,
  planAt,
  poseAt,
  purePursuit,
  tick,
} from "./autoware-drive-data"
import { CarTop } from "./car-top"
import { DEG, FrictionFigure, Playback, fmt } from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const SCALE = 12.5
/** The start heads up the page; its frame has x ahead and y to the left. */
const at = ([ahead, left]: Point): Point => [
  26 - SCALE * left,
  568 - SCALE * ahead,
]
const track = ({ x, y }: { x: number[]; y: number[] }) =>
  x.map((ahead, i) => at([ahead, y[i]!]))
const mpcTrack = track(mpc)
const pursuitTrack = track(purePursuit)

/** The corner turns right, so both plots draw the right side, the inside, upwards. */
const toRight = (radians: number) => -radians / DEG
const curves = {
  steer: {
    mpc: mpc.command.map(toRight),
    pursuit: purePursuit.command.map(toRight),
    lesson: lesson.map(({ command }) => toRight(command)),
  },
  offset: {
    mpc: mpc.offset.map((left) => -left),
    pursuit: purePursuit.offset.map((left) => -left),
  },
}

const turn = (degrees: number) => {
  const size = fmt(Math.abs(degrees), 1)
  if (size === "0.0") return "0.0°"
  return `${degrees > 0 ? "오른쪽" : "왼쪽"} ${size}°`
}
const aside = (metres: number) => {
  const size = fmt(Math.abs(metres))
  if (size === "0.00") return "0.00 m"
  return `${metres > 0 ? "안쪽" : "바깥"} ${size} m`
}

function TopView({ step }: { step: number }) {
  const pose = poseAt(step)
  const { goal, lookahead } = lesson[step]!
  const here = at([pose.x, pose.y])
  return (
    <svg
      viewBox="0 0 360 304"
      role="img"
      aria-label={`위에서 본 오른쪽 모퉁이와 두 차의 자취. ${fmt(step * tick, 1)}초에 pure pursuit는 계획한 길의 ${aside(curves.offset.pursuit[step]!)}, MPC는 ${aside(curves.offset.mpc[step]!)}에 있습니다.`}
    >
      <polyline className="plan" points={svgPoints(planAt(step).map(at))} />
      <polyline className="mpc" points={svgPoints(mpcTrack)} />
      <polyline className="pursuit" points={svgPoints(pursuitTrack)} />
      <CarTop
        at={here}
        heading={pose.phi + Math.PI / 2}
        steer={purePursuit.wheel[step]!}
        scale={SCALE}
      />
      <polyline className="arc" points={svgPoints(arcTo(pose, goal).map(at))} />
      <circle className="goal" {...svgCircle(at(goal), 5)} />
      <circle className="other" {...svgCircle(mpcTrack[step]!, 4)} />
      <path className="ruler" d="M206 292v6h62.5v-6" />
      <text x="237" y="286" textAnchor="middle">
        5 m
      </text>
      <text className="name" x="128" y="128">
        시각
      </text>
      <text x="340" y="128" textAnchor="end">
        {fmt(step * tick, 1)}초
      </text>
      <text className="name" x="128" y="152">
        속력
      </text>
      <text x="340" y="152" textAnchor="end">
        시속 {fmt(purePursuit.speed[step]! * 3.6, 1)} km
      </text>
      <text className="name" x="128" y="176">
        전방 주시 거리
      </text>
      <text x="340" y="176" textAnchor="end">
        {fmt(lookahead)} m
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0 auto;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .name {
          fill: var(--fr-muted);
        }
        polyline {
          fill: none;
          stroke-linejoin: round;
          stroke-width: 2px;
        }
        .plan {
          stroke: var(--fr-muted);
          stroke-dasharray: 5 4;
          stroke-width: 1.5px;
        }
        .mpc {
          stroke: var(--fr-accent);
        }
        .pursuit {
          stroke: var(--fr-tangent);
        }
        .arc {
          stroke: var(--fr-tangent);
          stroke-width: 3px;
        }
        .goal {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .other {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .ruler {
          fill: none;
          stroke: currentColor;
        }
      `}</style>
    </svg>
  )
}

const LEFT = 62
const RIGHT = 326
const timeX = (step: number) => LEFT + ((RIGHT - LEFT) * step) / last

function Plot({
  title,
  label,
  top,
  bottom,
  ticks,
  series,
  dots = [],
  step,
  onSeek,
}: {
  title: string
  label: string
  /** Values at the upper and the lower edge. */
  top: number
  bottom: number
  ticks: readonly { value: number; name: string }[]
  series: { mpc: number[]; pursuit: number[] }
  /** One value per sample, drawn at every fifth. */
  dots?: number[]
  step: number
  onSeek: (step: number) => void
}) {
  const y = (value: number) => 26 + (118 * (top - value)) / (top - bottom)
  const line = (values: number[]) =>
    svgPoints(values.map((value, i) => [timeX(i), y(value)]))
  const seek = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 340
    onSeek(((x - LEFT) / (RIGHT - LEFT)) * last)
  }
  return (
    <svg
      viewBox="0 0 340 170"
      role="img"
      aria-label={label}
      onPointerDown={seek}
      onPointerMove={(event) => event.buttons > 0 && seek(event)}
    >
      <text className="title" x="0" y="12">
        {title}
      </text>
      {ticks.map(({ value, name }) => (
        <g key={value}>
          <line
            className={value === 0 ? "zero" : "grid"}
            {...svgLine([LEFT, y(value)], [RIGHT, y(value)])}
          />
          <text x={LEFT - 6} y={svgNum(y(value) + 4)} textAnchor="end">
            {name}
          </text>
        </g>
      ))}
      {[0, 2, 4, 6, 8, 10].map((seconds) => (
        <text
          key={seconds}
          x={svgNum(timeX(seconds / tick))}
          y="162"
          textAnchor="middle"
        >
          {seconds === 10 ? "10초" : seconds}
        </text>
      ))}
      <line
        className="now"
        {...svgLine([timeX(step), 22], [timeX(step), 148])}
      />
      <polyline className="mpc" points={line(series.mpc)} />
      <polyline className="pursuit" points={line(series.pursuit)} />
      {dots.map(
        (value, i) =>
          i % 5 === 0 && (
            <circle key={i} {...svgCircle([timeX(i), y(value)], 3.2)} />
          )
      )}
      <circle
        className="mpc-now"
        {...svgCircle([timeX(step), y(series.mpc[step]!)], 4.5)}
      />
      <circle
        className="pursuit-now"
        {...svgCircle([timeX(step), y(series.pursuit[step]!)], 4.5)}
      />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.5rem auto 0;
          cursor: ew-resize;
          touch-action: pan-y;
          user-select: none;
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }
        .title {
          fill: currentColor;
          font-size: 12.5px;
          font-weight: 600;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .zero {
          stroke: var(--fr-faint);
        }
        .now {
          stroke: var(--fr-muted);
        }
        polyline {
          fill: none;
          stroke-linejoin: round;
          stroke-width: 2px;
        }
        .mpc {
          stroke: var(--fr-accent);
        }
        .pursuit {
          stroke: var(--fr-tangent);
        }
        circle {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .mpc-now {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
        }
        .pursuit-now {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
        }
      `}</style>
    </svg>
  )
}

/** The values at one time. The heads of the columns are the legend of the drawings. */
function Values({ step }: { step: number }) {
  const heads: [string, ReactNode][] = [
    ["mpc", "MPC"],
    ["pursuit", "pure pursuit"],
    ["lesson", "수업의 식"],
  ]
  return (
    <table>
      <thead>
        <tr>
          <td />
          {heads.map(([kind, name]) => (
            <th key={kind} scope="col">
              <span className={kind} />
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">조향 명령</th>
          <td>{turn(curves.steer.mpc[step]!)}</td>
          <td>{turn(curves.steer.pursuit[step]!)}</td>
          <td>{turn(curves.steer.lesson[step]!)}</td>
        </tr>
        <tr>
          <th scope="row">계획한 길</th>
          <td>{aside(curves.offset.mpc[step]!)}</td>
          <td>{aside(curves.offset.pursuit[step]!)}</td>
          <td />
        </tr>
      </tbody>
      <style jsx>{`
        table {
          display: table;
          width: 100%;
          margin: 0.75rem 0 0;
          border-collapse: collapse;
          table-layout: fixed;
          font-size: 0.8rem;
          font-variant-numeric: tabular-nums;
          line-height: 1.35;
        }
        thead,
        tr {
          border: 0;
          background: none;
        }
        th,
        td {
          padding: 0.3rem 0.2rem;
          border: 0;
          border-top: 1px solid var(--fr-border);
          background: none;
          color: inherit;
          text-align: left;
          vertical-align: top;
        }
        thead th,
        thead td {
          border-top: 0;
        }
        tbody th {
          color: var(--fr-muted);
          font-weight: normal;
        }
        tbody td {
          font-weight: 600;
        }
        span {
          display: block;
          width: 1.25rem;
          height: 3px;
          margin: 0.2rem 0;
          background: var(--fr-accent);
        }
        .pursuit {
          background: var(--fr-tangent);
        }
        .lesson {
          width: 0.55rem;
          height: 0.55rem;
          margin: 0 0 0.05rem;
          border: 1.5px solid currentColor;
          border-radius: 50%;
          background: none;
        }
      `}</style>
    </table>
  )
}

export function AutowareDrive() {
  const { step, setStep, controls } = usePlayback(last, tick)
  return (
    <FrictionFigure label="Autoware 2.0.0의 주행 기록">
      <div className="layout">
        <div>
          <TopView step={step} />
          <Playback>{controls}</Playback>
        </div>
        <div>
          <Plot
            title="오른쪽으로 돌리라는 명령"
            label="시간에 따른 조향 명령. MPC와 pure pursuit의 기록, 수업의 식으로 계산한 값"
            top={21}
            bottom={-2}
            ticks={[0, 10, 20].map((value) => ({ value, name: `${value}°` }))}
            series={curves.steer}
            dots={curves.steer.lesson}
            step={step}
            onSeek={setStep}
          />
          <Plot
            title="계획한 길에서 벗어난 거리"
            label="시간에 따라 계획한 길에서 벗어난 거리. MPC와 pure pursuit의 기록"
            top={0.3}
            bottom={-0.2}
            ticks={[
              { value: 0.2, name: "안쪽 0.2" },
              { value: 0, name: "0 m" },
              { value: -0.2, name: "바깥 0.2" },
            ]}
            series={curves.offset}
            step={step}
            onSeek={setStep}
          />
          <Values step={step} />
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
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
