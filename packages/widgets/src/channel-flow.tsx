"use client"

/**
 * A river that changes its width, seen from above (flow.ts). A gauge on a post and a robot
 * boat that drifts with the water read the same water. The reader moves the gauge, changes
 * the width at the end and compares both records over time and over place.
 */

import { useId, useState } from "react"

import {
  buoyArrival,
  buoyPlace,
  channelGain,
  channelGrowth,
  channelSpeed,
  channelWidth,
  river,
  type Channel,
  type Vec2,
} from "@workspace/kinematics/flow"

import {
  Choices,
  FrictionFigure,
  Legend,
  Playback,
  RangeField,
  Values,
  arrow,
  fmt,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const ends = [1, 2, 3] as const
type End = `${(typeof ends)[number]}`
type Axis = "time" | "place"

/** Steps of the clock per second, and seconds between two rows of drawn water. */
const TICKS = 10
const ROW = 0.5

const UNIT = 60
const LEFT = 34
const MIDDLE = 110
/** From the middle of the river to the edge of the map, 18 units past the widest river. */
const SHORE = 108
/** Length of an arrow for 1 m/s. */
const REACH = 40
const X = (metres: number) => LEFT + UNIT * metres
const text = (value: number, digits = 2) => fmt(value, digits).replace("-", "−")

/** Short strokes that drift with the water: a stroke is as long as the way of 0.15 s. */
function waterPath(step: number, channel: Channel): string {
  const strokes: string[] = []
  const last = buoyArrival(channel.length, channel)
  for (let age = (step % (TICKS * ROW)) / TICKS; age <= last; age += ROW) {
    const x = buoyPlace(age, channel)
    const back = Math.max(0, x - 0.15 * channelSpeed(x, channel))
    for (const lane of [-0.8, -0.4, 0, 0.4, 0.8]) {
      const y = (at: number) =>
        svgNum(MIDDLE + (UNIT * lane * channelWidth(at, channel)) / 2)
      strokes.push(`M${svgNum(X(back))} ${y(back)}L${svgNum(X(x))} ${y(x)}`)
    }
  }
  return strokes.join("")
}

function River({
  channel,
  step,
  gauge,
  boat,
}: {
  channel: Channel
  step: number
  gauge: number
  boat: number
}) {
  const half = (x: number) => (UNIT * channelWidth(x, channel)) / 2
  const end = channel.length
  const bank = (side: 1 | -1): Vec2[] => [
    [X(0), MIDDLE + side * half(0)],
    [X(end), MIDDLE + side * half(end)],
  ]
  const post: Vec2 = [X(gauge), MIDDLE - half(gauge) / 2]
  const speed = (x: number) => channelSpeed(x, channel)
  const flowFrom = (x: number, y: number, at: number) =>
    arrow([x, y], [x + REACH * speed(at), y], 8)
  const postArrow = flowFrom(post[0] + 6, post[1], gauge)
  const boatArrow = flowFrom(X(boat) + 14, MIDDLE, boat)
  /** A label on the land clears the bank along its whole width of about 52 units. */
  const below = (x: number) =>
    MIDDLE + Math.max(half(x), half(x === 0 ? 0.9 : end - 0.9)) + 13
  return (
    <svg
      viewBox="0 0 332 237"
      role="img"
      aria-label={`위에서 본 강. 시각 ${fmt(step / TICKS, 1)}초에 말뚝은 ${fmt(gauge, 1)} m, 로봇은 ${fmt(boat)} m 지점에 있습니다. 물의 속도는 말뚝에서 ${fmt(speed(gauge))} m/s, 로봇이 있는 곳에서 ${fmt(speed(boat))} m/s입니다.`}
    >
      <polygon
        className="water"
        points={svgPoints([...bank(-1), ...bank(1).reverse()])}
      />
      {([-1, 1] as const).map((side) => (
        <g key={side}>
          <polygon
            className="land"
            points={svgPoints([
              ...bank(side),
              [X(end), MIDDLE + side * SHORE],
              [X(0), MIDDLE + side * SHORE],
            ])}
          />
          <polyline className="bank" points={svgPoints(bank(side))} />
        </g>
      ))}
      <path className="strokes" d={waterPath(step, channel)} />
      <line
        className="across"
        {...svgLine(
          [X(gauge), MIDDLE - half(gauge)],
          [X(gauge), MIDDLE + half(gauge)]
        )}
      />
      {postArrow && (
        <g className="post">
          <line {...postArrow.line} />
          <polygon points={postArrow.head} />
          <circle {...svgCircle(post, 5.5)} />
        </g>
      )}
      {boatArrow && (
        <g className="boat">
          <line {...boatArrow.line} />
          <polygon points={boatArrow.head} />
          <g transform={`translate(${svgNum(X(boat))} ${MIDDLE})`}>
            <path d="M-11 -6H2Q10 -5 13 0Q10 5 2 6H-11Z" />
            <circle cx="-3" cy="0" r="2.8" />
          </g>
        </g>
      )}
      {/* At the end of the river the name leaves room for the clock. */}
      <text
        className="name post-name"
        x={svgNum(Math.min(X(gauge), X(end) - 8))}
        y={svgNum(MIDDLE - half(gauge) - 6)}
        textAnchor="middle"
      >
        말뚝
      </text>
      <text
        className="name boat-name"
        x={svgNum(X(boat))}
        y={MIDDLE + 21}
        textAnchor="middle"
      >
        로봇
      </text>
      {[0, end].map((x) => (
        <text
          key={x}
          className="width"
          x={X(x) + (x === 0 ? 4 : -4)}
          y={svgNum(below(x))}
          textAnchor={x === 0 ? "start" : "end"}
        >
          너비 {channelWidth(x, channel)} m
        </text>
      ))}
      {[0, 1, 2, 3, 4].map((x) => (
        <text
          key={x}
          className="tick"
          x={X(x)}
          y={MIDDLE + SHORE + 14}
          textAnchor="middle"
        >
          {x === end ? `${x} m` : x}
        </text>
      ))}
      <text className="clock" x="330" y="16" textAnchor="end">
        {fmt(step / TICKS, 1)}초
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 0 auto;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .water {
          fill: color-mix(in srgb, var(--fr-normal) 13%, transparent);
        }
        .land {
          fill: var(--fr-body);
        }
        .bank {
          fill: none;
          stroke: var(--fr-weight);
          stroke-width: 2px;
        }
        .strokes {
          fill: none;
          stroke: var(--fr-normal);
          stroke-linecap: round;
          stroke-opacity: 0.55;
          stroke-width: 2px;
        }
        .across {
          stroke: var(--fr-circumscribed);
          stroke-dasharray: 3 4;
          stroke-width: 1.5px;
        }
        .post line,
        .boat line {
          stroke-width: 3px;
        }
        .post line {
          stroke: var(--fr-circumscribed);
        }
        .post polygon,
        .post circle {
          fill: var(--fr-circumscribed);
        }
        .post circle,
        .boat path {
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .boat line {
          stroke: var(--fr-accent);
        }
        .boat polygon,
        .boat path {
          fill: var(--fr-accent);
        }
        .boat circle {
          fill: var(--fr-gap);
        }
        .name {
          font-weight: 600;
        }
        .post-name {
          fill: var(--fr-circumscribed);
        }
        .boat-name {
          fill: var(--fr-accent);
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-linejoin: round;
          stroke-width: 4px;
        }
        .width,
        .tick {
          fill: var(--fr-muted);
          font-size: 12.5px;
        }
        .clock {
          font-weight: 600;
        }
      `}</style>
    </svg>
  )
}

const RIGHT = 314
const V = (speed: number) => 118 - 80 * speed

/** Both records in one graph. Over place, every reading lies on the same curve. */
function Records({
  channel,
  step,
  last,
  gauge,
  boat,
  axis,
}: {
  channel: Channel
  step: number
  last: number
  gauge: number
  boat: number
  axis: Axis
}) {
  const speed = (x: number) => channelSpeed(x, channel)
  const over = axis === "time"
  const right = over ? RIGHT : X(channel.length)
  const T = (tick: number) => LEFT + ((RIGHT - LEFT) * tick) / last
  const clock = Array.from({ length: last + 1 }, (_, i): Vec2 => [
    T(i),
    V(speed(buoyPlace(i / TICKS, channel))),
  ])
  const places = Array.from({ length: 41 }, (_, i): Vec2 => [
    X(i / 10),
    V(speed(i / 10)),
  ])
  const seconds = last / TICKS
  const ticks = over
    ? Array.from({ length: seconds / 2 + 1 }, (_, i) => ({
        x: T(2 * i * TICKS),
        label: 2 * i === seconds ? `${seconds}초` : `${2 * i}`,
      }))
    : [0, 1, 2, 3, 4].map((x) => ({
        x: X(x),
        label: x === channel.length ? `${x} m` : `${x}`,
      }))

  // Slope triangle at the boat: one metre along, and how much faster the water is there.
  const growth = channelGrowth(boat, channel)
  const along = boat <= channel.length - 1 ? 1 : -1
  const corner: Vec2 = [X(boat + along), V(speed(boat))]
  const tip: Vec2 = [corner[0], V(speed(boat) + along * growth)]
  const now: Vec2 = over ? clock[step]! : [X(boat), V(speed(boat))]
  /** The labels stand on the side of the triangle that the curve leaves free. */
  const beside = corner[1] + (along * growth >= 0 ? 15 : -6)
  return (
    <svg
      viewBox="0 0 332 146"
      role="img"
      aria-label={
        over
          ? `시간에 따른 속도. 말뚝의 유속계는 계속 ${fmt(speed(gauge))} m/s입니다. 로봇은 ${fmt(speed(0))} m/s로 출발해 ${seconds}초 뒤 ${fmt(speed(channel.length))} m/s가 됩니다.`
          : `장소에 따른 속도. 말뚝은 ${fmt(gauge, 1)} m의 ${fmt(speed(gauge))} m/s, 로봇은 ${fmt(boat)} m의 ${fmt(speed(boat))} m/s로 같은 곡선 위에 있습니다. 로봇이 있는 곳에서 속도는 1 m마다 ${text(growth, 3)} m/s 달라집니다.`
      }
    >
      <text className="title" x="0" y="12">
        {over ? "시간에 따른 속도 (m/s)" : "장소에 따른 속도 (m/s)"}
      </text>
      {[0, 0.5, 1].map((value) => (
        <g key={value}>
          <line
            className="grid"
            {...svgLine([LEFT, V(value)], [right, V(value)])}
          />
          <text x="27" y={svgNum(V(value) + 4)} textAnchor="end">
            {fmt(value, 1)}
          </text>
        </g>
      ))}
      {ticks.map(({ x, label }) => (
        <text key={label} x={svgNum(x)} y="138" textAnchor="middle">
          {label}
        </text>
      ))}
      {over ? (
        <>
          <polyline className="later" points={svgPoints(clock)} />
          <polyline
            className="boat"
            points={svgPoints(clock.slice(0, step + 1))}
          />
          <line
            className="post"
            {...svgLine([LEFT, V(speed(gauge))], [right, V(speed(gauge))])}
          />
        </>
      ) : (
        <>
          <polygon className="slope" points={svgPoints([now, corner, tip])} />
          <polyline className="water" points={svgPoints(places)} />
          <text
            className="step"
            x={svgNum((now[0] + corner[0]) / 2)}
            y={svgNum(beside)}
            textAnchor="middle"
          >
            1 m
          </text>
          <text
            className="step"
            x={svgNum(corner[0] + 5 * along)}
            y={svgNum(beside)}
            textAnchor={along > 0 ? "start" : "end"}
          >
            {text(growth, 3)}
          </text>
        </>
      )}
      <circle
        className="ring"
        {...svgCircle([over ? now[0] : X(gauge), V(speed(gauge))], 7.5)}
      />
      <circle className="dot" {...svgCircle(now, 4.5)} />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 0.35rem auto 0;
        }
        text {
          fill: var(--fr-muted);
          font-size: 12.5px;
          font-variant-numeric: tabular-nums;
        }
        .title {
          fill: currentColor;
          font-weight: 600;
        }
        .step {
          fill: var(--fr-accent);
          font-weight: 600;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-linejoin: round;
          stroke-width: 3px;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        polyline {
          fill: none;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .later {
          stroke: color-mix(in srgb, var(--fr-accent) 45%, transparent);
          stroke-width: 2px;
        }
        .boat {
          stroke: var(--fr-accent);
          stroke-width: 3px;
        }
        .post {
          stroke: var(--fr-circumscribed);
          stroke-dasharray: 7 4;
          stroke-width: 2.5px;
        }
        .water {
          stroke: var(--fr-normal);
          stroke-width: 2.5px;
        }
        .slope {
          fill: color-mix(in srgb, var(--fr-accent) 22%, transparent);
          stroke: var(--fr-accent);
          stroke-linejoin: round;
          stroke-width: 1.5px;
        }
        .ring {
          fill: none;
          stroke: var(--fr-circumscribed);
          stroke-width: 2.5px;
        }
        .dot {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
      `}</style>
    </svg>
  )
}

export function ChannelFlow() {
  const id = useId()
  const [end, setEnd] = useState<End>("1")
  const [gauge, setGauge] = useState(2)
  const [axis, setAxis] = useState<Axis>("time")
  const channel = { ...river, end: Number(end) }
  const last = Math.round(buoyArrival(channel.length, channel) * TICKS)
  const { step, reset, controls } = usePlayback(last, 1 / TICKS)
  const boat = Math.min(channel.length, buoyPlace(step / TICKS, channel))
  const speed = channelSpeed(boat, channel)
  return (
    <FrictionFigure label="좁아지는 강을 말뚝과 떠내려가는 로봇으로 재는 실습">
      <RangeField
        id={`${id}-gauge`}
        label="말뚝의 위치"
        value={gauge}
        min={0}
        max={river.length}
        step={0.5}
        display={`${fmt(gauge, 1)} m`}
        onChange={setGauge}
      />
      <Choices
        label="강 끝의 너비"
        value={end}
        options={ends.map((width) => ({
          value: `${width}` as End,
          label: `${width} m`,
        }))}
        onChange={(next) => {
          setEnd(next)
          reset()
        }}
      />
      <div className="layout">
        <div className="river">
          <River channel={channel} step={step} gauge={gauge} boat={boat} />
        </div>
        <div className="records">
          <Choices
            label="그래프의 가로축"
            value={axis}
            options={[
              { value: "time", label: "시간" },
              { value: "place", label: "장소" },
            ]}
            onChange={setAxis}
          />
          <Records
            channel={channel}
            step={step}
            last={last}
            gauge={gauge}
            boat={boat}
            axis={axis}
          />
          <Legend
            items={[
              {
                tone: "circumscribed",
                label: "말뚝의 유속계",
                shape: axis === "time" ? "dash" : "fill",
              },
              {
                tone: "accent",
                label: "떠내려가는 로봇",
                shape: axis === "time" ? "line" : "fill",
              },
            ]}
          />
        </div>
        <div className="clock">
          <Playback>{controls}</Playback>
        </div>
        <div className="values">
          <Values
            items={[
              ["말뚝의 유속계", `${fmt(channelSpeed(gauge, channel))} m/s`],
              ["로봇의 속도", `${fmt(speed)} m/s`],
              [
                "1초에 빨라지는 양",
                `${fmt(speed, 3)} × ${text(channelGrowth(boat, channel), 3)} ≈ ${text(channelGain(boat, channel), 3)} m/s`,
              ],
            ]}
          />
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
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            grid-template-areas: "river records" "clock values";
            align-items: center;
          }
          .river {
            grid-area: river;
          }
          .records {
            grid-area: records;
          }
          .clock {
            grid-area: clock;
          }
          .values {
            grid-area: values;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
