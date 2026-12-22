"use client"

/**
 * A robot in front of a pole, and below it on the same axis the cost of its distance and
 * the strength of the push that follows from the slope of that cost (chomp.ts). A second
 * way to count, "touches or not", has no slope and so gives no direction.
 */

import { useId, useState } from "react"

import { costSlope, obstacleCost, touchCost } from "@workspace/kinematics/chomp"

import {
  FrictionFigure,
  RadioChoices,
  RangeField,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

/** Pixels per metre, the pixel of the pole's surface, and the height of the robot. */
const SCALE = 180
const x = (D: number) => 116 + SCALE * D
const MIDDLE = 58
const RADIUS = 36
/** Lower edge of the view from above. */
const FLOOR = 124
/** Radius of the pole on the screen. */
const POLE = 162
/** Height of the line that measures the distance. */
const RULER = 114

/** Baseline and height of one unit in the two graphs. */
const COST = { base: 252, unit: 90 }
const PUSH = { base: 338, unit: 44 }

const signed = (metres: number) => fmt(metres).replace("-", "−")

export function ObstacleCost() {
  const id = useId()
  const [D, setD] = useState(0.25)
  const [epsilon, setEpsilon] = useState(0.5)
  const [way, setWay] = useState<"distance" | "touch">("distance")

  const byDistance = way === "distance"
  const costOf = (d: number) =>
    byDistance ? obstacleCost(d, epsilon) : touchCost(d)
  const slopeOf = (d: number) => (byDistance ? costSlope(d, epsilon) : 0)
  const cost = costOf(D)
  const push = -slopeOf(D)
  const bend = Array.from({ length: 21 }, (_, i) => (i / 20) * epsilon)
  type Spot = readonly [x: number, y: number]
  const curve: Spot[] = byDistance
    ? [-0.5, ...bend, 1.1].map((d) => [x(d), COST.base - COST.unit * costOf(d)])
    : [
        [x(-0.5), COST.base - COST.unit],
        [x(0), COST.base - COST.unit],
        [x(0), COST.base],
        [x(1.1), COST.base],
      ]
  const pushes = (byDistance ? [-0.5, 0, epsilon, 1.1] : [-0.5, 1.1]).map(
    (d): Spot => [x(d), PUSH.base + PUSH.unit * slopeOf(d)]
  )
  const center = x(D) + RADIUS
  const ring = POLE + SCALE * epsilon
  const shove = arrow([center, MIDDLE], [center + 62 * push, MIDDLE], 13)
  const dot = COST.base - COST.unit * cost
  // The tangent at the dot starts inside the graph.
  const back = Math.min(0.16, D + 0.5)
  const verdict = byDistance
    ? D < 0
      ? "기둥 속에서는 어디서나 세기 1로 밀어냅니다."
      : D === 0
        ? "기둥에 막 닿았습니다. 세기 1로 밀어냅니다."
        : D < epsilon
          ? "닿지 않았지만 벌써 밀어냅니다."
          : "ε만큼 떨어지면 밀지 않습니다."
    : D < 0
      ? "부딪힌 것만 압니다. 어느 쪽으로 밀지 모릅니다."
      : "부딪히지 않습니다. 비용은 0입니다."

  return (
    <FrictionFigure label="거리로 비용과 미는 세기 정하기">
      <Verdict tone={D < 0 ? "slip" : "neutral"}>{verdict}</Verdict>
      <div className="layout">
        <svg
          className="plot"
          viewBox="0 0 324 356"
          role="img"
          aria-label={`기둥 옆에 선 로봇과 두 그래프. 거리 ${signed(D)} m에서 비용은 ${fmt(cost)}, 미는 세기는 ${fmt(push)}입니다.`}
        >
          <svg width="324" height={FLOOR}>
            <circle className="pole" {...svgCircle([x(-0.9), MIDDLE], POLE)} />
            {byDistance && (
              <svg y="22" width="324" height={FLOOR - 22}>
                <circle
                  className="ring"
                  {...svgCircle([x(-0.9), MIDDLE - 22], ring)}
                />
              </svg>
            )}
            <circle
              className={D < 0 ? "robot bad" : "robot"}
              {...svgCircle([center, MIDDLE], RADIUS)}
            />
          </svg>
          <text x="6" y="16">
            기둥
          </text>
          <text className="halo" x={svgNum(center)} y="16" textAnchor="middle">
            로봇
          </text>
          {shove ? (
            <g className="push">
              <line {...shove.line} />
              <polygon points={shove.head} />
            </g>
          ) : (
            !byDistance &&
            D < 0 && (
              <text
                className="unknown"
                x={svgNum(center)}
                y={svgNum(MIDDLE + 9)}
                textAnchor="middle"
              >
                ?
              </text>
            )
          )}

          <text className="title" x="314" y="177" textAnchor="end">
            비용 {fmt(cost)}
          </text>
          <text className="title" x="314" y="310" textAnchor="end">
            미는 세기 {fmt(push)}
          </text>
          {[
            [COST.base, "0"],
            [COST.base - COST.unit / 2, "0.5"],
            [COST.base - COST.unit, "1"],
            [PUSH.base, "0"],
            [PUSH.base - PUSH.unit, "1"],
          ].map(([y, value]) => (
            <g key={y}>
              <line
                className="grid"
                {...svgLine([x(-0.5), Number(y)], [x(1.1), Number(y)])}
              />
              <text
                className="tick"
                x="18"
                y={svgNum(Number(y) + 4)}
                textAnchor="end"
              >
                {value}
              </text>
            </g>
          ))}
          {[-0.5, 0, 0.5, 1].map((d) => (
            <text
              key={d}
              className="tick"
              x={svgNum(x(d))}
              y="353"
              textAnchor="middle"
            >
              {d === 1 ? "1 m" : signed(d).replace(/\.?0+$/, "") || "0"}
            </text>
          ))}
          <line className="surface" {...svgLine([x(0), FLOOR], [x(0), 338])} />
          <line className="now" {...svgLine([x(D), MIDDLE], [x(D), 338])} />
          <path
            className="gap"
            d={`M${svgNum(x(0))} ${RULER - 5}v10m0-5H${svgNum(x(D))}m0-5v10`}
          />
          <text
            className="halo"
            x={svgNum((x(0) + x(D)) / 2)}
            y="109"
            textAnchor="middle"
          >
            D
          </text>
          {byDistance && (
            <text
              className="halo"
              x={svgNum(x(-0.9) + Math.sqrt(ring ** 2 - (FLOOR - MIDDLE) ** 2))}
              y={FLOOR + 14}
              textAnchor="middle"
            >
              ε
            </text>
          )}
          <polyline className="cost" points={svgPoints(curve)} />
          <polyline className="strength" points={svgPoints(pushes)} />
          {byDistance && (
            <line
              className="slope"
              {...svgLine(
                [x(D - back), dot - back * COST.unit * push],
                [x(D + 0.16), dot + 0.16 * COST.unit * push]
              )}
            />
          )}
          <circle className="dot" {...svgCircle([x(D), dot], 5)} />
          <circle
            className="dot"
            {...svgCircle([x(D), PUSH.base - PUSH.unit * push], 5)}
          />
        </svg>
        <div>
          <RangeField
            id={`${id}-distance`}
            label="거리 D"
            value={D}
            min={-0.5}
            max={0.6}
            step={0.05}
            display={`${signed(D)} m`}
            onChange={setD}
          />
          <RangeField
            id={`${id}-epsilon`}
            label="시작 거리 ε"
            value={epsilon}
            min={0.1}
            max={0.5}
            step={0.1}
            display={`${fmt(epsilon)} m`}
            disabled={!byDistance}
            onChange={setEpsilon}
          />
          <RadioChoices
            name={`${id}-way`}
            label="비용을 매기는 법"
            value={way}
            options={[
              { value: "distance", label: "거리로" },
              { value: "touch", label: "닿는지만" },
            ]}
            onChange={setWay}
          />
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
        .plot {
          display: block;
          width: 100%;
          max-width: 28rem;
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
        /* Lines end before they reach the letters. */
        .halo {
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-linejoin: round;
          stroke-width: 4px;
        }
        .tick {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .unknown {
          font-size: 26px;
          font-weight: 700;
        }
        .pole {
          fill: color-mix(in srgb, var(--fr-tangent) 45%, transparent);
          stroke: var(--fr-tangent);
          stroke-width: 1.5px;
        }
        .ring {
          fill: none;
          stroke: var(--fr-tangent);
          stroke-dasharray: 3 4;
        }
        .robot {
          fill: color-mix(in srgb, var(--fr-accent) 22%, transparent);
          stroke: var(--fr-accent);
          stroke-width: 1.5px;
        }
        .robot.bad {
          fill: color-mix(in srgb, var(--fr-slip) 30%, transparent);
          stroke: var(--fr-slip);
        }
        .push line {
          stroke: var(--fr-force);
          stroke-width: 4px;
        }
        .push polygon {
          fill: var(--fr-force);
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .surface {
          stroke: var(--fr-tangent);
        }
        .now {
          stroke: var(--fr-muted);
          stroke-dasharray: 3 3;
        }
        .gap {
          fill: none;
          stroke: currentColor;
          stroke-width: 2px;
        }
        polyline {
          fill: none;
          stroke-linejoin: round;
          stroke-width: 2.5px;
        }
        .cost {
          stroke: var(--fr-tangent);
        }
        .strength,
        .slope {
          stroke: var(--fr-force);
        }
        .slope {
          stroke-width: 2.5px;
        }
        .dot {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
