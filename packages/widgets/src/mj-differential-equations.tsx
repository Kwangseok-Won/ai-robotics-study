"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import {
  dragCartXml,
  dragTrajectory,
  sampleSeconds,
} from "./mj-differential-equations-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue as fmt } from "./sample-data"
import { svgNum } from "./svg-number"

export default function DifferentialEquationsMuJoCo({
  mj,
}: {
  mj: MainModule
}) {
  const [v0, setV0] = useState(0)
  const sim = useMjModel(mj, dragCartXml)
  const frames = useMemo(
    () => (sim ? dragTrajectory(mj, sim, v0) : []),
    [mj, sim, v0]
  )
  const { controls, step, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    sampleSeconds
  )
  const frame = frames[step]
  if (!frame) return null
  const { t, x, v, a, drive, drag, exact } = frame
  const net = drive + drag
  const speedTrend = a === 0 ? "속도 일정" : a > 0 ? "속도 증가" : "속도 감소"
  return (
    <>
      <div className="mj-row" role="group" aria-label="카트의 초기 속도">
        <span>초기 속도</span>
        {[0, 2, 4].map((speed) => (
          <button
            key={speed}
            type="button"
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
      <svg
        className="mj-plot"
        viewBox="0 0 320 212"
        role="img"
        aria-label={`${fmt(t, 2)}초에 위치 ${fmt(x, 4)} m, 추진력 ${drive} N, 저항력 ${fmt(drag)} N, 알짜힘 ${fmt(net)} N`}
      >
        <rect width="320" height="212" rx="10" fill="var(--study-bg)" />
        <g fontSize="14" fill="var(--study-ink)">
          <text x="19" y="24">
            위치 (m)
          </text>
          <text x="301" y="24" textAnchor="end">
            {fmt(x, 4)} m
          </text>
          <path d="M19 60H301" stroke="var(--study-muted)" strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5, 6].map((tick) => (
            <g key={tick} transform={`translate(${19 + 47 * tick} 60)`}>
              <path d="M0 0v6" stroke="var(--study-muted)" />
              <text y="22" textAnchor="middle">
                {tick}
              </text>
            </g>
          ))}
          <g transform={`translate(${svgNum(19 + 47 * x)} 0)`}>
            <rect
              x="-14"
              y="36"
              width="28"
              height="16"
              rx="4"
              fill="var(--study-blue)"
            />
            <path d="M0 36V59" stroke="var(--study-bg)" strokeWidth="2" />
            {[-8, 8].map((cx) => (
              <circle key={cx} cx={cx} cy="54" r="5" fill="var(--study-ink)" />
            ))}
          </g>
          <path d="M18 97H302" stroke="var(--study-grid)" />
          <text x="19" y="120" fill="var(--study-orange)">
            저항력 {fmt(drag)} N
          </text>
          <text x="301" y="120" textAnchor="end" fill="var(--study-cyan)">
            추진력 {fmt(drive, 0)} N
          </text>
          <path d="M160 129v36" stroke="var(--study-ink)" strokeWidth="2" />
          <rect
            x={svgNum(160 + 17 * drag)}
            y="139"
            width={svgNum(-17 * drag)}
            height="15"
            fill="var(--study-orange)"
          />
          <rect
            x="160"
            y="139"
            width={svgNum(17 * drive)}
            height="15"
            fill="var(--study-cyan)"
          />
          <text x="19" y="190">
            알짜힘 {fmt(net)} N
          </text>
          <text x="301" y="190" textAnchor="end">
            {speedTrend}
          </text>
        </g>
      </svg>
      <div className="mj-readout" role="status">
        <strong>
          {fmt(t, 2)}초 · 가속도 {fmt(a, 4)} m/s²
        </strong>
        <div>MuJoCo 속도 {fmt(v, 8)} m/s</div>
        <div>정확한 속도 {fmt(exact.v, 8)} m/s</div>
      </div>
      {controls}
      <div className="mj-row">
        {[1, 2].map((time) => (
          <button
            type="button"
            key={time}
            onClick={() => setStep(time / sampleSeconds)}
          >
            {time}초
          </button>
        ))}
      </div>
      <LessonData
        title="카트의 속도와 위치 비교하기"
        description="그래프는 MuJoCo의 속도입니다. 표에서 정확한 해와 소수점 아래 여덟 자리까지 비교하세요."
        rows={frames.map((f) => [f.t, f.v, f.exact.v, f.x, f.exact.x, f.drag])}
        columns={[
          { label: "시간", unit: "s", digits: 2 },
          { label: "MuJoCo 속도", unit: "m/s", digits: 8 },
          { label: "정확한 속도", unit: "m/s", digits: 8 },
          { label: "MuJoCo 위치", unit: "m", digits: 8 },
          { label: "정확한 위치", unit: "m", digits: 8 },
          { label: "저항력", unit: "N", digits: 4 },
        ]}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
