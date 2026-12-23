"use client"

/**
 * A robot that drives in a circle beside its goal. Points for coming closer add up with every
 * lap, unless going away takes the same points back.
 */

import { useId, useState } from "react"

import { aroundCircle } from "@workspace/kinematics/reward-design"

import {
  DEG,
  Legend,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Spot = readonly [number, number]

/** From the middle of the circle to the goal, in m. One metre closer earns one point. */
const DISTANCE = 4
const LAPS = 3
const SCALE = 40
const MIDDLE: Spot = [96, 92]
const GOAL: Spot = [MIDDLE[0] + SCALE * DISTANCE, MIDDLE[1]]

/** The robot starts on the far side and comes closer on the upper half. */
const spot = (radius: number, turn: number): Spot => [
  MIDDLE[0] - SCALE * radius * Math.cos(turn),
  MIDDLE[1] - SCALE * radius * Math.sin(turn),
]
const arc = (radius: number, from: number, to: number) =>
  Array.from({ length: 37 }, (_, i) =>
    spot(radius, from + ((to - from) * i) / 36)
  )

type Rule = "closer" | "both"

const pointsFor = (rule: Rule, radius: number, turn: number) => {
  const { closer, away } = aroundCircle(DISTANCE, radius, turn)
  return rule === "closer" ? closer : closer - away
}

/** Points over the way that the robot has driven. */
function Sum({
  rule,
  radius,
  turn,
}: {
  rule: Rule
  radius: number
  turn: number
}) {
  const longest = 2 * Math.PI * LAPS * radius
  const direct = DISTANCE + radius
  const top = 1.1 * Math.max(2 * LAPS * radius, direct)
  const x = (way: number) => 30 + (290 * way) / longest
  const y = (points: number) => 128 - (108 * points) / top
  const until = (end: number) =>
    Array.from({ length: 109 }, (_, i) => {
      const a = (end * i) / 108
      return [x(radius * a), y(pointsFor(rule, radius, a))] as const
    })
  const now = pointsFor(rule, radius, turn)
  return (
    <svg
      viewBox="0 0 330 150"
      role="img"
      aria-label={`달린 거리에 따른 점수. 원을 돌며 ${fmt(radius * turn, 1)} m를 달린 로봇의 점수는 ${fmt(now, 1)}점입니다. 곧장 간 로봇은 ${fmt(direct, 1)}점에서 멈춥니다.`}
    >
      <line className="axis" {...svgLine([30, 128], [322, 128])} />
      <line className="axis" {...svgLine([30, 14], [30, 128])} />
      <text x="24" y="132" textAnchor="end">
        0
      </text>
      <text x="24" y={svgNum(y(direct) + 4)} textAnchor="end">
        {fmt(direct, Number.isInteger(direct) ? 0 : 1)}
      </text>
      <text x="322" y="146" textAnchor="end">
        달린 거리 {fmt(longest, 1)} m
      </text>
      <text x="36" y="12">
        점수
      </text>
      <polyline
        className="direct"
        points={svgPoints([
          [x(0), y(0)],
          [x(direct), y(direct)],
          [x(longest), y(direct)],
        ])}
      />
      <polyline
        className="later"
        points={svgPoints(until(2 * Math.PI * LAPS))}
      />
      <polyline className="sum" points={svgPoints(until(turn))} />
      <circle {...svgCircle([x(radius * turn), y(now)], 4.5)} />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 0 auto;
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }
        .axis {
          stroke: var(--fr-faint);
        }
        polyline {
          fill: none;
          stroke-width: 2.5px;
          stroke-linejoin: round;
        }
        .direct {
          stroke: var(--fr-weight);
          stroke-dasharray: 6 4;
        }
        .later {
          stroke: color-mix(in srgb, var(--fr-accent) 28%, transparent);
        }
        .sum {
          stroke: var(--fr-accent);
        }
        circle {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}

export function CircleReward() {
  const id = useId()
  const [rule, setRule] = useState<Rule>("closer")
  const [radius, setRadius] = useState(1)
  const [degrees, setDegrees] = useState(0)
  const turn = degrees * DEG
  const { closer, away } = aroundCircle(DISTANCE, radius, turn)
  const points = pointsFor(rule, radius, turn)
  const direct = DISTANCE + radius
  const robot = spot(radius, turn)
  const part = degrees % 360
  const more = points > direct + 1e-9
  return (
    <RebuiltFigure
      label="원을 도는 로봇이 도움 점수를 얼마나 받는지 재는 실습"
      title="목적지 옆에서 원을 돌면 점수가 쌓일까요?"
      source={{
        name: "Ng 외, Policy invariance under reward transformations, 2쪽과 4쪽",
        href: "https://people.eecs.berkeley.edu/~russell/papers/icml99-shaping.pdf#page=4",
      }}
      note="원본에는 글과 식만 있습니다. 목적지까지의 거리와 원의 크기는 수업에서 정했습니다."
    >
      <RadioChoices
        name={`${id}-rule`}
        label="도움 점수"
        value={rule}
        options={[
          { value: "closer", label: "가까워질 때만 더하기" },
          { value: "both", label: "가까워지면 더하고 멀어지면 빼기" },
        ]}
        onChange={setRule}
      />
      <RangeField
        id={`${id}-turn`}
        label="원을 돈 각도"
        value={degrees}
        min={0}
        max={360 * LAPS}
        step={15}
        display={`${degrees}°`}
        onChange={setDegrees}
      />
      <RangeField
        id={`${id}-radius`}
        label="원의 반지름"
        value={radius}
        min={0.5}
        max={2}
        step={0.5}
        display={`${fmt(radius, 1)} m`}
        onChange={setRadius}
      />
      <Verdict tone={more ? "slip" : "neutral"}>
        <span role="status">
          {more
            ? "목적지에 간 로봇보다 원을 돈 로봇의 점수가 더 높습니다."
            : part === 0
              ? "로봇이 목적지에서 가장 먼 곳에 있습니다."
              : part === 180
                ? "로봇이 목적지에서 가장 가까운 곳에 있습니다."
                : part < 180
                  ? "로봇이 목적지에 가까워지고 있습니다."
                  : "로봇이 목적지에서 멀어지고 있습니다."}
        </span>
      </Verdict>
      <div className="layout">
        <div>
          <svg
            viewBox="0 0 300 184"
            role="img"
            aria-label={`위에서 본 바닥. 로봇이 반지름 ${fmt(radius, 1)} m인 원을 ${degrees}° 돌았습니다. 목적지는 원의 가운데에서 오른쪽으로 4 m 떨어져 있습니다.`}
          >
            <polyline
              className="closer"
              points={svgPoints(arc(radius, 0, Math.PI))}
            />
            <polyline
              className="away"
              points={svgPoints(arc(radius, Math.PI, 2 * Math.PI))}
            />
            <line className="gap" {...svgLine(robot, GOAL)} />
            <path
              className="flag"
              d={`M${GOAL[0]} ${GOAL[1] + 2}V${GOAL[1] - 26}L${GOAL[0] + 20} ${GOAL[1] - 19}L${GOAL[0]} ${GOAL[1] - 12}`}
            />
            <text x={GOAL[0]} y={GOAL[1] + 18} textAnchor="middle">
              목적지
            </text>
            <circle className="robot" {...svgCircle(robot, 8)} />
          </svg>
          <Legend
            items={[
              { tone: "stick", label: "가까워지는 길", shape: "line" },
              { tone: "slip", label: "멀어지는 길", shape: "line" },
            ]}
          />
        </div>
        <div>
          <Sum rule={rule} radius={radius} turn={turn} />
          <Legend
            items={[
              { tone: "accent", label: "원을 도는 로봇", shape: "line" },
              { tone: "weight", label: "곧장 간 로봇", shape: "dash" },
            ]}
          />
          <Values
            items={[
              ["가까워진 거리를 모두 더하면", `${fmt(closer, 1)} m`],
              ["멀어진 거리를 모두 더하면", `${fmt(away, 1)} m`],
              ["원을 도는 로봇의 점수", `${fmt(points, 1)}점`],
              ["곧장 가서 도착한 로봇의 점수", `${fmt(direct, 1)}점`],
            ]}
          />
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
        .layout > div > svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0 auto;
        }
        .layout :global(dl) {
          margin-top: 0.5rem;
        }
        polyline {
          fill: none;
          stroke-width: 4px;
        }
        .closer {
          stroke: var(--fr-stick);
        }
        .away {
          stroke: var(--fr-slip);
        }
        .gap {
          stroke: var(--fr-faint);
          stroke-width: 1.5px;
          stroke-dasharray: 4 4;
        }
        .flag {
          fill: var(--fr-tangent);
          stroke: currentColor;
          stroke-width: 2px;
          stroke-linejoin: round;
        }
        .robot {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        text {
          fill: currentColor;
          font-size: 12px;
        }
        @container (min-width: 620px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
