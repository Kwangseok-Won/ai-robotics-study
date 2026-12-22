"use client"

/**
 * LQR and MPC lesson, "자동차는 왜 차로 중앙에 닿기 전에 방향을 바꿀까요?". Slide 14-24
 * of Stanford EE392m shows that one short turn leaves a heading and an offset that keeps
 * changing. Slide 14-25 shows a controller that turns back before the centre. The slides
 * may not be copied, and the cost printed on 14-23 does not give the plotted run: with r
 * between 0.01 and 3283 it goes past the centre, which the plot does not. So the reader
 * steers here, with the two formulas of slide 14-22 (lane-steering.ts).
 *
 * The three graphs share the time axis. At constant speed time is also the distance along
 * the road, so the upper graph is a view of the lane from above, stretched sideways.
 */

import { useId, useState } from "react"

import {
  LANE_SPEED,
  LANE_TICK,
  LANE_TICKS,
  LONGEST_TURN,
  sidewaysSpeed,
  steerToLane,
} from "@workspace/kinematics/lane-steering"

import { RadioChoices, RangeField, Verdict, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Run = ReturnType<typeof steerToLane>

/** A readout number with a real minus sign. */
const num = (value: number, digits = 2) => fmt(value, digits).replace("-", "−")
const seconds = (ticks: number) => fmt(ticks * LANE_TICK, 1)

/* --------------------------------- Picture --------------------------------- */

/** Pixels per second along the road. */
const SECOND = 68
const at = (tick: number) => 40 + SECOND * LANE_TICK * tick
const OFFSET = { zero: 88, unit: 50, ticks: [1, 0, -1] }
const HEADING = { zero: 204, unit: 20, ticks: [0, -1, -2] }
const RATE = { zero: 293, unit: 16, ticks: [1, 0, -1] }
/** Top and bottom of the line that marks the end of the turn, one per graph. */
const SWITCH: [number, number][] = [
  [24, 160],
  [200, 246],
  [274, 312],
]
/** How much more the picture stretches a metre sideways than along the road. */
const STRETCH = Math.round((OFFSET.unit * LANE_SPEED) / SECOND)

const height = (row: { zero: number; unit: number }, value: number) =>
  row.zero - row.unit * value

/** A car seen from above, turned like the stretched path. */
function Car({ tick, run }: { tick: number; run: Run }) {
  const slope = (OFFSET.unit * sidewaysSpeed(run.headings[tick]!)) / SECOND
  const angle = svgNum((-Math.atan(slope) * 180) / Math.PI)
  const x = svgNum(at(tick))
  const y = svgNum(height(OFFSET, run.offsets[tick]!))
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect className="body" x={-11} y={-5.5} width={22} height={11} rx={3} />
      <rect className="glass" x={2} y={-3.5} width={4} height={7} rx={1} />
      <style jsx>{`
        .body {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .glass {
          fill: var(--fr-gap);
        }
      `}</style>
    </g>
  )
}

function Lane({ turn, run, says }: { turn: number; run: Run; says: string }) {
  const left = run.offsets[turn]!
  const end = run.offsets[LANE_TICKS]!
  const steps = run.rates.flatMap((rate, k): [number, number][] => [
    [at(k), height(RATE, rate)],
    [at(k + 1), height(RATE, rate)],
  ])
  // The free side of the distance label: below the path, before or after the switch.
  const early = turn <= 6
  return (
    <svg
      viewBox="0 0 324 330"
      role="img"
      aria-label={`중앙에서 1 m 벗어난 차가 ${seconds(turn)}초 동안 중앙 쪽으로 꺾습니다. 그때 중앙까지 ${num(left)} m가 남습니다. ${says}`}
    >
      <text className="title" x={0} y={13}>
        중앙에서 벗어난 거리 (m)
      </text>
      <text className="title" x={0} y={192}>
        방향각 (°)
      </text>
      <text className="title" x={0} y={266}>
        방향각 변화율 (°/s)
      </text>
      {[OFFSET, HEADING, RATE].map((row) =>
        row.ticks.map((value) => (
          <g key={`${row.zero} ${value}`}>
            <line
              className={value === 0 ? "zero" : "grid"}
              {...svgLine(
                [at(0), height(row, value)],
                [at(LANE_TICKS), height(row, value)]
              )}
            />
            <text
              className="tick"
              x={row === OFFSET ? 26 : 34}
              y={height(row, value) + 4}
              textAnchor="end"
            >
              {row === OFFSET && value === 0 ? "중앙" : num(value, 0)}
            </text>
          </g>
        ))
      )}
      {[0, 1, 2, 3, 4].map((t) => (
        <text
          key={t}
          className="tick"
          x={svgNum(at(t / LANE_TICK))}
          y={326}
          textAnchor="middle"
        >
          {t === 4 ? "4초" : t}
        </text>
      ))}
      {SWITCH.map(([from, to]) => (
        <line
          key={from}
          className="switch"
          {...svgLine([at(turn), from], [at(turn), to])}
        />
      ))}

      <line
        className="left"
        {...svgLine([at(turn), height(OFFSET, left)], [at(turn), OFFSET.zero])}
      />
      <text
        className="strong"
        x={svgNum(at(turn) + (early ? 7 : -5))}
        y={OFFSET.zero + (early ? -5 : 15)}
        textAnchor={early ? "start" : "end"}
      >
        {num(left)} m
      </text>
      <polyline
        points={svgPoints(
          run.offsets.map((y, k) => [at(k), height(OFFSET, y)])
        )}
      />
      {[0, 5, 10, 15, 20].map((tick) => (
        <Car key={tick} tick={tick} run={run} />
      ))}
      <text
        className="strong"
        x={322}
        y={svgNum(height(OFFSET, end) + 22)}
        textAnchor="end"
      >
        {num(end)} m
      </text>
      <polyline
        points={svgPoints(
          run.headings.map((a, k) => [at(k), height(HEADING, a)])
        )}
      />
      <circle
        {...svgCircle(
          [at(LANE_TICKS), height(HEADING, run.headings[LANE_TICKS]!)],
          4
        )}
      />
      <polyline points={svgPoints(steps)} />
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
        .title {
          font-weight: 600;
        }
        .strong {
          font-weight: 700;
        }
        .tick {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .zero {
          stroke: var(--fr-muted);
          stroke-dasharray: 8 4;
        }
        .switch {
          stroke: var(--fr-muted);
          stroke-dasharray: 2 3;
        }
        .left {
          stroke: var(--fr-tangent);
          stroke-width: 4px;
        }
        polyline {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 2.25px;
          stroke-linejoin: round;
        }
        circle {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- Figure --------------------------------- */

export function LaneSteering() {
  const id = useId()
  const [turn, setTurn] = useState(8)
  const [back, setBack] = useState(false)
  const run = steerToLane(turn, back)
  const end = run.offsets[LANE_TICKS]!
  const heading = run.headings[LANE_TICKS]!
  const away = num(Math.abs(end))
  const arrives = back && Math.abs(end) < 0.005
  const says = back
    ? `${seconds(2 * turn)}초에 차로와 나란해집니다. ${arrives ? "중앙에 맞았습니다." : end > 0 ? `중앙까지 ${away} m가 남습니다.` : `중앙을 ${away} m 지나쳤습니다.`}`
    : `방향각 ${num(heading, 1)}°가 남아 1초에 ${num(Math.abs(sidewaysSpeed(heading)))} m씩 계속 옆으로 갑니다. 4초에는 ${end > 0 ? `중앙까지 ${away} m가 남습니다.` : `중앙을 ${away} m 지나칩니다.`}`
  return (
    <RebuiltFigure
      label="차로 중앙으로 돌아가는 차"
      title="중앙에 맞추려면 언제 반대로 꺾어야 할까요?"
      source={{
        name: "Stanford EE392m 14강, 슬라이드 14-22~14-25",
        href: "https://web.stanford.edu/class/archive/ee/ee392m/ee392m.1056/Lecture14_MPC.pdf#page=24",
      }}
      note={`원본 14-24는 한 구간만 꺾은 반응이고, 14-25는 MPC가 조향한 결과입니다. 여기서는 14-25처럼 시속 50마일로 1 m 벗어난 곳에서 출발해 방향각을 1초에 1°씩 바꿉니다. 꺾는 시간은 직접 고릅니다. 옆 방향은 앞 방향보다 약 ${STRETCH}배 늘려 그렸습니다.`}
    >
      <div className="layout">
        <Lane turn={turn} run={run} says={says} />
        <div className="panel">
          <RangeField
            id={`${id}-turn`}
            label="꺾는 시간"
            value={turn * LANE_TICK}
            min={LANE_TICK}
            max={LONGEST_TURN * LANE_TICK}
            step={LANE_TICK}
            display={`${seconds(turn)}초`}
            onChange={(time) => setTurn(Math.round(time / LANE_TICK))}
          />
          <RadioChoices
            name={`${id}-back`}
            label="그다음"
            value={back ? "back" : "keep"}
            options={[
              { value: "keep", label: "그대로 둔다" },
              { value: "back", label: "반대로 꺾는다" },
            ]}
            onChange={(v) => setBack(v === "back")}
          />
          <Verdict tone={arrives ? "stick" : "neutral"}>{says}</Verdict>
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
