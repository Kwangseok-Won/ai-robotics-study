"use client"

/**
 * A chimney in a wind that has the same value everywhere and turns once a minute (flow.ts),
 * seen from above: the streamline of now, the path of one balloon and the line of all smoke.
 * A robot can start in the smoke and drive straight against the wind of now.
 */

import { useEffect, useState } from "react"

import {
  puffPlace,
  steadyWind,
  streakline,
  turningWind,
  upwindPass,
  windAt,
  type Vec2,
  type Wind,
} from "@workspace/kinematics/flow"

import {
  Choices,
  FrictionFigure,
  Legend,
  Playback,
  Values,
  arrow,
  fmt,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const winds = { turning: turningWind, steady: steadyWind }
type Name = keyof typeof winds
const ages = ["none", "5", "15", "30"] as const
type Age = (typeof ages)[number]

/** Steps of the clock per second, and how long each wind is shown. */
const TICKS = 2
const SECONDS: Record<Name, number> = { turning: 60, steady: 20 }

const SIZE = 332
const UNIT = 3.9
const at = ([x, y]: Vec2): Vec2 => [SIZE / 2 + UNIT * x, SIZE / 2 - UNIT * y]
/** From `from` by `length` units of the drawing in the direction (dx, dy). */
const go = (from: Vec2, [dx, dy]: Vec2, length: number): Vec2 => [
  from[0] + length * dx,
  from[1] + length * dy,
]

/** Small arrows of the wind on a grid of 13 m, as one path. */
function windMarks([dx, dy]: Vec2): string {
  const marks: string[] = []
  const pair = (p: Vec2) => `${svgNum(p[0])} ${svgNum(p[1])}`
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++) {
      const middle = at([13 * i - 32.5, 13 * j - 32.5])
      const tip = go(middle, [dx, dy], 9)
      const left = go(go(tip, [dx, dy], -5), [-dy, dx], 3)
      const right = go(go(tip, [dx, dy], -5), [dy, -dx], 3)
      marks.push(
        `M${pair(go(middle, [dx, dy], -9))}L${pair(tip)}`,
        `M${pair(left)}L${pair(tip)}L${pair(right)}`
      )
    }
  return marks.join("")
}

/** Half the width of the drawn smoke, which spreads with its age. */
const spread = (age: number) => 3 + 0.12 * age

/** Outline of the smoke, from the chimney along one side and back along the other. */
function plume(now: number, wind: Wind): Vec2[] {
  const sides: [Vec2[], Vec2[]] = [[], []]
  for (let i = 0; i <= 60; i++) {
    const age = (now * i) / 60
    const [wx, wy] = windAt(now - age, wind)
    const across: Vec2 = [wy / wind.speed, wx / wind.speed]
    const middle = at(puffPlace(now - age, now, wind))
    sides[0].push(go(middle, across, spread(age)))
    sides[1].push(go(middle, across, -spread(age)))
  }
  return [...sides[0], ...sides[1].reverse()]
}

/** The way of the air that left the chimney at `released`, up to `now`. */
const wayOf = (released: number, now: number, wind: Wind): Vec2[] =>
  Array.from({ length: 61 }, (_, i) =>
    at(puffPlace(released, released + ((now - released) * i) / 60, wind))
  )

function Air({
  wind,
  time,
  age,
}: {
  wind: Wind
  time: number
  /** Age of the smoke at the robot, or null without a robot. */
  age: number | null
}) {
  const [wx, wy] = windAt(time, wind)
  const down: Vec2 = [wx / wind.speed, -wy / wind.speed]
  const released = age === null ? 0 : time - age
  const place = puffPlace(released, time, wind)
  const here = at(place)
  const chimney = at([0, 0])
  const through = age === null ? chimney : here
  const { nearest, miss } = upwindPass(place, time, wind)
  const pass = at(nearest)
  const ahead = arrow(go(here, down, -10), go(here, down, -46), 9)
  const middle: Vec2 = [(pass[0] + chimney[0]) / 2, (pass[1] + chimney[1]) / 2]
  // Beside the dashed line, and behind the tip of the arrow where that line is short.
  const clear = miss < 8 ? 11 : 0
  const beside = go(
    middle,
    down,
    -(32 + clear) * Math.abs(down[0]) - (17 + clear) * Math.abs(down[1])
  )
  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role="img"
      aria-label={
        age === null
          ? `위에서 본 굴뚝과 바람. ${fmt(time, 1)}초에 풍선은 굴뚝에서 ${fmt(Math.hypot(...place), 1)} m 떨어져 있습니다. 풍선이 지나온 길, 굴뚝에서 나온 연기, 지금 바람의 방향으로 이은 줄이 있습니다.`
          : `위에서 본 굴뚝과 바람. ${fmt(time, 1)}초에 로봇은 나온 지 ${fmt(age, 1)}초 된 연기 속에 있습니다. 지금 바람을 거슬러 곧장 가면 굴뚝에서 ${fmt(miss, 1)} m 떨어진 곳을 지나갑니다.`
      }
    >
      <rect className="air" width={SIZE} height={SIZE} rx="8" />
      <path className="marks" d={windMarks(down)} />
      <line
        className="stream"
        {...svgLine(go(through, down, -480), go(through, down, 480))}
      />
      <g className="plume">
        <polygon points={svgPoints(plume(time, wind))} />
        <circle {...svgCircle(at(puffPlace(0, time, wind)), spread(time))} />
      </g>
      <polyline
        className="smoke"
        points={svgPoints(streakline(time, wind).map(at))}
      />
      <polyline
        className="way"
        points={svgPoints(wayOf(released, time, wind))}
      />
      <rect
        className="chimney"
        x={chimney[0] - 6}
        y={chimney[1] - 6}
        width="12"
        height="12"
        rx="2"
      />
      <rect
        className="tag"
        x={chimney[0] + 4}
        y={chimney[1] + 13}
        width="34"
        height="19"
        rx="4"
      />
      <text x={chimney[0] + 21} y={chimney[1] + 27} textAnchor="middle">
        굴뚝
      </text>
      {age === null ? (
        <circle className="balloon" {...svgCircle(here, 7.5)} />
      ) : (
        <>
          <line className="miss" {...svgLine(pass, chimney)} />
          {ahead && (
            <g className="ahead">
              <line {...ahead.line} />
              <polygon points={ahead.head} />
            </g>
          )}
          <circle className="robot" {...svgCircle(here, 9)} />
          <circle className="nose" {...svgCircle(go(here, down, -4.5), 2.4)} />
          {miss > 0.05 && (
            <>
              <rect
                className="tag"
                x={svgNum(beside[0] - 26)}
                y={svgNum(beside[1] - 10)}
                width="52"
                height="20"
                rx="4"
              />
              <text
                className="distance"
                x={svgNum(beside[0])}
                y={svgNum(beside[1] + 4.5)}
                textAnchor="middle"
              >
                {fmt(miss, 1)} m
              </text>
            </>
          )}
        </>
      )}
      <rect className="tag" x="268" y="8" width="56" height="20" rx="4" />
      <text className="clock" x="296" y="22.5" textAnchor="middle">
        {fmt(time, 1)}초
      </text>
      <line className="scale" x1="14" y1="324" x2={14 + 10 * UNIT} y2="324" />
      <text className="length" x={14 + 5 * UNIT} y="318" textAnchor="middle">
        10 m
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0.25rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
          font-weight: 600;
        }
        .air {
          fill: color-mix(in srgb, var(--fr-cone) 7%, transparent);
        }
        .marks {
          fill: none;
          stroke: var(--fr-cone);
          stroke-linecap: round;
          stroke-linejoin: round;
          stroke-opacity: 0.45;
          stroke-width: 1.5px;
        }
        .stream {
          stroke: var(--fr-cone);
          stroke-dasharray: 7 5;
          stroke-width: 2.5px;
        }
        .plume {
          fill: var(--fr-circumscribed);
          opacity: 0.25;
        }
        .smoke,
        .way {
          fill: none;
          stroke-linecap: round;
          stroke-linejoin: round;
          stroke-width: 2.5px;
        }
        .smoke {
          stroke: var(--fr-circumscribed);
        }
        .way {
          stroke: var(--fr-accent);
        }
        .chimney {
          fill: var(--fr-weight);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .tag {
          fill: var(--fr-gap);
          fill-opacity: 0.88;
        }
        .balloon,
        .robot {
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .balloon {
          fill: var(--fr-accent);
        }
        .robot,
        .ahead polygon {
          fill: var(--fr-force);
        }
        .nose {
          fill: var(--fr-gap);
        }
        .ahead line {
          stroke: var(--fr-force);
          stroke-width: 3px;
        }
        .miss {
          stroke: var(--fr-force);
          stroke-dasharray: 3 3;
          stroke-width: 2px;
        }
        .distance {
          fill: var(--fr-force);
        }
        .scale {
          stroke: var(--fr-weight);
          stroke-width: 2px;
        }
        .length {
          fill: var(--fr-muted);
          font-size: 12.5px;
          font-weight: 400;
        }
      `}</style>
    </svg>
  )
}

export function FlowLines() {
  const [name, setName] = useState<Name>("turning")
  const [smelled, setSmelled] = useState<Age>("none")
  const wind = winds[name]
  const last = SECONDS[name] * TICKS
  const { step, setStep, controls } = usePlayback(last, 0.05)
  // The lines have their full shape at half a turn.
  useEffect(() => setStep(30 * TICKS), [setStep])
  const time = step / TICKS
  const age = smelled === "none" ? null : Math.min(time, Number(smelled))
  const place = puffPlace(age === null ? 0 : time - age, time, wind)
  const away = `${fmt(Math.hypot(...place), 1)} m`
  const quarters = [1, 2, 3, 4].map((i) => String((SECONDS[name] * i) / 4))
  return (
    <FrictionFigure label="도는 바람 속에서 굴뚝의 연기와 풍선을 견주는 실습">
      <Choices
        label="바람"
        value={name}
        options={[
          { value: "turning", label: "도는 바람" },
          { value: "steady", label: "일정한 바람" },
        ]}
        onChange={(next) => {
          setName(next)
          setStep((SECONDS[next] * TICKS) / (next === "turning" ? 2 : 1))
        }}
      />
      <Choices
        label="로봇이 만난 연기"
        value={smelled}
        options={ages.map((value) => ({
          value,
          label: value === "none" ? "없음" : `${value}초`,
        }))}
        onChange={setSmelled}
      />
      <div className="layout">
        <Air wind={wind} time={time} age={age} />
        <div>
          <Choices
            label="시각"
            value={quarters.find((value) => Number(value) === time) ?? null}
            options={quarters.map((value) => ({ value, label: `${value}초` }))}
            onChange={(value) => setStep(Number(value) * TICKS)}
          />
          <Playback>{controls}</Playback>
          <Legend
            items={[
              {
                tone: "accent",
                label:
                  age === null
                    ? "풍선이 지나온 길 (유적선)"
                    : "로봇이 만난 연기가 온 길 (유적선)",
                shape: "line",
              },
              {
                tone: "circumscribed",
                label: "굴뚝에서 나온 연기 (유맥선)",
                shape: "line",
              },
              {
                tone: "cone",
                label: "지금 바람을 따라 이은 줄 (유선)",
                shape: "dash",
              },
            ]}
          />
          <Values
            items={
              age === null
                ? [["풍선과 굴뚝 사이", away]]
                : [
                    ["로봇과 굴뚝 사이", away],
                    [
                      "굴뚝을 비껴가는 거리",
                      `${fmt(upwindPass(place, time, wind).miss, 1)} m`,
                    ],
                  ]
            }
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
            align-items: center;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
