"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState, type CSSProperties } from "react"
import { CarTop } from "./car-top"
import { LessonData } from "./lesson-data"
import {
  FRAME,
  carRow,
  carXml,
  driveCar,
  fastestTurn,
  neededFriction,
  road,
} from "./mj-car-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const speeds = [3, 5, 8]
const frictions = [0.8, 0.3, 0.2, 0.1]
const columns = [
  { label: "시간", unit: "초", digits: 2 },
  { label: "차이", unit: "°/s", digits: 1 },
  { label: "MuJoCo", unit: "°/s", digits: 1 },
  { label: "식 (13.16)", unit: "°/s", digits: 1 },
  { label: "경로에서", unit: "m", digits: 2 },
  { label: "조향각", unit: "°", digits: 1 },
]

const SCALE = 9.6
/** The lane is 3.5 m wide, as in the exercise above. */
const LANE = 3.5
const at = ({ x, y }: { x: number; y: number }) =>
  [20 + SCALE * x, 366 - SCALE * y] as const
const perSecond = (radians: number) =>
  `${formatValue((radians * 180) / Math.PI, 1)}°/s`

export default function Car({ mj }: { mj: MainModule }) {
  const [speed, setSpeed] = useState(5)
  const [mu, setMu] = useState(0.8)
  const sim = useMjModel(mj, carXml)
  const result = useMemo(
    () => sim && driveCar(mj, sim, speed, mu),
    [mj, sim, speed, mu]
  )
  const last = (result?.samples.length ?? 1) - 1
  const { step, reset, controls, setStep } = usePlayback(last, FRAME)
  const rows = useMemo(() => result?.samples.map(carRow) ?? [], [result])
  if (!result) return null
  const { samples, lost, ideal } = result
  const now = samples[step]!
  const needed = neededFriction(speed)
  const lane = svgPoints(road.map(at))
  const worst = Math.max(...samples.map(({ error }) => Math.abs(error)))
  const verdict = lost
    ? `${formatValue(samples[last]!.t, 1)}초에 경로를 잃었습니다.`
    : `끝까지 따라갔습니다. 가장 크게 벗어난 거리는 ${formatValue(worst, 2)} m입니다.`
  const pick = (change: () => void) => () => {
    change()
    reset()
  }
  return (
    <>
      <div className="mj-row" role="group" aria-label="속력">
        속력
        {speeds.map((v) => (
          <button
            type="button"
            key={v}
            aria-pressed={speed === v}
            onClick={pick(() => setSpeed(v))}
          >
            {v} m/s
          </button>
        ))}
      </div>
      <div className="mj-row" role="group" aria-label="마찰 계수 μ">
        마찰 계수 μ
        {frictions.map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={mu === value}
            onClick={pick(() => setMu(value))}
          >
            {value}
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 360 390"
        role="img"
        aria-label={`위에서 본 모퉁이. 속력 ${speed} m/s, 마찰 계수 ${mu}. ${verdict}`}
        fontSize="14"
        fill={ink}
      >
        <g fill="none">
          <polyline
            points={lane}
            stroke="var(--study-line)"
            strokeWidth={svgNum(SCALE * LANE + 2.5)}
          />
          <polyline
            points={lane}
            stroke="var(--study-panel)"
            strokeWidth={svgNum(SCALE * LANE)}
          />
          <polyline
            points={lane}
            stroke="var(--study-line)"
            strokeDasharray="4 5"
          />
          <polyline
            points={svgPoints(ideal.map(at))}
            stroke={orange}
            strokeWidth="2.5"
            strokeDasharray="7 5"
          />
          <polyline
            points={svgPoints(samples.slice(0, step + 1).map(at))}
            stroke={blue}
            strokeWidth="3"
          />
        </g>
        <g
          color={ink}
          style={
            {
              "--fr-accent": blue,
              "--fr-gap": "var(--study-bg)",
            } as CSSProperties
          }
        >
          <CarTop
            at={at(now)}
            heading={now.phi}
            steer={now.steer}
            scale={SCALE}
          />
        </g>
        {[
          { label: "필요한 μ", value: needed, color: orange, y: 30 },
          { label: "바닥의 μ", value: mu, color: blue, y: 58 },
        ].map(({ label, value, color, y }) => (
          <g key={label}>
            <text x="14" y={y}>
              {label}
            </text>
            <rect
              x="84"
              y={y - 11}
              width={svgNum(value * 130)}
              height="12"
              rx="3"
              fill={color}
            />
            <text x={svgNum(92 + value * 130)} y={y}>
              {formatValue(value, 2)}
            </text>
          </g>
        ))}
        <g strokeWidth="3" fill="none">
          <path d="M14 88h26" stroke={blue} />
          <path d="M14 112h26" stroke={orange} strokeDasharray="7 5" />
        </g>
        <text x="48" y="93">
          MuJoCo 자동차
        </text>
        <text x="48" y="117">
          자전거 모델
        </text>
        <path d="M14 146v6h96v-6" fill="none" stroke={ink} />
        <text x="62" y="170" textAnchor="middle">
          10 m
        </text>
      </svg>
      {controls}
      <div className="mj-readout">
        <strong>{verdict}</strong>
        <div>
          {formatValue(now.t, 1)}초 · 조향각{" "}
          {formatValue((now.steer * 180) / Math.PI, 1)}°
        </div>
        <div style={{ color: orange }}>
          식 (13.16)의 회전 속도 {perSecond(now.expected)}
        </div>
        <div style={{ color: blue }}>
          MuJoCo의 회전 속도 {perSecond(now.turning)}
        </div>
        <div>
          마찰로 낼 수 있는 최대 {perSecond(fastestTurn(now.speed, mu))}
        </div>
      </div>
      <LessonData
        title="식과 MuJoCo의 회전 속도는 언제 가장 크게 다를까요?"
        description="차이를 절댓값으로 표시합니다. 바퀴가 옆으로 미끄러지지 않으면 두 값이 거의 같습니다."
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
