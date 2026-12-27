"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import { deliveryXml, deliver, FRAME, RADIUS } from "./mj-policy-gradient-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { svgNum, svgPoints } from "./svg-number"

type Trial = ReturnType<typeof deliver>
const scale = 90
const project = ({ x, y }: { x: number; y: number }) =>
  [50 + scale * x, 122 - scale * y] as const

function Floor({ trial, step }: { trial: Trial; step: number }) {
  const current = trial.frames[step]!
  const [x, y] = project(current)
  const time = current.time.toFixed(2)
  const position = `(${current.x.toFixed(3)}, ${current.y.toFixed(3)}) m`
  return (
    <svg
      viewBox="0 0 330 244"
      className="mj-plot"
      role="img"
      aria-label={`${time}초. 운반대의 중심 ${position}`}
      fill="var(--study-ink)"
      fontSize="14"
    >
      <path
        d="M50 32H230V212H50Z M50 122H230 M140 32V212"
        fill="none"
        stroke="var(--study-grid)"
      />
      <text x="14" y="127">
        S
      </text>
      {([true, false] as const).map((upper) => {
        const row = upper ? 32 : 212
        const selected = trial.upper === upper
        return (
          <g key={row}>
            <path
              d={`M50 122L140 ${row}H230`}
              fill="none"
              stroke={selected ? "var(--study-line)" : "var(--study-grid)"}
              strokeWidth="3"
              strokeDasharray="5 5"
            />
            <circle cx="140" cy={row} r="4" fill="var(--study-muted)" />
            <text textAnchor="middle" x="140" y={upper ? 20 : 234}>
              {upper ? "U" : "D"}
            </text>
            <circle
              cx="230"
              cy={row}
              r={svgNum(scale * RADIUS)}
              fill={upper ? "var(--study-green-soft)" : "var(--study-soft)"}
              stroke={upper ? "var(--study-green)" : "var(--study-muted)"}
              strokeWidth="2"
            />
            <text x="248" y={row + 5}>
              {upper ? "하역장" : "빈 곳"}
            </text>
          </g>
        )
      })}
      <polyline
        points={svgPoints(trial.frames.slice(0, step + 1).map(project))}
        stroke="var(--study-blue)"
        strokeWidth="3"
        fill="none"
      />
      <g transform={`translate(${svgNum(x)} ${svgNum(y)})`}>
        <rect
          x="-6"
          y="-6"
          width="12"
          height="12"
          rx="2"
          stroke="var(--study-ink)"
          strokeWidth="1.5"
          fill="var(--study-orange)"
        />
        <circle cx="0" cy="0" r="2" fill="var(--study-ink)" />
      </g>
      <text x="230" y="110" textAnchor="middle" fontWeight="bold">
        {time}초
      </text>
      <text x="230" y="142" textAnchor="middle">
        {position}
      </text>
    </svg>
  )
}

export default function PolicyDelivery({ mj }: { mj: MainModule }) {
  const [theta, setTheta] = useState(0)
  const [draw, setDraw] = useState(0.55)
  const [seconds, setSeconds] = useState<1 | 0.2>(1)
  const sim = useMjModel(mj, deliveryXml)
  const trial = useMemo(
    () => sim && deliver(mj, sim, theta, draw, seconds),
    [mj, sim, theta, draw, seconds]
  )
  const last = trial ? trial.frames.length - 1 : 0
  const { step, reset, setStep, controls } = usePlayback(last, FRAME)
  if (!trial) return null

  function choices<T extends number>(
    name: string,
    values: readonly T[],
    active: T,
    select: (v: T) => void,
    label: (v: T) => string
  ) {
    return (
      <div className="mj-row" role="group" aria-label={name}>
        <span>{name}</span>
        {values.map((v) => (
          <button
            type="button"
            key={v}
            aria-pressed={active === v}
            onClick={() => {
              select(v)
              reset()
            }}
          >
            {label(v)}
          </button>
        ))}
      </div>
    )
  }

  return (
    <>
      {choices("정책", [0, 0.45], theta, setTheta, (v) => `θ = ${v}`)}
      {choices("추첨값", [0.25, 0.55, 0.85], draw, setDraw, String)}
      {choices(
        "구간당 시간",
        [1, 0.2] as const,
        seconds,
        setSeconds,
        (v) => `${v}초`
      )}
      <div>
        위 길 확률 {trial.probability.toFixed(4)} · 추첨값 {draw} →{" "}
        <strong>{trial.upper ? "위 길 U" : "아래 길 D"}</strong>
      </div>
      <Floor trial={trial} step={step} />
      <div>
        점선은 계획한 길입니다. 파란 선은 주황색 운반대의 중심이 이동한
        경로입니다.
      </div>
      {controls}
      <div className="mj-row">
        <button type="button" onClick={() => setStep(last / 2)}>
          첫 구간 끝
        </button>
        <button type="button" onClick={() => setStep(last)}>
          도착 판정
        </button>
      </div>
      <div className="mj-readout" role="status">
        <div>
          {2 * seconds}초 후 하역장까지 {(trial.distance * 100).toFixed(2)} cm
        </div>
        <strong>마지막 보상 {trial.reward}점</strong> · {RADIUS * 100} cm 이내에
        도착하면 4점입니다.
      </div>
    </>
  )
}
