"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { fmt } from "./friction-shared"
import { LessonData } from "./lesson-data"
import { measureWall, rangeXml } from "./mj-probability-basics-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { svgNum, svgPoints } from "./svg-number"

const instant = (i: number) => 54 + 76 * i
const height = (cm: number) => svgNum(229 - 3.6 * (cm - 65))
const cm = (value: number) => fmt(value, 2) + " cm"

export default function Lab({ mj }: { mj: MainModule }) {
  const [moving, setMoving] = useState(false)
  const sim = useMjModel(mj, rangeXml)
  const frames = useMemo(
    () => (sim ? measureWall(mj, sim, moving) : []),
    [mj, sim, moving]
  )
  const { step, controls, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    1
  )
  const f = frames[step]
  if (!f) return null
  const front = svgNum(295 - 2.5 * f.distance)
  const series = [
    ["distance", "실제 거리", "var(--study-red)"],
    ["measured", "측정값", "var(--study-blue)"],
    ["mean", "누적 평균", "var(--study-cyan)"],
  ] as const
  return (
    <>
      <div className="mj-row" role="group" aria-label="로봇의 속도">
        {[false, true].map((move) => (
          <button
            key={String(move)}
            type="button"
            aria-pressed={moving === move}
            onClick={() => {
              setMoving(move)
              setStep(step)
            }}
          >
            {move ? "벽 쪽으로 10 cm/s" : "정지"}
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 326 280"
        role="img"
        aria-label={`${step + 1}번째 측정. 실제 거리 ${cm(f.distance)}, 측정값 ${cm(f.measured)}, 누적 평균 ${cm(f.mean)}.`}
      >
        <rect width="326" height="280" rx="10" fill="var(--study-bg)" />
        <g fill="var(--study-ink)" fontSize="13">
          <text x="15" y="21">
            {step + 1}회차 · {fmt(f.time, 0)} s
          </text>
          <text x="301" y="21" textAnchor="end">
            벽까지 {cm(f.distance)}
          </text>
          <path d="M295 30v33h8v-33z" fill="var(--study-red)" />
          <rect
            x={front - 26}
            y="35"
            width="26"
            height="19"
            rx="3"
            fill="var(--study-orange)"
          />
          <circle cx={front - 20} cy="55" r="4" fill="var(--study-muted)" />
          <circle cx={front - 6} cy="55" r="4" fill="var(--study-muted)" />
          <line
            x1={front}
            x2="295"
            y1="44"
            y2="44"
            stroke="var(--study-red)"
            strokeDasharray="6 3"
            strokeWidth="2"
          />
          {[70, 80, 90, 100].map((d) => (
            <g key={d} transform={`translate(0 ${height(d)})`}>
              <text x="36" y="5" textAnchor="end">
                {d}
              </text>
              <path d="M45 0H299" stroke="var(--study-grid)" />
            </g>
          ))}
          <text x="17" y="80">
            cm
          </text>
          {frames.map((_, i) => (
            <text key={i} x={instant(i)} y="239" textAnchor="middle">
              {i} s
            </text>
          ))}
          {series.map(([key, label, tone], index) => (
            <g key={key} fill={tone}>
              <text x={57 + 103 * index} y="265" textAnchor="middle">
                {label}
              </text>
              <polyline
                points={svgPoints(
                  frames
                    .slice(0, step + 1)
                    .map((r, i) => [instant(i), height(r[key])])
                )}
                stroke={tone}
                fill="none"
                strokeWidth="2.5"
                strokeDasharray={index === 2 ? "4 3" : undefined}
              />
              {frames.slice(0, step + 1).map((r, i) => (
                <circle
                  key={i}
                  cx={instant(i)}
                  cy={height(r[key])}
                  r={7 - 2 * index}
                  fill={index === 2 ? tone : "var(--study-bg)"}
                  stroke={tone}
                  strokeWidth="2"
                />
              ))}
            </g>
          ))}
        </g>
      </svg>
      {controls}
      <div className="mj-row">
        <button type="button" onClick={() => setStep(3)}>
          네 번째 측정
        </button>
      </div>
      <div role="status" className="mj-readout">
        <div>
          측정값 {cm(f.measured)} · 더한 오차 {cm(f.error)}
        </div>
        <div>누적 평균 {cm(f.mean)}</div>
        <strong>
          누적 평균에서 현재 거리 빼기 · {cm(f.mean - f.distance)}
        </strong>
      </div>
      <LessonData
        title="어느 순간의 거리를 재고 있을까요?"
        description="1초마다 거리 한 개를 읽습니다. 시각을 골라 실제 거리와 누적 평균을 비교합니다."
        rows={frames.map((r) => [
          r.time,
          r.distance,
          r.measured,
          r.mean,
          r.error,
        ])}
        columns={[
          { label: "시간", unit: "s", digits: 0 },
          { label: "실제 거리", unit: "cm" },
          { label: "측정값", unit: "cm" },
          { label: "누적 평균", unit: "cm" },
          { label: "더한 오차", unit: "cm" },
        ]}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
