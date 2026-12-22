"use client"

/**
 * A car follows a 90 degree corner with Autoware's pure pursuit controller and the vehicle
 * model of its planning simulator (pure-pursuit.ts). The reader changes the speed, the
 * look-ahead distance and the steering response, and sees when the car cuts the corner,
 * when it swings and when it loses the path.
 */

import { useId, useMemo, useState } from "react"

import {
  HALF_WIDTH,
  LOOKAHEAD_MAX,
  LOOKAHEAD_MIN,
  TICK,
  cornerPath,
  curvatureAt,
  lookaheadRule,
  nearestIndex,
  pathError,
  pursue,
  toCar,
  type Point,
} from "@workspace/kinematics/pure-pursuit"

import { CarTop } from "./car-top"
import {
  DEG,
  FrictionFigure,
  Legend,
  RadioChoices,
  RangeField,
  Verdict,
  fmt,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const road = cornerPath(20, 10, 25)
/** Width of the lane in metres, and how far the car may drift before it touches a line. */
const LANE = 3.5
const MARGIN = LANE / 2 - HALF_WIDTH
const SHORTEST = 3
const speeds = [3, 5, 8] as const

const delays = [
  { value: "sample", label: "그대로" },
  { value: "compensated", label: "보상" },
  { value: "none", label: "없음" },
] as const

type Speed = `${(typeof speeds)[number]}`
type Delay = (typeof delays)[number]["value"]
type Run = ReturnType<typeof pursue>

const SCALE = 10
const at = ([x, y]: Point): Point => [34 + SCALE * x, 366 - SCALE * y]
const side = (error: number) => (error > 0 ? "안쪽" : "바깥쪽")
const degrees = (radians: number) =>
  `${fmt(radians / DEG, 1).replace("-", "−")}°`

/** Largest distances to both sides of the path. The corner turns left, so inside is left. */
function widest(run: Run) {
  const errors = run.samples.map((sample) => sample.error)
  const inside = Math.max(0, ...errors)
  const outside = Math.max(0, ...errors.map((error) => -error))
  return { inside, outside, worst: Math.max(inside, outside) }
}

function drive(speed: number, lookahead: number | "rule", delay: Delay) {
  return pursue(road, {
    speed,
    lookahead,
    compensate: delay === "compensated",
    ...(delay === "none" && { delay: 0, lag: 0 }),
  })
}

/** Points on the circle that the car aims to drive, from the rear axle to the goal. */
function aim(pose: { x: number; y: number; phi: number }, goal: Point) {
  const [ahead, left] = toCar(pose, goal)
  const turn = 2 * Math.atan2(left, ahead)
  const chord = Math.hypot(ahead, left)
  return Array.from({ length: 17 }, (_, i): Point => {
    const part = (turn * i) / 16
    const reach =
      Math.abs(turn) < 1e-6
        ? (chord * i) / 16
        : (chord * Math.sin(part / 2)) / Math.sin(turn / 2)
    const heading = pose.phi + part / 2
    return at([
      pose.x + reach * Math.cos(heading),
      pose.y + reach * Math.sin(heading),
    ])
  })
}

function TopView({
  run,
  step,
  predicted,
  label,
}: {
  run: Run
  step: number
  /** Show the pose that the controller expects after the delay. */
  predicted: boolean
  label: string
}) {
  const line = svgPoints(road.map(({ x, y }) => at([x, y])))
  const trail = run.samples.map(({ x, y }) => at([x, y]))
  const now = run.samples[step]!
  const here = at([now.x, now.y])
  const seen = at([now.seen.x, now.seen.y])
  const readings = [
    ["시각", `${fmt(now.t, 1)}초`],
    ["전방 주시 거리", `${fmt(now.lookahead)} m`],
    ["조향 명령", degrees(now.command)],
    ["실제 앞바퀴", degrees(now.steer)],
    ["경로에서", `${side(now.error)} ${fmt(Math.abs(now.error))} m`],
  ]
  return (
    <svg viewBox="0 0 360 390" role="img" aria-label={label}>
      <polyline className="edge" points={line} />
      <polyline className="road" points={line} />
      <polyline className="middle" points={line} />
      <polyline className="later" points={svgPoints(trail)} />
      <polyline
        className="trail"
        points={svgPoints(trail.slice(0, step + 1))}
      />
      <circle className="reach" {...svgCircle(seen, SCALE * now.lookahead)} />
      {predicted && (
        <g opacity="0.4">
          <CarTop
            at={seen}
            heading={now.seen.phi}
            steer={now.steer}
            scale={SCALE}
          />
        </g>
      )}
      <CarTop at={here} heading={now.phi} steer={now.steer} scale={SCALE} />
      <polyline className="arc" points={svgPoints(aim(now.seen, now.goal))} />
      <circle className="goal" {...svgCircle(at(now.goal), 5.5)} />
      <g className="ruler">
        <path d="M20 40V34H120V40" />
        <text x="70" y="27" textAnchor="middle">
          10 m
        </text>
      </g>
      <text x="26" y="330">
        출발
      </text>
      {readings.map(([name, value], i) => (
        <g key={name}>
          <text className="name" x="20" y={86 + 24 * i}>
            {name}
          </text>
          <text className="value" x="228" y={86 + 24 * i} textAnchor="end">
            {value}
          </text>
        </g>
      ))}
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
        .value {
          font-weight: 600;
        }
        polyline {
          fill: none;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        .edge {
          stroke: var(--fr-muted);
          stroke-width: 36.5px;
          stroke-linecap: butt;
        }
        .road {
          stroke: color-mix(in srgb, currentColor 12%, var(--fr-gap));
          stroke-width: 34px;
          stroke-linecap: butt;
        }
        .middle {
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
          stroke-dasharray: 5 6;
        }
        .later {
          stroke: color-mix(in srgb, var(--fr-cone) 55%, transparent);
          stroke-width: 1.5px;
        }
        .trail {
          stroke: var(--fr-cone);
          stroke-width: 3px;
        }
        .reach {
          fill: none;
          stroke: var(--fr-muted);
          stroke-dasharray: 4 5;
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
        .ruler path {
          fill: none;
          stroke: currentColor;
        }
      `}</style>
    </svg>
  )
}

/** Largest distance from the path against the look-ahead distance, one run per metre. */
function Sweep({
  runs,
  chosen,
  rule,
}: {
  runs: { lookahead: number; worst: number | null }[]
  chosen: { from: number; to: number; worst: number | null }
  rule: boolean
}) {
  const x = (metres: number) => 38 + 22 * (metres - SHORTEST)
  const top = 2.5
  const y = (metres: number) => 122 - 40 * Math.min(metres, top)
  const held = runs.filter((run) => run.worst !== null)
  const best = held.reduce((a, b) => (b.worst! < a.worst! ? b : a))
  const lost = runs[runs.length - held.length - 1]
  return (
    <svg
      viewBox="0 0 324 160"
      role="img"
      aria-label={`전방 주시 거리에 따른 가장 큰 벗어남. ${best.lookahead} m일 때 ${fmt(best.worst!)} m로 가장 작습니다.${lost ? ` ${lost.lookahead} m까지는 경로를 잃습니다.` : ""}`}
    >
      <text className="title" x="0" y="12">
        가장 크게 벗어난 거리 (m)
      </text>
      {[0, 1, 2].map((value) => (
        <g key={value}>
          <line
            className="grid"
            {...svgLine([x(SHORTEST), y(value)], [x(LOOKAHEAD_MAX), y(value)])}
          />
          <text className="tick" x="26" y={y(value) + 4} textAnchor="end">
            {value}
          </text>
        </g>
      ))}
      {[3, 6, 9, 12, 15].map((value) => (
        <text
          key={value}
          className="tick"
          x={x(value)}
          y="138"
          textAnchor="middle"
        >
          {value === 15 ? "15 m" : value}
        </text>
      ))}
      <line
        className="limit"
        {...svgLine([x(SHORTEST), y(MARGIN)], [x(LOOKAHEAD_MAX), y(MARGIN)])}
      />
      <polyline
        points={svgPoints(
          held.map(({ lookahead, worst }) => [x(lookahead), y(worst!)])
        )}
      />
      {runs.map(({ lookahead, worst }) =>
        worst === null ? (
          <path
            key={lookahead}
            className="lost"
            d={`M${x(lookahead) - 4} 26l8 8m0-8l-8 8`}
          />
        ) : (
          <circle key={lookahead} {...svgCircle([x(lookahead), y(worst)], 3)} />
        )
      )}
      {lost && (
        <text className="tick" x={x(lost.lookahead) + 11} y="34">
          경로를 잃음
        </text>
      )}
      {rule && chosen.worst !== null ? (
        <line
          className="rule"
          {...svgLine(
            [x(chosen.from), y(chosen.worst)],
            [x(chosen.to), y(chosen.worst)]
          )}
        />
      ) : (
        <circle
          className="now"
          {...svgCircle(
            [x(chosen.from), chosen.worst === null ? 30 : y(chosen.worst)],
            7
          )}
        />
      )}
      <text className="tick" x="170" y="155" textAnchor="middle">
        전방 주시 거리
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0.75rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 12.5px;
          font-variant-numeric: tabular-nums;
        }
        .title {
          font-weight: 600;
        }
        .tick {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .limit {
          stroke: var(--fr-slip);
          stroke-width: 1.5px;
          stroke-dasharray: 6 4;
        }
        polyline {
          fill: none;
          stroke: var(--fr-cone);
          stroke-width: 2px;
        }
        circle {
          fill: var(--fr-cone);
        }
        .now {
          fill: none;
          stroke: var(--fr-tangent);
          stroke-width: 3px;
        }
        .rule {
          stroke: var(--fr-tangent);
          stroke-width: 5px;
          stroke-linecap: round;
        }
        .lost {
          fill: none;
          stroke: var(--fr-slip);
          stroke-width: 2.25px;
          stroke-linecap: round;
        }
      `}</style>
    </svg>
  )
}

export function PursuitLab() {
  const id = useId()
  const [speed, setSpeed] = useState<Speed>("5")
  const [delay, setDelay] = useState<Delay>("sample")
  const [method, setMethod] = useState<"manual" | "rule">("manual")
  const [lookahead, setLookahead] = useState(8)
  const rule = method === "rule"
  const run = useMemo(
    () => drive(Number(speed), rule ? "rule" : lookahead, delay),
    [speed, rule, lookahead, delay]
  )
  const sweep = useMemo(
    () =>
      Array.from({ length: LOOKAHEAD_MAX - SHORTEST + 1 }, (_, i) => {
        const metres = SHORTEST + i
        const tried = drive(Number(speed), metres, delay)
        return {
          lookahead: metres,
          worst: tried.lost ? null : widest(tried).worst,
        }
      }),
    [speed, delay]
  )
  const last = run.samples.length - 1
  const { step, controls } = usePlayback(last, TICK)
  const now = run.samples[step]!
  const near = nearestIndex(road, now.seen, now.near)
  const terms = lookaheadRule(
    Number(speed),
    curvatureAt(road, near),
    pathError(road, now.seen, near)
  )
  const limit =
    terms.distance === LOOKAHEAD_MIN
      ? "최소 "
      : terms.distance === LOOKAHEAD_MAX
        ? "최대 "
        : ""
  const { inside, outside, worst } = widest(run)
  const used = run.samples.map((sample) => sample.lookahead)
  const end = run.samples[last]!
  const verdict = run.lost
    ? `${fmt(end.t, 1)}초에 경로를 잃었습니다.`
    : worst < MARGIN
      ? `차로 안에서 달렸습니다. 가장 크게 벗어난 거리는 ${fmt(worst)} m입니다.`
      : `차선을 넘었습니다. ${side(inside - outside)}으로 ${fmt(worst)} m까지 벗어났습니다.`

  return (
    <FrictionFigure label="전방 주시 거리와 경로 추종 실습">
      <RadioChoices
        name={`${id}-speed`}
        label="속력"
        value={speed}
        options={speeds.map((v) => ({
          value: `${v}` as Speed,
          label: `${v} m/s`,
        }))}
        onChange={setSpeed}
      />
      <RadioChoices
        name={`${id}-delay`}
        label="조향 지연"
        value={delay}
        options={delays}
        onChange={setDelay}
      />
      <RadioChoices
        name={`${id}-method`}
        label="거리 정하기"
        value={method}
        options={[
          { value: "manual", label: "직접" },
          { value: "rule", label: "Autoware의 규칙" },
        ]}
        onChange={setMethod}
      />
      <RangeField
        id={`${id}-lookahead`}
        label="전방 주시 거리"
        value={rule ? now.lookahead : lookahead}
        min={SHORTEST}
        max={LOOKAHEAD_MAX}
        step={rule ? 0.01 : 0.5}
        display={`${fmt(rule ? now.lookahead : lookahead, rule ? 2 : 1)} m`}
        disabled={rule}
        onChange={setLookahead}
      />
      {rule && (
        <p className="sum">
          속력 <b>{fmt(terms.bySpeed)}</b> − 굽은 정도{" "}
          <b>{fmt(-terms.byCurvature)}</b> + 벗어난 거리{" "}
          <b>{fmt(terms.byError)}</b> → {limit}
          <b>{fmt(terms.distance)} m</b>
        </p>
      )}
      <div className="layout">
        <div>
          <TopView
            run={run}
            step={step}
            predicted={delay === "compensated"}
            label={`위에서 본 직각 모퉁이와 차의 자취. ${fmt(now.t, 1)}초에 차는 경로의 ${side(now.error)}으로 ${fmt(Math.abs(now.error))} m 벗어나 있습니다. ${verdict}`}
          />
          {controls}
          <Legend
            items={[
              { tone: "muted", label: "계획한 경로", shape: "dash" },
              { tone: "cone", label: "달린 길", shape: "line" },
              { tone: "tangent", label: "목표점까지 원호", shape: "line" },
            ]}
          />
        </div>
        <div className="panel">
          <Verdict tone={run.lost || worst >= MARGIN ? "slip" : "stick"}>
            {verdict}
          </Verdict>
          <Sweep
            runs={sweep}
            rule={rule}
            chosen={{
              from: Math.min(...used),
              to: Math.max(...used),
              worst: run.lost ? null : worst,
            }}
          />
          <Legend
            items={[
              { tone: "tangent", label: "지금 설정", shape: "line" },
              {
                tone: "slip",
                label: `차선에 닿는 ${fmt(MARGIN)} m`,
                shape: "dash",
              },
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
          margin-top: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        .panel {
          container-type: inline-size;
        }
        .sum {
          margin: 0.35rem 0 0;
          font-variant-numeric: tabular-nums;
        }
        .layout :global(.mj-playback) {
          max-width: 27rem;
          margin: 0.5rem auto 0;
        }
        .layout :global(.mj-row) {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
        }
        .layout :global(.mj-row button) {
          flex: 1 1 auto;
          min-height: 2.5rem;
          padding: 0 0.5rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        .layout :global(.mj-row .mj-key) {
          border-color: var(--fr-accent);
          background: color-mix(in srgb, var(--fr-accent) 16%, transparent);
          font-weight: 600;
        }
        .layout :global(.mj-row button:disabled) {
          opacity: 0.55;
          cursor: default;
        }
        .layout :global(.mj-playback input) {
          width: 100%;
          margin: 0.6rem 0 0;
          accent-color: var(--fr-accent);
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
