"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import {
  sampleSeconds,
  springTrajectory,
  springXml,
} from "./mj-ode-systems-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue as fmt } from "./sample-data"
import { svgCircle, svgPoints } from "./svg-number"

export default function OdeSystemsMuJoCo({ mj }: { mj: MainModule }) {
  const [v0, setV0] = useState(1)
  const [force, setForce] = useState(0)
  const sim = useMjModel(mj, springXml)
  const frames = useMemo(
    () => (sim ? springTrajectory(mj, sim, force, v0) : []),
    [mj, sim, force, v0]
  )
  const { controls, step, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    sampleSeconds
  )
  const frame = frames[step]
  if (!frame) return null
  const { t, x, v, a, spring, drive, exact } = frame
  const position = ({ t, x }: typeof frame) =>
    [38 + 63 * t, 89 - 58 * x] as const
  return (
    <>
      <div className="mj-row" role="group" aria-label="출발 속도">
        <span>출발 속도</span>
        {[-1, 0, 1].map((speed) => (
          <button
            type="button"
            key={speed}
            aria-pressed={v0 === speed}
            onClick={() => {
              setStep(step)
              setV0(speed)
            }}
          >
            {speed} m/s
          </button>
        ))}
      </div>
      <div className="mj-row" role="group" aria-label="모터">
        <span>모터</span>
        {[0, 4].map((f) => (
          <button
            type="button"
            key={f}
            aria-pressed={force === f}
            onClick={() => {
              setStep(step)
              setForce(f)
            }}
          >
            {f} N
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 320 220"
        role="img"
        aria-label={`${fmt(t, 3)}초에 위치 ${fmt(x, 6)} m, 스프링 힘 ${fmt(spring)} N, 모터 힘 ${drive} N`}
      >
        <rect width="320" height="220" rx="10" fill="var(--study-bg)" />
        <g fontSize="14" fill="var(--study-ink)">
          <text x="15" y="20">
            위치 (m)
          </text>
          <text x="300" y="20" textAnchor="end">
            시간 (s)
          </text>
          {[-1, 0, 1].map((x) => (
            <g key={x}>
              <line
                x1="38"
                x2="290"
                y1={89 - 58 * x}
                y2={89 - 58 * x}
                stroke="var(--study-grid)"
              />
              <text x="26" y={94 - 58 * x} textAnchor="end">
                {x}
              </text>
            </g>
          ))}
          {[0, 1, 2, 3, 4].map((t) => (
            <text key={t} x={38 + 63 * t} y="167" textAnchor="middle">
              {t}
            </text>
          ))}
          <polyline
            points={svgPoints(frames.map(position))}
            fill="none"
            stroke="var(--study-blue)"
            strokeWidth="2.5"
          />
          <circle
            {...svgCircle(position(frame), 5)}
            fill="var(--study-orange)"
            stroke="var(--study-bg)"
          />
          <text x="16" y="201" fill="var(--study-orange)">
            스프링 {fmt(spring)} N
          </text>
          <text x="304" y="201" fill="var(--study-cyan)" textAnchor="end">
            모터 {drive} N
          </text>
        </g>
      </svg>
      <div className="mj-readout" role="status">
        <strong>
          {fmt(t, 3)}초 · 알짜힘 {fmt(spring + drive)} N
        </strong>
        <div>MuJoCo 위치 {fmt(x, 8)} m</div>
        <div>정확한 위치 {fmt(exact.x, 8)} m</div>
        <div>
          속도 {fmt(v, 4)} m/s · 가속도 {fmt(a, 4)} m/s²
        </div>
      </div>
      {controls}
      <div className="mj-row">
        {[0, 0.5, 1, 2].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setStep(t / sampleSeconds)}
          >
            {t}초
          </button>
        ))}
      </div>
      <LessonData
        title="스프링 힘과 위치 확인하기"
        description="MuJoCo의 위치를 그래프로 그리고, 표에서 같은 시각의 정확한 위치와 속도를 비교합니다."
        rows={frames.map((f) => [
          f.t,
          f.x,
          f.exact.x,
          f.v,
          f.exact.v,
          f.spring,
        ])}
        columns={[
          { label: "시간", unit: "s", digits: 3 },
          { label: "MuJoCo 위치", unit: "m", digits: 8 },
          { label: "정확한 위치", unit: "m", digits: 8 },
          { label: "MuJoCo 속도", unit: "m/s", digits: 8 },
          { label: "정확한 속도", unit: "m/s", digits: 8 },
          { label: "스프링 힘", unit: "N", digits: 4 },
        ]}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
