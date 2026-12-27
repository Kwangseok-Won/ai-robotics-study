"use client"

import type { MainModule } from "@mujoco/mujoco"
import { CARRIED_BLOCK } from "@workspace/kinematics/manipulation"
import { useMemo, useState } from "react"
import { arrow } from "./friction-shared"
import { LessonData } from "./lesson-data"
import {
  LAST,
  RADIUS,
  SAMPLE_SECONDS,
  UNIT,
  carriedXml,
  carryBlock,
  carryRow,
} from "./mj-manipulation-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgLine, svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const green = "var(--study-green)"
const ink = "var(--study-ink)"
const grid = "var(--study-grid)"
const accelerations = [0, 2, 3, 6]
const frictions = [0, 0.4, 1]
const columns = [
  { label: "시간", unit: "초", digits: 3 },
  { label: "마찰력의 차이", unit: "배", digits: 2 },
  { label: "잰 마찰력", unit: "배", digits: 2 },
  { label: "식의 마찰력", unit: "배", digits: 2 },
  { label: "기울기", unit: "°", digits: 1 },
]
/** Pixels per metre, and of an arrow as long as the weight. */
const SCALE = 760
const WEIGHT = 30

const text = (value: number, digits = 2) =>
  formatValue(value, digits).replace("-", "−")
const at = (x: number, y: number) =>
  [150 + SCALE * x, 92 - SCALE * y] as [number, number]
const { corners, lower, upper } = CARRIED_BLOCK

type Sample = ReturnType<typeof carryBlock>["samples"][number]

function Picture({ now, label }: { now: Sample; label: string }) {
  const cos = Math.cos(now.angle)
  const sin = Math.sin(now.angle)
  const low = at(lower[0] * UNIT, lower[1] * UNIT)
  const high = at(upper[0] * UNIT, upper[1] * UNIT)
  const forces = [
    {
      color: green,
      from: low,
      to: [low[0] + WEIGHT * now.friction, low[1] - WEIGHT * now.normal] as [
        number,
        number,
      ],
    },
    {
      color: blue,
      from: high,
      to: [high[0] - WEIGHT * now.push, high[1]] as [number, number],
    },
  ]
  // The ground passes below a camera that travels with the hand.
  const first = Math.ceil((now.hand - 0.18) / 0.1)
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 360 200"
      role="img"
      aria-label={label}
      fontSize="14"
      fill={ink}
    >
      <polygon
        points={svgPoints(
          corners.map(([x, y]) =>
            at(
              now.x + (x * cos - y * sin) * UNIT,
              now.y + (x * sin + y * cos) * UNIT
            )
          )
        )}
        fill="var(--study-soft)"
        stroke={ink}
        strokeWidth="1.5"
      />
      <circle
        cx={svgNum(low[0])}
        cy={svgNum(low[1] + RADIUS * SCALE)}
        r={svgNum(RADIUS * SCALE)}
      />
      <circle
        cx={svgNum(high[0] + RADIUS * SCALE)}
        cy={svgNum(high[1])}
        r={svgNum(RADIUS * SCALE)}
      />
      {forces.map(({ color, from, to }) => {
        const shape = arrow(from, to, 11)
        return (
          shape && (
            <g key={color} fill={color} stroke={color}>
              <line {...shape.line} strokeWidth="4" />
              <polygon points={shape.head} stroke="none" />
            </g>
          )
        )
      })}
      <path d="M0 166H360" stroke={ink} strokeWidth="2" />
      {Array.from({ length: 6 }, (_, i) => first + i).map((mark) => {
        const x = at(mark / 10 - now.hand, 0)[0]
        return (
          x < 350 && (
            <g key={mark}>
              <line {...svgLine([x, 166], [x, 173])} stroke={grid} />
              <text x={svgNum(x)} y="190" textAnchor="middle">
                {text(mark / 10, 1)}
                {mark === first + 2 && " m"}
              </text>
            </g>
          )
        )
      })}
    </svg>
  )
}

export default function CarriedByHand({ mj }: { mj: MainModule }) {
  const [acceleration, setAcceleration] = useState(2)
  const [mu, setMu] = useState(1)
  const sim = useMjModel(mj, carriedXml)
  const { step, reset, controls, setStep } = usePlayback(LAST, 0.05)
  const result = useMemo(
    () => sim && carryBlock(mj, sim, acceleration, mu),
    [mj, sim, acceleration, mu]
  )
  const rows = useMemo(
    () => result?.samples.map((sample) => carryRow(sample, result.law)) ?? [],
    [result]
  )
  if (!result) return null
  const { law, samples } = result
  const now = samples[step]!
  const tilt = Math.abs((now.angle * 180) / Math.PI)
  const choices = [
    {
      name: "손의 가속도",
      values: accelerations,
      unit: " g",
      chosen: acceleration,
      choose: setAcceleration,
    },
    {
      name: "마찰 계수 μ",
      values: frictions,
      unit: "",
      chosen: mu,
      choose: setMu,
    },
  ]
  return (
    <>
      {choices.map(({ name, values, unit, chosen, choose }) => (
        <div key={name} className="mj-row" role="group" aria-label={name}>
          {name}
          {values.map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={chosen === value}
              onClick={() => {
                choose(value)
                reset()
              }}
            >
              {value}
              {unit}
            </button>
          ))}
        </div>
      ))}
      <Picture
        now={now}
        label={`손과 함께 움직이며 본 물체. 기울기 ${text(tilt, 1)}°, 손이 간 거리 ${text(-now.hand)} m`}
      />
      {controls}
      <div className="mj-readout">
        <strong>
          {text(now.time, 3)}초 · 기울기 {text(tilt, 1)}°
        </strong>
        <table>
          <thead>
            <tr>
              <th scope="col">무게의 배수</th>
              <th scope="col">MuJoCo</th>
              <th scope="col">식</th>
            </tr>
          </thead>
          <tbody>
            {(
              [
                ["아래 손가락의 법선력", now.normal, law.normal],
                ["아래 손가락의 마찰력", now.friction, law.friction],
                ["위 손가락이 미는 힘", now.push, law.push],
              ] as const
            ).map(([name, measured, exact]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{text(measured)}</td>
                <td>{text(exact)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <LessonData
        title="잰 마찰력과 식의 마찰력은 언제 가장 크게 다를까요?"
        description="두 마찰력의 차이를 절댓값으로 표시합니다."
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
      />
      <style jsx>{`
        table {
          width: 100%;
          border-collapse: collapse;
        }
        th,
        td {
          padding: 0.25rem 0.5rem;
        }
        th {
          text-align: left;
          font-weight: 400;
        }
        thead th {
          font-weight: 600;
        }
        td,
        thead th:not(:first-child) {
          text-align: right;
          white-space: nowrap;
        }
      `}</style>
    </>
  )
}
