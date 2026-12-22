"use client"

/**
 * Seven points on a string between two nails. The reader pushes one of them and sees that
 * all of them move (shareWithNeighbors in chomp.ts), or pushes the same point alone.
 */

import { useId, useState } from "react"

import { shareWithNeighbors } from "@workspace/kinematics/chomp"

import {
  FrictionFigure,
  RadioChoices,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const POINTS = [1, 2, 3, 4, 5, 6, 7]
/** Pixels between two points, and the height of the straight string. */
const GAP = 39
const x = (i: number) => 6 + GAP * i
const REST = 136

export function PathSpread() {
  const id = useId()
  const [pushed, setPushed] = useState<readonly number[]>([4])
  const [way, setWay] = useState<"together" | "alone">("together")

  const push = POINTS.map((i) => Number(pushed.includes(i)))
  // Seven points move by whole eighths: 0.625 has to round to 0.63 on the screen.
  const moves =
    way === "together"
      ? shareWithNeighbors(push).map((move) => Math.round(8 * move) / 8)
      : push
  const unit = 100 / Math.max(2, ...moves)
  const y = (i: number) => REST - unit * (moves[i - 1] ?? 0)
  const moved = moves.filter((move) => move > 0).length
  const verdict =
    pushed.length === 0
      ? "아래의 버튼으로 점을 하나 밀어 보세요."
      : `점 ${pushed.length}개를 밀었더니 ${moved}개가 움직였습니다.`
  return (
    <FrictionFigure label="이웃과 함께 움직이기">
      <Verdict tone="neutral">{verdict}</Verdict>
      <div className="string">
        <svg
          viewBox="0 0 324 176"
          role="img"
          aria-label={`양 끝을 못으로 박은 줄 위의 점 일곱 개. ${verdict} 움직인 거리는 차례로 ${moves.map((move) => fmt(move)).join(", ")}입니다.`}
        >
          <line className="rest" {...svgLine([x(0), REST], [x(8), REST])} />
          <polyline
            className="now"
            points={svgPoints(
              [0, ...POINTS, 8].map((i) => [x(i), y(i)] as const)
            )}
          />
          {POINTS.map((i) => {
            const shove = push[i - 1]
              ? arrow([x(i), 172], [x(i), REST + 7], 10)
              : null
            // The number moves aside from a string that climbs to a neighbour.
            const climb = 0.3 * (y(i + 1) - y(i - 1))
            const aside = Math.max(-10, Math.min(10, climb))
            return (
              <g key={i}>
                <circle
                  className={push[i - 1] ? "point pushed" : "point"}
                  {...svgCircle([x(i), y(i)], 6)}
                />
                <text
                  x={svgNum(x(i) + aside)}
                  y={svgNum(y(i) - 12)}
                  textAnchor="middle"
                >
                  {fmt(moves[i - 1]!)}
                </text>
                {shove && (
                  <g className="push">
                    <line {...shove.line} />
                    <polygon points={shove.head} />
                  </g>
                )}
              </g>
            )
          })}
          {[0, 8].map((i) => (
            <circle key={i} className="nail" {...svgCircle([x(i), REST], 5)} />
          ))}
        </svg>
        <div className="keys" role="group" aria-label="밀 점">
          {POINTS.map((i) => (
            <button
              key={i}
              type="button"
              aria-pressed={pushed.includes(i)}
              onClick={() =>
                setPushed(
                  pushed.includes(i)
                    ? pushed.filter((other) => other !== i)
                    : [...pushed, i]
                )
              }
            >
              {i}
            </button>
          ))}
        </div>
      </div>
      <RadioChoices
        name={`${id}-way`}
        label="움직이는 법"
        value={way}
        options={[
          { value: "together", label: "이웃과 함께" },
          { value: "alone", label: "민 점만" },
        ]}
        onChange={setWay}
      />
      <style jsx>{`
        .string {
          max-width: 30rem;
          margin: 0 auto 0.75rem;
        }
        svg {
          display: block;
          width: 100%;
        }
        text {
          fill: currentColor;
          font-size: 12.5px;
          font-variant-numeric: tabular-nums;
        }
        .rest {
          stroke: var(--fr-muted);
          stroke-dasharray: 5 4;
        }
        .now {
          fill: none;
          stroke: var(--fr-accent);
          stroke-linejoin: round;
          stroke-width: 2.5px;
        }
        .point {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .pushed {
          fill: var(--fr-force);
        }
        .push line {
          stroke: var(--fr-force);
          stroke-width: 4px;
        }
        .push polygon {
          fill: var(--fr-force);
        }
        .nail {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 2px;
        }
        /* One key below each point: 7 of the 8 gaps, half a gap in from the first nail. */
        .keys {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
          margin: 0 7.87%;
        }
        button {
          min-height: 3rem;
          padding: 0;
          border: 1px solid var(--fr-border);
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        button + button {
          border-left: 0;
        }
        button:first-child {
          border-radius: 0.375rem 0 0 0.375rem;
        }
        button:last-child {
          border-radius: 0 0.375rem 0.375rem 0;
        }
        button[aria-pressed="true"] {
          background: color-mix(in srgb, var(--fr-force) 22%, transparent);
          font-weight: 700;
        }
      `}</style>
    </FrictionFigure>
  )
}
