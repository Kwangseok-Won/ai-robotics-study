"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import {
  blockXml,
  frameSeconds,
  frictionRow,
  lastFrame,
  pullBlock,
} from "./mj-friction-model"
import { LessonData } from "./lesson-data"
import { useMjModel, usePlayback } from "./mj-shared"
import { svgNum } from "./svg-number"

const frictionColumns = [
  { label: "시간", unit: "초", digits: 2 },
  { label: "차이", unit: "mm", digits: 2 },
  { label: "MuJoCo", unit: "m", digits: 4 },
  { label: "이론", unit: "m", digits: 4 },
]

export default function Friction({ mj }: { mj: MainModule }) {
  const [pull, setPull] = useState(6)
  const [mu, setMu] = useState(0.5)
  const sim = useMjModel(mj, blockXml)
  const { step, reset, controls, setStep } = usePlayback(
    lastFrame,
    frameSeconds
  )
  const result = useMemo(
    () => sim && pullBlock(mj, sim, pull, mu),
    [mj, sim, pull, mu]
  )
  const rows = useMemo(() => result?.samples.map(frictionRow) ?? [], [result])
  if (!result) return null
  const { law, samples } = result
  const { time, distance, ideal } = samples[step]!
  const x = svgNum(26 + distance * 120)
  const predicted = svgNum(26 + ideal * 120)
  return (
    <>
      <div className="mj-row">
        당기는 힘
        {[3, 5, 6].map((p) => (
          <button
            type="button"
            key={p}
            aria-pressed={pull === p}
            className={pull === p ? "mj-key" : undefined}
            onClick={() => {
              setPull(p)
              reset()
            }}
          >
            {p} N
          </button>
        ))}
      </div>
      <div className="mj-sliders">
        <label>
          마찰 계수 μ {mu.toFixed(1)}
          <input
            type="range"
            aria-label="마찰 계수 μ"
            min="0.2"
            max="0.8"
            step="0.1"
            value={mu}
            onChange={(e) => {
              setMu(e.currentTarget.valueAsNumber)
              reset()
            }}
          />
        </label>
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 340 160"
        role="img"
        aria-label={`당기는 힘 ${pull} N, 마찰 한계 ${law.limit.toFixed(1)} N. 블록 중심의 이동 거리 ${distance.toFixed(4)} m`}
        fontSize="14"
        fill="var(--study-ink)"
      >
        <text x="8" y="21">
          당기는 힘
        </text>
        <text x="8" y="46">
          마찰 한계
        </text>
        <rect
          x="80"
          y="10"
          width={pull * 25}
          height="12"
          rx="3"
          fill="var(--study-blue)"
        />
        <rect
          x="80"
          y="35"
          width={svgNum(law.limit * 25)}
          height="12"
          rx="3"
          fill="var(--study-orange)"
        />
        <text x="330" y="21" textAnchor="end">
          {pull} N
        </text>
        <text x="330" y="46" textAnchor="end">
          {law.limit.toFixed(1)} N
        </text>
        <path d="M 6 102 H 334" stroke="var(--study-muted)" strokeWidth="2" />
        {[0, 0.5, 1, 1.5, 2].map((v) => (
          <g key={v} transform={`translate(${26 + 120 * v} 102)`}>
            <path d="M0 0v8" stroke="var(--study-muted)" />
            <text y="27" textAnchor="middle">
              {v}
            </text>
          </g>
        ))}
        <text x="330" y="129" textAnchor="end">
          x (m)
        </text>
        <g transform={`translate(${x} 89)`}>
          <rect
            x="-18"
            y="-12"
            width="36"
            height="24"
            rx="3"
            stroke="var(--study-ink)"
            strokeWidth="2"
            fill="color-mix(in srgb, var(--study-blue) 45%, var(--study-bg))"
          />
          <circle r="3" fill="var(--study-ink)" />
          <path
            d={`M19 0h${pull * 6}l-6 -4m6 4l-6 4`}
            fill="none"
            stroke="var(--study-blue)"
            strokeWidth="3"
          />
        </g>
        <path d={`M${predicted} 76l-6 -11h12Z`} fill="var(--study-orange)" />
        <text x="170" y="152" textAnchor="middle">
          ● MuJoCo 블록 중심　
          <tspan fill="var(--study-orange)">▼ 이론 위치</tspan>
        </text>
      </svg>
      {controls}
      <div className="mj-readout">
        <strong>
          {time.toFixed(2)} s · 이론상 {law.sticks ? "고착" : "미끄러짐"}
        </strong>
        <div>
          MuJoCo {distance.toFixed(4)} m · 이론 {ideal.toFixed(4)} m
        </div>
        <div>
          두 위치의 차이 {(Math.abs(distance - ideal) * 1000).toFixed(2)} mm
        </div>
      </div>
      <LessonData
        title="블록 중심과 이론 위치는 언제 가장 멀리 떨어질까요?"
        description="두 위치의 차이를 절댓값으로 표시합니다. 전체 표에서 각각의 이동 거리도 확인하세요."
        columns={frictionColumns}
        rows={rows}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
