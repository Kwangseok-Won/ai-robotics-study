"use client"

/**
 * A point on the unit circle is turned by a and then by b. The reader sees the two pieces
 * that lead to the point of a + b in the frame that has turned by a, and their shadows on the
 * two fixed axes: the four products of the angle-sum formulas.
 */

import { useId, useState } from "react"
import { angleSum, type Vec2 } from "@workspace/kinematics/small-rotations"
import {
  Choices,
  DEG,
  FrictionFigure,
  Legend,
  RangeField,
  Values,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const PRESETS = [
  { value: "30,45", label: "30°와 45°" },
  { value: "30,-30", label: "30°와 −30°" },
  { value: "30,30", label: "30°와 30°" },
  { value: "40,5", label: "40°와 5°" },
] as const

const MID: [number, number] = [170, 165]
const UNIT = 135
const at = ([x, y]: Vec2): [number, number] => [
  MID[0] + UNIT * x,
  MID[1] - UNIT * y,
]
const minus = (text: string) => text.replace("-", "−")
const num = (value: number) => minus(fmt(value, 4))
/** A number that is subtracted or added: negative ones in brackets. */
const term = (value: number) =>
  fmt(value, 4).startsWith("-") ? `(${num(value)})` : num(value)
const degrees = (value: number) => `${minus(String(value))}°`

function arc(from: number, to: number, radius: number) {
  const count = Math.max(2, Math.ceil(Math.abs(to - from) / (4 * DEG)))
  return svgPoints(
    Array.from({ length: count + 1 }, (_, i) => {
      const angle = from + ((to - from) * i) / count
      return at([
        (radius / UNIT) * Math.cos(angle),
        (radius / UNIT) * Math.sin(angle),
      ])
    })
  )
}

function Drawing({ a, b, label }: { a: number; b: number; label: string }) {
  const sum = angleSum(a, b)
  const origin = at([0, 0])
  const foot = at(sum.foot)
  const point = at(sum.point)
  const turned = arrow(origin, point, 11)
  const letter = (angle: number, radius: number) =>
    at([(radius / UNIT) * Math.cos(angle), (radius / UNIT) * Math.sin(angle)])
  const [ax, ay] = letter(a / 2, 52)
  // In a narrow wedge the letter b would sit on the two lines: it moves outside the circle.
  const [bx, by] = letter(a + b / 2, Math.abs(b) < 14 * DEG ? UNIT + 18 : 78)
  return (
    <svg viewBox="0 0 340 330" role="img" aria-label={label}>
      <line className="axis" {...svgLine([8, MID[1]], [332, MID[1]])} />
      <line className="axis" {...svgLine([MID[0], 8], [MID[0], 322])} />
      <circle className="unit" {...svgCircle(origin, UNIT)} />
      <line className="frame" {...svgLine(origin, at(sum.first))} />
      <polyline className="angle" points={arc(0, a, 38)} />
      <polyline className="angle" points={arc(a, a + b, 64)} />
      <line className="drop" {...svgLine(foot, [foot[0], MID[1]])} />
      <line className="drop" {...svgLine(point, [point[0], MID[1]])} />
      <line className="drop" {...svgLine(foot, [MID[0], foot[1]])} />
      <line className="drop" {...svgLine(point, [MID[0], point[1]])} />
      <line className="along shadow" {...svgLine(origin, [foot[0], MID[1]])} />
      <line
        className="across shadow"
        {...svgLine([foot[0], MID[1]], [point[0], MID[1]])}
      />
      <line className="along shadow" {...svgLine(origin, [MID[0], foot[1]])} />
      <line
        className="across shadow"
        {...svgLine([MID[0], foot[1]], [MID[0], point[1]])}
      />
      <line className="along" {...svgLine(origin, foot)} />
      <line className="across" {...svgLine(foot, point)} />
      {turned && (
        <g className="turned">
          <line {...turned.line} />
          <polygon points={turned.head} />
        </g>
      )}
      <circle className="dot" {...svgCircle(foot, 4)} />
      <circle className="dot" {...svgCircle(point, 5)} />
      <text x={svgNum(ax)} y={svgNum(ay + 4)} textAnchor="middle">
        a
      </text>
      <text x={svgNum(bx)} y={svgNum(by + 4)} textAnchor="middle">
        b
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 14px;
          font-style: italic;
        }
        polyline {
          fill: none;
        }
        .axis {
          stroke: var(--fr-faint);
        }
        .unit {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
          stroke-dasharray: 5 5;
        }
        .frame {
          stroke: var(--fr-weight);
          stroke-width: 1.5px;
        }
        .angle {
          stroke: var(--fr-weight);
          stroke-width: 1.5px;
        }
        .drop {
          stroke: var(--fr-muted);
          stroke-dasharray: 3 4;
        }
        .along {
          stroke: var(--fr-cone);
          stroke-width: 3px;
          stroke-linecap: round;
        }
        .across {
          stroke: var(--fr-tangent);
          stroke-width: 3px;
          stroke-linecap: round;
        }
        .shadow {
          stroke-width: 6px;
          stroke-linecap: butt;
        }
        .turned line {
          stroke: var(--fr-accent);
          stroke-width: 2.5px;
        }
        .turned polygon {
          fill: var(--fr-accent);
        }
        .dot {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}

export function AngleSum() {
  const id = useId()
  const [a, setA] = useState(30)
  const [b, setB] = useState(45)
  const sum = angleSum(a * DEG, b * DEG)
  const total = degrees(a + b)
  return (
    <FrictionFigure label="두 번 돌린 점과 덧셈정리 실습">
      <Choices
        label="a와 b"
        value={
          PRESETS.find((preset) => preset.value === `${a},${b}`)?.value ?? null
        }
        options={PRESETS}
        onChange={(value) => {
          const [first, second] = value.split(",").map(Number)
          setA(first!)
          setB(second!)
        }}
      />
      <RangeField
        id={`${id}-a`}
        label="먼저 a"
        value={a}
        min={0}
        max={90}
        step={1}
        display={degrees(a)}
        onChange={setA}
      />
      <RangeField
        id={`${id}-b`}
        label="이어서 b"
        value={b}
        min={-90}
        max={90}
        step={1}
        display={degrees(b)}
        onChange={setB}
      />
      <div className="layout">
        <div>
          <Drawing
            a={a * DEG}
            b={b * DEG}
            label={`반지름 1인 원 위의 점 (1, 0)을 ${degrees(a)} 돌리고 ${degrees(b)} 더 돌린 그림. 점의 좌표는 (${num(sum.point[0])}, ${num(sum.point[1])})입니다.`}
          />
          <Legend
            items={[
              { tone: "accent", label: "두 번 돌린 화살표", shape: "line" },
              {
                tone: "cone",
                label: "a만큼 돈 축을 따라 cos b",
                shape: "line",
              },
              {
                tone: "tangent",
                label: "그 축과 직각으로 sin b",
                shape: "line",
              },
            ]}
          />
        </div>
        <div>
          <Verdict tone="neutral">
            {degrees(a)} 돌리고 {degrees(b)} 더 돌리면 {total}의 점 (
            {num(sum.point[0])}, {num(sum.point[1])})입니다.
          </Verdict>
          <dl className="sums">
            <div>
              <dt>가로: cos a cos b − sin a sin b</dt>
              <dd>
                {num(sum.cosCos)} − {term(sum.sinSin)} ={" "}
                <b>{num(sum.point[0])}</b>
              </dd>
            </div>
            <div>
              <dt>세로: sin a cos b + cos a sin b</dt>
              <dd>
                {num(sum.sinCos)} + {term(sum.cosSin)} ={" "}
                <b>{num(sum.point[1])}</b>
              </dd>
            </div>
          </dl>
          <Values
            items={[
              [`cos ${total}`, num(sum.direct[0])],
              [`sin ${total}`, num(sum.direct[1])],
              ["따로 더한 cos a + cos b", num(sum.cosinesAdded)],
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
        .sums {
          margin: 0 0 0.5rem;
          font-variant-numeric: tabular-nums;
        }
        .sums div {
          padding: 0.3rem 0;
          border-bottom: 1px solid var(--fr-border);
        }
        .sums dt {
          color: var(--fr-muted);
        }
        .sums dd {
          margin: 0;
          white-space: nowrap;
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
