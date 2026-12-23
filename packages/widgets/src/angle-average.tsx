"use client"

/**
 * Four readings of one direction, spread around the true direction. The reader moves the
 * true direction across the border between 180 and -180 degrees and widens the spread, and
 * compares the mean of the four numbers with the mean of the four arrows.
 */

import { useId, useState } from "react"
import {
  DEG,
  arrowMean,
  numberMean,
  shortestTurn,
  spreadReadings,
} from "@workspace/kinematics/sensor-angles"
import {
  Choices,
  FrictionFigure,
  Legend,
  RangeField,
  Values,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum } from "./svg-number"

type Point = [number, number]

const DIRECTIONS = ["176", "178", "180"] as const
const SPREADS = ["3", "45", "90", "135"] as const
const C: Point = [170, 148]
const R = 108

const minus = (text: string) => text.replace("-", "−")
const degrees = (value: number, digits = 2) => `${minus(fmt(value, digits))}°`
/** The point of the picture at a direction in degrees and a length in radii. */
const at = (direction: number, length = 1): Point => [
  C[0] + R * length * Math.cos(direction * DEG),
  C[1] - R * length * Math.sin(direction * DEG),
]

function Dial({
  readings,
  plain,
  arrows,
  label,
}: {
  readings: number[]
  plain: number
  arrows: ReturnType<typeof arrowMean>
  label: string
}) {
  const number = arrow(C, at(plain), 11)
  const mean =
    arrows.direction === null
      ? null
      : arrow(C, at(arrows.direction, arrows.length), 12)
  return (
    <svg viewBox="0 0 340 296" role="img" aria-label={label}>
      <circle className="rim" {...svgCircle(C, R)} />
      <line className="axis" {...svgLine([C[0] - R, C[1]], [C[0] + R, C[1]])} />
      <line className="axis" {...svgLine([C[0], C[1] - R], [C[0], C[1] + R])} />
      <text x={C[0] + R + 8} y={C[1] + 4.5}>
        0°
      </text>
      <text x={C[0]} y={C[1] - R - 9} textAnchor="middle">
        90°
      </text>
      <text x={C[0] - R - 8} y={C[1] - 3} textAnchor="end">
        180°
      </text>
      <text x={C[0] - R - 8} y={C[1] + 14} textAnchor="end">
        −180°
      </text>
      <text x={C[0]} y={C[1] + R + 19} textAnchor="middle">
        −90°
      </text>
      {readings.map((reading, i) => {
        const shape = arrow(C, at(reading), 8)
        return (
          shape && (
            <g key={i} className="reading">
              <line {...shape.line} />
              <polygon points={shape.head} />
            </g>
          )
        )
      })}
      {mean ? (
        <g className="mean">
          <line {...mean.line} />
          <polygon points={mean.head} />
        </g>
      ) : (
        <circle className="none" {...svgCircle(C, 8)} />
      )}
      {number && (
        <g className="number">
          <line {...number.line} />
          <polygon points={number.head} />
        </g>
      )}
      <circle className="hub" cx={C[0]} cy={C[1]} r={svgNum(3)} />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: var(--fr-muted);
          font-size: 13px;
        }
        .rim {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
        }
        .axis {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .reading line {
          stroke: var(--fr-weight);
          stroke-width: 1.5px;
        }
        .reading polygon {
          fill: var(--fr-weight);
        }
        .mean line {
          stroke: var(--fr-accent);
          stroke-width: 5px;
        }
        .mean polygon {
          fill: var(--fr-accent);
        }
        .number line {
          stroke: var(--fr-tangent);
          stroke-width: 2.5px;
          stroke-dasharray: 6 4;
        }
        .number polygon {
          fill: var(--fr-tangent);
        }
        .none {
          fill: var(--fr-gap);
          stroke: var(--fr-accent);
          stroke-width: 3px;
        }
        .hub {
          fill: currentColor;
        }
      `}</style>
    </svg>
  )
}

export function AngleAverage() {
  const id = useId()
  const [direction, setDirection] = useState(180)
  const [spread, setSpread] = useState(3)
  const readings = spreadReadings(direction, spread)
  const plain = numberMean(readings)
  const arrows = arrowMean(readings)
  const list = readings.map((reading) => degrees(reading, 0)).join(", ")
  const apart =
    arrows.direction === null
      ? null
      : Math.abs(shortestTurn(arrows.direction, plain))
  const verdict =
    arrows.direction === null || apart === null
      ? "네 화살표가 서로 지워져서 화살표 평균의 길이가 0입니다. 평균 방향이 없습니다."
      : apart < 0.005
        ? `숫자 평균과 화살표 평균이 모두 ${degrees(arrows.direction)}입니다.`
        : `숫자 평균은 ${degrees(plain)}, 화살표 평균은 ${degrees(arrows.direction)}입니다. 두 방향이 ${degrees(apart)} 벌어졌습니다.`
  return (
    <FrictionFigure label="방향 네 개의 평균 구하기">
      <RangeField
        id={`${id}-direction`}
        label="실제 방향"
        value={direction}
        min={90}
        max={270}
        step={1}
        display={`${fmt(direction, 0)}°`}
        onChange={setDirection}
      />
      <Choices
        label="방향 고르기"
        value={DIRECTIONS.find((value) => Number(value) === direction) ?? null}
        options={DIRECTIONS.map((value) => ({ value, label: `${value}°` }))}
        onChange={(value) => setDirection(Number(value))}
      />
      <RangeField
        id={`${id}-spread`}
        label="퍼진 정도"
        value={spread}
        min={3}
        max={135}
        step={3}
        display={`${fmt(spread, 0)}°`}
        onChange={setSpread}
      />
      <Choices
        label="퍼진 정도 고르기"
        value={SPREADS.find((value) => Number(value) === spread) ?? null}
        options={SPREADS.map((value) => ({ value, label: `${value}°` }))}
        onChange={(value) => setSpread(Number(value))}
      />
      <div className="layout">
        <div>
          <Dial
            readings={readings}
            plain={plain}
            arrows={arrows}
            label={`센서가 알려 준 방향 ${list}를 길이 1인 화살표로 그린 그림. ${verdict}`}
          />
          <Legend
            items={[
              { tone: "weight", label: "센서가 알려 준 방향", shape: "line" },
              { tone: "tangent", label: "숫자 평균", shape: "dash" },
              { tone: "accent", label: "화살표 평균", shape: "line" },
            ]}
          />
        </div>
        <div>
          <p className="readings">
            센서가 알려 준 방향 <b>{list}</b>
          </p>
          <Verdict
            tone={apart === null ? "slip" : apart < 0.005 ? "stick" : "neutral"}
          >
            {verdict}
          </Verdict>
          <Values
            items={[
              ["숫자 평균", degrees(plain)],
              [
                "화살표 평균",
                arrows.direction === null
                  ? "방향 없음"
                  : degrees(arrows.direction),
              ],
              ["화살표 평균의 길이", fmt(arrows.length, 4)],
            ]}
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
        .readings {
          margin: 0 0 0.5rem;
          font-variant-numeric: tabular-nums;
        }
        .readings b {
          display: inline-block;
          white-space: nowrap;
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
