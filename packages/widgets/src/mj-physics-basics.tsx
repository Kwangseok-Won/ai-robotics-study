"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import {
  brakingXml,
  runBraking,
  sampleInterval,
} from "./mj-physics-basics-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue as fmt } from "./sample-data"
import { svgNum } from "./svg-number"

const along = (x: number) => svgNum(24 + x * 28)

export default function Lab({ mj }: { mj: MainModule }) {
  const [speed, setSpeed] = useState<2 | 4>(2)
  const sim = useMjModel(mj, brakingXml)
  const frames = useMemo(
    () => (sim ? runBraking(mj, sim, speed) : []),
    [mj, sim, speed]
  )
  const { controls, step, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    sampleInterval
  )
  const f = frames[step]
  if (!f) return null
  const gap = f.delayedX - f.x
  const lanes = [
    { label: "바로 제동", x: f.x, v: f.v, color: "var(--study-cyan)" },
    {
      label: "0.5초 뒤 제동",
      x: f.delayedX,
      v: f.delayedV,
      color: "var(--study-orange)",
    },
  ]
  return (
    <>
      <div className="mj-row" role="group" aria-label="두 카트의 처음 속력">
        처음 속력
        {([2, 4] as const).map((v) => (
          <button
            type="button"
            key={v}
            aria-pressed={speed === v}
            onClick={() => {
              setStep(0)
              setSpeed(v)
            }}
          >
            {v} m/s
          </button>
        ))}
      </div>
      {controls}
      <div className="mj-row">
        <button type="button" onClick={() => setStep(0.5 / sampleInterval)}>
          0.5초
        </button>
        <button type="button" onClick={() => setStep(frames.length - 1)}>
          두 카트 정지
        </button>
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 328 200"
        role="img"
        aria-label={`${fmt(f.time)}초에 바로 제동한 카트는 ${fmt(f.x)} m, 0.5초 뒤 제동한 카트는 ${fmt(f.delayedX)} m 이동했습니다.`}
      >
        <rect width="328" height="200" rx="10" fill="var(--study-bg)" />
        {[0, 2, 4, 6, 8, 10].map((x) => (
          <g key={x} transform={`translate(${along(x)} 0)`}>
            <path
              d="M0 38V80 M0 117V159"
              stroke="var(--study-grid)"
              strokeDasharray="3 3"
            />
            <text
              y="183"
              fill="var(--study-muted)"
              fontSize="13"
              textAnchor="middle"
            >
              {x} m
            </text>
          </g>
        ))}
        {lanes.map(({ label, x, v, color }, i) => (
          <g key={label} transform={`translate(0 ${i * 79})`} fill={color}>
            <text x="14" y="25" fontSize="14">
              {label}
            </text>
            <text x="314" y="25" textAnchor="end" fontSize="13">
              {fmt(x, 2)} m · {fmt(v, 2)} m/s
            </text>
            <path d="M24 68H304" stroke="var(--study-muted)" />
            <line
              x1="24"
              y1="68"
              x2={along(x)}
              y2="68"
              stroke={color}
              strokeWidth="4"
            />
            <g transform={`translate(${along(x)} 68)`}>
              <rect x="-13" y="-21" width="26" height="16" rx="3" />
              <path d="M0 -19V-7" stroke="var(--study-bg)" strokeWidth="2" />
              <circle cx="-8" cy="-4" r="4" />
              <circle cx="8" cy="-4" r="4" />
            </g>
          </g>
        ))}
      </svg>
      <div role="status" className="mj-readout">
        {fmt(f.time)} s · <strong>이동 거리 차이 {fmt(gap)} m</strong>
      </div>
      <LessonData
        title="브레이크가 늦게 작동하면 얼마나 더 갈까요?"
        description="0.125초 간격입니다. 표에서 시각을 고르면 두 카트의 위치를 비교할 수 있습니다."
        rows={frames.map((p) => [
          p.time,
          p.delayedX - p.x,
          p.x,
          p.delayedX,
          p.v,
          p.delayedV,
        ])}
        columns={[
          { label: "시간", unit: "s", digits: 3 },
          { label: "거리 차이", unit: "m" },
          { label: "즉시 제동 위치", unit: "m" },
          { label: "지연 제동 위치", unit: "m" },
          { label: "즉시 제동 속도", unit: "m/s" },
          { label: "지연 제동 속도", unit: "m/s" },
        ]}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
