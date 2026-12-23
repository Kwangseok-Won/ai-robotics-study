"use client"

/**
 * The small-angle approximations on the unit circle. The reader changes one angle and compares
 * the half chord (sin x), the arc (x) and the tangent (tan x), and reads how far each
 * approximation is from the true value.
 */

import { useId, useState } from "react"
import {
  approximate,
  smallAngleError,
  trueValue,
  type Approximation,
} from "@workspace/kinematics/small-rotations"
import {
  Choices,
  DEG,
  FrictionFigure,
  Legend,
  RangeField,
  Verdict,
  fmt,
} from "./friction-shared"
import { svgLine, svgNum, svgPoints } from "./svg-number"

const ROWS: { kind: Approximation; exact: string; rule: string }[] = [
  { kind: "sine", exact: "sin x", rule: "x" },
  { kind: "tangent", exact: "tan x", rule: "x" },
  { kind: "cosineOne", exact: "cos x", rule: "1" },
  { kind: "cosineSquare", exact: "cos x", rule: "1 − x²/2" },
]
const PRESETS = ["10", "30", "45"] as const
const MOST = 50
const TOLERANCE = 0.01

/** The centre of the circle and the pixels of its radius. */
const O: [number, number] = [36, 272]
const R = 208

function Drawing({ x, label }: { x: number; label: string }) {
  const cos = Math.cos(x)
  const sin = Math.sin(x)
  const tan = Math.tan(x)
  const on: [number, number] = [O[0] + R * cos, O[1] - R * sin]
  const foot: [number, number] = [on[0], O[1]]
  const one: [number, number] = [O[0] + R, O[1]]
  const top: [number, number] = [one[0], O[1] - R * tan]
  const count = Math.max(2, Math.ceil(x / DEG))
  const arc = Array.from({ length: count + 1 }, (_, i): [number, number] => {
    const angle = (x * i) / count
    return [O[0] + R * Math.cos(angle), O[1] - R * Math.sin(angle)]
  })
  const quarter = Array.from({ length: 46 }, (_, i): [number, number] => [
    O[0] + R * Math.cos(2 * i * DEG),
    O[1] - R * Math.sin(2 * i * DEG),
  ])
  return (
    <svg viewBox="0 0 340 290" role="img" aria-label={label}>
      <line className="axis" {...svgLine([O[0], 14], [O[0], O[1]])} />
      <polyline className="circle" points={svgPoints(quarter)} />
      <line className="ray" {...svgLine(O, top)} />
      <line className="cosine" {...svgLine(O, foot)} />
      <line className="gap" {...svgLine(foot, one)} />
      <line className="tangent" {...svgLine(one, top)} />
      <polyline className="arc" points={svgPoints(arc)} />
      <line className="sine" {...svgLine(foot, on)} />
      <circle className="dot" cx={svgNum(on[0])} cy={svgNum(on[1])} r="4" />
      <text x={O[0] - 4} y={O[1] + 15} textAnchor="middle">
        0
      </text>
      <text x={one[0]} y={O[1] + 15} textAnchor="middle">
        1
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: var(--fr-muted);
          font-size: 13px;
        }
        polyline {
          fill: none;
        }
        .axis {
          stroke: var(--fr-faint);
        }
        .circle {
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
          stroke-dasharray: 5 5;
        }
        .ray {
          stroke: var(--fr-weight);
          stroke-width: 1.5px;
        }
        .cosine {
          stroke: var(--fr-weight);
          stroke-width: 4px;
        }
        .gap {
          stroke: var(--fr-slip);
          stroke-width: 4px;
        }
        .sine {
          stroke: var(--fr-accent);
          stroke-width: 4px;
        }
        .arc {
          stroke: var(--fr-tangent);
          stroke-width: 4px;
        }
        .tangent {
          stroke: var(--fr-cone);
          stroke-width: 4px;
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

export function SmallAngle() {
  const id = useId()
  const [degrees, setDegrees] = useState(10)
  const x = degrees * DEG
  const set = (value: number) =>
    setDegrees(Math.max(0.1, Math.min(MOST, Math.round(10 * value) / 10)))
  const rows = ROWS.map((row) => ({
    ...row,
    value: trueValue(row.kind, x),
    guess: approximate(row.kind, x),
    error: smallAngleError(row.kind, x),
  }))
  const over = rows.filter((row) => row.error >= TOLERANCE)
  const verdict =
    over.length === 0
      ? "네 근사가 모두 참값에서 1 % 안에 있습니다."
      : `1 %를 넘은 근사: ${over.map((row) => `${row.exact} ≈ ${row.rule}`).join(", ")}`
  return (
    <FrictionFigure label="작은 각 근사의 오차 실습">
      <RangeField
        id={`${id}-angle`}
        label="각도 x"
        value={degrees}
        min={0.1}
        max={MOST}
        step={0.1}
        display={`${fmt(degrees, 1)}°`}
        onChange={set}
      />
      <div className="nudge">
        <button type="button" onClick={() => set(degrees - 0.1)}>
          0.1° 작게
        </button>
        <button type="button" onClick={() => set(degrees + 0.1)}>
          0.1° 크게
        </button>
      </div>
      <Choices
        label="바로 가기"
        value={PRESETS.find((preset) => Number(preset) === degrees) ?? null}
        options={PRESETS.map((value) => ({ value, label: `${value}°` }))}
        onChange={(value) => set(Number(value))}
      />
      <div className="layout">
        <div>
          <Drawing
            x={x}
            label={`반지름 1인 원에서 각도 ${fmt(degrees, 1)}°를 그린 그림. 호의 길이는 ${fmt(x, 4)}, sin x는 ${fmt(Math.sin(x), 4)}, tan x는 ${fmt(Math.tan(x), 4)}입니다.`}
          />
          <Legend
            items={[
              { tone: "accent", label: "sin x", shape: "line" },
              { tone: "tangent", label: "호의 길이 x", shape: "line" },
              { tone: "cone", label: "tan x", shape: "line" },
              { tone: "weight", label: "cos x", shape: "line" },
              { tone: "slip", label: "1 − cos x", shape: "line" },
            ]}
          />
        </div>
        <div>
          <p className="radian">
            x = {fmt(degrees, 1)}° = <b>{fmt(x, 4)} rad</b>
          </p>
          <div className="errors" role="table" aria-label="참값과 근사">
            <div role="row" className="head">
              <span role="columnheader">참값</span>
              <span role="columnheader">근사</span>
              <span role="columnheader">오차</span>
            </div>
            {rows.map(({ kind, exact, rule, value, guess, error }) => (
              <div
                role="row"
                key={kind}
                className={error >= TOLERANCE ? "over" : undefined}
              >
                <span role="cell">
                  {exact} = <b>{fmt(value, 4)}</b>
                </span>
                <span role="cell">
                  {rule}
                  {rule === "1" ? "" : ` = ${fmt(guess, 4)}`}
                </span>
                <span role="cell">
                  <b>{fmt(100 * error, 2)} %</b>
                </span>
              </div>
            ))}
          </div>
          <Verdict tone={over.length === 0 ? "stick" : "slip"}>
            {verdict}
          </Verdict>
        </div>
      </div>
      <style jsx>{`
        .nudge {
          display: flex;
          gap: 0.4rem;
          margin: 0.4rem 0;
        }
        .nudge button {
          flex: 1 1 0;
          min-height: 2.75rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        .radian {
          margin: 0 0 0.4rem;
          font-variant-numeric: tabular-nums;
        }
        .errors {
          margin-bottom: 0.6rem;
          font-variant-numeric: tabular-nums;
        }
        .errors > div {
          display: grid;
          grid-template-columns: minmax(0, 8fr) minmax(0, 9fr) 4.2rem;
          gap: 0.4rem;
          padding: 0.3rem 0.4rem;
          border-top: 1px solid var(--fr-border);
          border-left: 4px solid transparent;
          white-space: nowrap;
        }
        .errors > div > :last-child {
          text-align: right;
        }
        .errors .head {
          border-top: 0;
          color: var(--fr-muted);
        }
        .errors .over {
          border-left-color: var(--fr-slip);
          background: color-mix(in srgb, var(--fr-slip) 10%, transparent);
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
