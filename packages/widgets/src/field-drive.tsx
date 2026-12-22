"use client"

/**
 * A room that is warmer on the right and warms up everywhere (flow.ts), seen from above.
 * A thermometer on the wall and one on a driving robot read it. The reader chooses speed and
 * heading and sees that the robot's reading changes by two shares that add up.
 */

import { useId, useState } from "react"

import {
  isothermPlace,
  isothermSpeed,
  readingRate,
  robotPlace,
  roomTemperature,
  type Rate,
  type Vec2,
} from "@workspace/kinematics/flow"

import {
  Choices,
  DEG,
  FrictionFigure,
  Playback,
  RangeField,
  arrow,
  fmt,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const WIDE = 6
const DEEP = 6
const START: Vec2 = [3, 3]
const SECONDS = 5
const TICKS = 10
/** The line of equal temperature on which the robot starts. */
const FIRST = roomTemperature(START[0], 0)
/** Lines of equal temperature that cross the room during the five seconds. */
const LINES = Array.from({ length: 8 }, (_, i) => 18 + i / 2)

const speeds = ["0", "0.1", "0.2", "0.4"] as const
type Speed = (typeof speeds)[number]
const headings = ["0", "90", "180", "270"] as const

const UNIT = 48
const LEFT = 22
const TOP = 30
const FLOOR = TOP + UNIT * DEEP
const X = (metres: number) => LEFT + UNIT * metres
const Y = (metres: number) => FLOOR - UNIT * metres
/** Length of an arrow for 1 m/s. At 0.4 m/s it still ends below the wall thermometer. */
const REACH = 80
const text = (value: number, digits: number) =>
  fmt(value, digits).replace("-", "−")

function Room({
  speed,
  angle,
  time,
}: {
  speed: number
  angle: number
  time: number
}) {
  const place = robotPlace(START, speed, angle, time)
  const at: Vec2 = [X(place[0]), Y(place[1])]
  const nose: Vec2 = [Math.cos(angle), -Math.sin(angle)]
  const along = (from: number, by: number): Vec2 => [
    at[0] + (from + by) * nose[0],
    at[1] + (from + by) * nose[1],
  ]
  const drive = arrow(along(11, 0), along(11, REACH * speed), 8)
  const line = isothermPlace(FIRST, time)
  const wander = arrow(
    [X(line), FLOOR - 18],
    [X(line) - REACH * isothermSpeed, FLOOR - 18],
    8
  )
  const reading = `${fmt(roomTemperature(place[0], time), 1)} °C`
  const wall = `${fmt(roomTemperature(START[0], time), 1)} °C`
  // The label keeps clear of the arrow and of the way behind the robot.
  const level = Math.abs(nose[0]) > Math.abs(nose[1])
  const label: Vec2 = level ? [at[0], at[1] + 24] : [at[0] + 44, at[1]]
  const inside = (temperature: number) => {
    const x = isothermPlace(temperature, time)
    return x > -0.001 && x < WIDE + 0.001
  }
  return (
    <svg
      viewBox="0 0 332 340"
      role="img"
      aria-label={`위에서 본 방. 오른쪽이 따뜻합니다. ${fmt(time, 1)}초에 벽 온도계는 ${wall}, 로봇의 온도계는 ${reading}입니다. 로봇은 왼쪽 벽에서 ${fmt(place[0], 1)} m, 아래쪽 벽에서 ${fmt(place[1], 1)} m 떨어져 있습니다.`}
    >
      {LINES.map((temperature, i) => {
        const from = Math.max(0, isothermPlace(temperature, time))
        const to = Math.min(WIDE, isothermPlace(temperature + 0.5, time))
        return to > from ? (
          <rect
            key={temperature}
            className="warm"
            x={svgNum(X(from))}
            y={TOP}
            width={svgNum(UNIT * (to - from))}
            height={UNIT * DEEP}
            fillOpacity={svgNum(0.04 + 0.055 * i)}
          />
        ) : null
      })}
      <line className="same" {...svgLine([X(line), TOP], [X(line), FLOOR])} />
      {wander && (
        <g className="wander">
          <line {...wander.line} />
          <polygon points={wander.head} />
        </g>
      )}
      <rect
        className="walls"
        x={LEFT}
        y={TOP}
        width={UNIT * WIDE}
        height={UNIT * DEEP}
      />
      {LINES.filter(inside).map((temperature) => (
        <text
          key={temperature}
          className={temperature === FIRST ? "mark own" : "mark"}
          x={svgNum(X(isothermPlace(temperature, time)))}
          y={FLOOR + 16}
          textAnchor="middle"
        >
          {fmt(temperature, 1)}
          {temperature === FIRST && " °C"}
        </text>
      ))}
      <circle className="start" {...svgCircle([X(START[0]), Y(START[1])], 3)} />
      <line className="way" {...svgLine([X(START[0]), Y(START[1])], at)} />
      {drive && (
        <g className="drive">
          <line {...drive.line} />
          <polygon points={drive.head} />
        </g>
      )}
      <circle className="robot" {...svgCircle(at, 10)} />
      <circle className="nose" {...svgCircle(along(5, 0), 2.6)} />
      <rect
        className="tag"
        x={svgNum(label[0] - 28)}
        y={svgNum(label[1] - 10)}
        width="56"
        height="20"
        rx="4"
      />
      <text
        className="reading"
        x={svgNum(label[0])}
        y={svgNum(label[1] + 4.5)}
        textAnchor="middle"
      >
        {reading}
      </text>
      <circle className="fixed" {...svgCircle([X(START[0]), TOP - 4], 6)} />
      <text className="wall" x={X(START[0])} y="15" textAnchor="middle">
        벽 온도계 {wall}
      </text>
      <text className="clock" x={LEFT + UNIT * WIDE} y="15" textAnchor="end">
        {fmt(time, 1)}초
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 0.25rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .warm {
          fill: var(--fr-force);
        }
        .walls {
          fill: none;
          stroke: var(--fr-weight);
          stroke-width: 2.5px;
        }
        .same {
          stroke: var(--fr-force);
          stroke-width: 2.5px;
        }
        .wander line {
          stroke: var(--fr-force);
          stroke-width: 3px;
        }
        .wander polygon {
          fill: var(--fr-force);
        }
        .mark {
          fill: var(--fr-muted);
          font-size: 12.5px;
        }
        .own {
          fill: var(--fr-force);
          font-weight: 600;
        }
        .start {
          fill: var(--fr-accent);
        }
        .way {
          stroke: var(--fr-accent);
          stroke-width: 2px;
        }
        .drive line {
          stroke: var(--fr-accent);
          stroke-width: 3px;
        }
        .drive polygon {
          fill: var(--fr-accent);
        }
        .robot {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .nose {
          fill: var(--fr-gap);
        }
        .reading {
          fill: var(--fr-accent);
          font-weight: 600;
        }
        .tag {
          fill: var(--fr-gap);
        }
        .fixed {
          fill: var(--fr-circumscribed);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .wall {
          fill: var(--fr-circumscribed);
          font-weight: 600;
        }
        .clock {
          font-weight: 600;
        }
      `}</style>
    </svg>
  )
}

const ZERO = 172
const B = (rate: number) => ZERO + 360 * rate

/** The two shares put end to end, and their sum. */
function Shares({ rate }: { rate: Rate }) {
  const rows = [
    { name: "이 자리가 데워지는 몫", from: 0, to: rate.here },
    { name: "움직여서 생기는 몫", from: rate.here, to: rate.total },
    { name: "로봇이 읽는 변화", from: 0, to: rate.total },
  ]
  const values = [rate.here, rate.moving, rate.total]
  const y = (row: number) => 38 + 28 * row
  return (
    <svg
      viewBox="0 0 332 112"
      role="img"
      aria-label={`로봇의 온도계가 1초에 변하는 양. 이 자리가 데워지는 몫 ${text(rate.here, 3)}, 움직여서 생기는 몫 ${text(rate.moving, 3)}, 더하면 ${text(rate.total, 3)} °C입니다.`}
    >
      <text className="title" x="0" y="12">
        1초에 변하는 온도 (°C)
      </text>
      <line className="zero" {...svgLine([ZERO, 24], [ZERO, 108])} />
      {rows.map(({ name, from, to }, i) => (
        <g key={name} className={`row${i}`}>
          <text x="0" y={y(i) + 4.5}>
            {name}
          </text>
          <rect
            x={svgNum(Math.min(B(from), B(to)) - 1)}
            y={y(i) - 7}
            width={svgNum(Math.abs(B(to) - B(from)) + 2)}
            height="14"
            rx="1"
          />
          <text className="value" x="332" y={y(i) + 4.5} textAnchor="end">
            {text(values[i]!, 3)}
          </text>
        </g>
      ))}
      <line
        className="join"
        {...svgLine([B(rate.here), y(0) + 7], [B(rate.here), y(1) - 7])}
      />
      <line
        className="join"
        {...svgLine([B(rate.total), y(1) + 7], [B(rate.total), y(2) - 7])}
      />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 0.25rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .title,
        .value,
        .row2 text {
          font-weight: 600;
        }
        .zero {
          stroke: var(--fr-weight);
        }
        .join {
          stroke: var(--fr-weight);
          stroke-dasharray: 2 2;
        }
        .row0 rect {
          fill: var(--fr-circumscribed);
        }
        .row1 rect {
          fill: var(--fr-accent);
        }
        .row2 rect {
          fill: var(--fr-force);
        }
      `}</style>
    </svg>
  )
}

export function FieldDrive() {
  const id = useId()
  const [speed, setSpeed] = useState<Speed>("0.4")
  const [heading, setHeading] = useState(0)
  const { step, controls } = usePlayback(SECONDS * TICKS, 1 / TICKS)
  const angle = heading * DEG
  const quick = headings.find((value) => Number(value) === heading) ?? null
  return (
    <FrictionFigure label="데워지는 방에서 벽 온도계와 로봇의 온도계를 견주는 실습">
      <Choices
        label="속력 (m/s)"
        value={speed}
        options={speeds.map((value) => ({
          value,
          label: value === "0" ? "정지" : value,
        }))}
        onChange={setSpeed}
      />
      <RangeField
        id={`${id}-heading`}
        label="가는 방향"
        value={heading}
        min={0}
        max={350}
        step={10}
        display={`${heading}°`}
        onChange={setHeading}
      />
      <Choices
        label="방향"
        value={quick}
        options={headings.map((value) => ({ value, label: `${value}°` }))}
        onChange={(value) => setHeading(Number(value))}
      />
      <div className="layout">
        <Room speed={Number(speed)} angle={angle} time={step / TICKS} />
        <div>
          <Playback>{controls}</Playback>
          <Shares rate={readingRate(Number(speed), angle)} />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 0.75rem 1.25rem;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: center;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
