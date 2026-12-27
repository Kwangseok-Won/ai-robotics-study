"use client"

import { useMemo } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import { wallSweep, wallXml } from "./mj-tf-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { svgNum } from "./svg-number"

const x = (metres: number) => svgNum(15 + 53 * metres)
export default function TfSensor({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, wallXml)
  const frames = useMemo(() => (sim ? wallSweep(mj, sim) : []), [mj, sim])
  const { step, controls, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    0.4
  )
  const frame = frames[step]
  if (!frame) return null
  const { time, sensor, range, live, stale } = frame
  const status = `${time.toFixed(1)}초 · 현재 거리 ${range.toFixed(2)} m · 현재 거리로 계산한 벽 ${live.toFixed(2)} m · 10초 거리로 계산한 벽 ${stale.toFixed(2)} m`
  return (
    <>
      {controls}
      <svg
        className="mj-plot"
        viewBox="0 0 300 165"
        role="img"
        aria-label={status}
        fontSize="13"
        fill="var(--study-ink)"
      >
        {[0, 1, 2, 3, 4, 5].map((m) => (
          <g key={m}>
            <line
              x1={x(m)}
              x2={x(m)}
              y1={12}
              y2={143}
              stroke={m === 4 ? "var(--study-muted)" : "var(--study-grid)"}
              strokeWidth={m === 4 ? 4 : 1}
            />
            <text x={x(m)} y={158} textAnchor="middle">
              {m}
            </text>
          </g>
        ))}
        <text x="246" y="24">
          x (m)
        </text>
        {[live, stale].map((hit, i) => {
          const y = 50 + i * 65
          const color = i ? "var(--study-orange)" : "var(--study-blue)"
          return (
            <g key={i}>
              <text x={15} y={y - 17} fill={color}>
                {i ? "10초에 잰 거리" : "지금 잰 거리"}
              </text>
              <line
                x1={x(sensor)}
                x2={x(hit)}
                y1={y}
                y2={y}
                stroke={color}
                strokeWidth="3"
              />
              <circle cx={x(sensor)} cy={y} r={5} />
              <circle cx={x(hit)} cy={y} r={7} fill={color} />
            </g>
          )
        })}
      </svg>
      <div className="mj-readout" role="status">
        {status}
      </div>
      <LessonData
        title="로봇이 전진할 때의 거리와 벽 위치"
        description="같은 시각에 잰 센서 위치와 벽까지의 거리를 더해 보세요."
        columns={[
          { label: "시각", unit: "초", digits: 1 },
          { label: "센서 x", unit: "m", digits: 2 },
          { label: "거리", unit: "m", digits: 2 },
          { label: "현재 거리 사용", unit: "m", digits: 2 },
          { label: "10초 거리 사용", unit: "m", digits: 2 },
        ]}
        rows={frames.map((f) => [f.time, f.sensor, f.range, f.live, f.stale])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
