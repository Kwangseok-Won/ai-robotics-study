"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import { useMjModel, usePlayback } from "./mj-shared"
import {
  sampleSeconds,
  simulateTable,
  tableXml,
  type TableFrame,
} from "./mj-truck-contact"
import { formatValue as fmt } from "./sample-data"
import { svgNum } from "./svg-number"

// Both axes are 150 px/m. Pan along the truck bed as the table moves.
function TruckView({ frame, height }: { frame: TableFrame; height: number }) {
  const { t, x, z, angle } = frame
  const origin = Math.min(80, 196 - x * 150)
  const foot = svgNum(height * 150 - 1.5)
  const pose = `translate(${svgNum(origin + x * 150)} ${svgNum(164 - z * 150)}) rotate(${svgNum(-angle)})`

  return (
    <svg
      className="mj-plot"
      viewBox="0 0 310 196"
      role="img"
      aria-label={`트럭에서 본 탁자. ${fmt(t, 2)}초에 질량중심의 위치는 (${fmt(x, 3)}, ${fmt(z, 3)}) m, 회전각은 ${fmt(angle, 1)}°입니다.`}
      fill="var(--study-ink)"
      fontSize="14"
    >
      <text x="12" y="22">
        ← 트럭 가속
      </text>
      <text x="298" y="22" textAnchor="end">
        {fmt(t, 2)}초
      </text>
      <path d="M0 164H310" stroke="var(--study-muted)" strokeWidth="3" />
      {Array.from({ length: 7 }, (_, i) => {
        const px = svgNum(origin + i * 75)
        if (px < 21 || px > 289) return null
        return (
          <g key={i} transform={`translate(${px} 164)`}>
            <path
              d="M0 0V-132"
              stroke="var(--study-grid)"
              strokeDasharray="4 4"
            />
            <path d="M0 0V6" stroke="var(--study-muted)" strokeWidth="2" />
            <text y="24" textAnchor="middle">
              {i / 2} m
            </text>
          </g>
        )
      })}
      <g transform={pose}>
        <path
          d="M-33 -3H33"
          stroke="var(--study-ink)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle
          r="5"
          fill="var(--study-yellow)"
          stroke="var(--study-bg)"
          strokeWidth="2"
        />
        {([-22.5, 22.5] as const).map((dx, i) => (
          <g
            key={dx}
            transform={`translate(${dx} 0)`}
            color={i === 0 ? "var(--study-blue)" : "var(--study-orange)"}
          >
            <path
              d={`M0 0V${foot}`}
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <g
              transform={`translate(0 ${svgNum(foot - 14)}) rotate(${svgNum(angle)})`}
            >
              <circle r="10" fill="currentColor" />
              <text
                y="5"
                fill="var(--study-bg)"
                fontWeight="bold"
                textAnchor="middle"
              >
                {i === 0 ? "A" : "B"}
              </text>
            </g>
          </g>
        ))}
      </g>
    </svg>
  )
}

export function TruckMotion({ mj }: { mj: MainModule }) {
  const [height, setHeight] = useState(0.6)
  const [acceleration, setAcceleration] = useState(2.8)
  const sim = useMjModel(mj, tableXml(height))
  const frames = useMemo(
    () => (sim ? simulateTable(mj, sim, acceleration) : []),
    [mj, sim, acceleration]
  )
  const { step, controls, setStep, reset, playing } = usePlayback(
    Math.max(0, frames.length - 1),
    4 * sampleSeconds
  )
  const f = frames[step]
  return (
    <section
      aria-label="트럭에서 본 탁자의 운동"
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        gap: "0.6rem",
      }}
    >
      <strong>트럭에서 본 탁자의 운동 · ¼배속</strong>
      <div className="mj-row" role="group" aria-label="질량중심 높이">
        높이
        {[0.6, 0.3].map((h) => (
          <button
            key={h}
            type="button"
            aria-pressed={height === h}
            onClick={() => {
              reset()
              setHeight(h)
            }}
          >
            {h} m
          </button>
        ))}
      </div>
      <div className="mj-row" role="group" aria-label="트럭의 왼쪽 가속도">
        가속도 (m/s²)
        {[2, 2.8, 3.3].map((a) => (
          <button
            key={a}
            type="button"
            aria-pressed={acceleration === a}
            onClick={() => {
              reset()
              setAcceleration(a)
            }}
          >
            {a}
          </button>
        ))}
      </div>
      {f && (
        <>
          <TruckView frame={f} height={height} />
          {controls}
          <div
            className="mj-readout"
            role="status"
            aria-live={playing ? "off" : "polite"}
          >
            <strong>
              {fmt(f.t, 2)}초 · 회전각 {fmt(f.angle, 1)}°
            </strong>
            <div>노란 점의 수평 이동 {fmt(f.x, 3)} m</div>
            <div>평균 수직항력</div>
            <div>
              A {fmt(f.a, 0)} N · B {fmt(f.b, 0)} N · 상판 {fmt(f.top, 0)} N
            </div>
          </div>
          <LessonData
            title="시간에 따른 탁자의 운동"
            description="질량중심이 옮겨 간 거리와 회전각을 비교하세요. 힘은 직전 최대 0.10초 동안의 평균입니다."
            rows={frames.map((r) => [r.t, r.x, r.z, r.angle, r.a, r.b, r.top])}
            columns={[
              { label: "시간", unit: "s", digits: 2 },
              { label: "수평 이동", unit: "m", digits: 3 },
              { label: "질량중심 높이", unit: "m", digits: 3 },
              { label: "회전각", unit: "°", digits: 1 },
              { label: "A", unit: "N", digits: 0 },
              { label: "B", unit: "N", digits: 0 },
              { label: "상판", unit: "N", digits: 0 },
            ]}
            step={step}
            onSeek={setStep}
          />
        </>
      )}
    </section>
  )
}
