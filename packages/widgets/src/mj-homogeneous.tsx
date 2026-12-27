"use client"

import { useMemo } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import { wristSweep, wristXml } from "./mj-homogeneous-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const screen = (x: number, y: number) => [32 + x * 39, 186 - y * 39] as const
const wrist = screen(3, 1)
const blue = "var(--study-blue)"
const orange = "var(--study-orange)"

export default function WristFrames({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, wristXml)
  const frames = useMemo(() => (sim ? wristSweep(mj, sim) : []), [mj, sim])
  const { step, controls, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    0.25
  )
  const frame = frames[step]
  if (!frame) return null
  const { degrees, px, py, qx, qy } = frame
  const p = screen(px, py)
  const q = screen(qx, qy)
  const status = `손목 ${degrees}° · P (${px.toFixed(3)}, ${py.toFixed(3)}) cm · Q (${qx.toFixed(3)}, ${qy.toFixed(3)}) cm`
  return (
    <>
      {controls}
      <svg
        className="mj-plot"
        viewBox="0 0 300 216"
        role="img"
        aria-label={`월드 좌표계에서 손목을 중심으로 도는 도구의 원점 P와 표식 Q. ${status}`}
        fill="var(--study-ink)"
        fontSize="13"
        textAnchor="middle"
      >
        {[0, 1, 2, 3, 4, 5, 6].map((n) => (
          <g key={n}>
            <line
              {...svgLine(screen(n, 0), screen(n, 4))}
              stroke="var(--study-grid)"
            />
            <text x={screen(n, 0)[0]} y="209">
              {n}
            </text>
            {n <= 4 && (
              <>
                <line
                  {...svgLine(screen(0, n), screen(6, n))}
                  stroke="var(--study-grid)"
                />
                <text x="17" y={screen(0, n)[1] + 4}>
                  {n}
                </text>
              </>
            )}
          </g>
        ))}
        <path d="M32 22V186H276" fill="none" stroke="var(--study-line)" />
        <text x="32" y="15">
          y
        </text>
        <text x="285" y="190">
          x
        </text>
        <text x="85" y="18">
          한 칸 1 cm
        </text>
        <text x="165" y="18" fill={blue}>
          도구 원점 P
        </text>
        <text x="243" y="18" fill={orange}>
          표식 Q
        </text>
        <g strokeDasharray="4 3" strokeWidth="1.7" fill="none">
          <polyline
            points={svgPoints(frames.map((f) => screen(f.px, f.py)))}
            stroke={blue}
          />
          <polyline
            points={svgPoints(frames.map((f) => screen(f.qx, f.qy)))}
            stroke={orange}
          />
        </g>
        <line {...svgLine(wrist, p)} stroke={blue} strokeWidth="4" />
        <line {...svgLine(p, q)} stroke={orange} strokeWidth="4" />
        <circle {...svgCircle(wrist, 5)} />
        <text x="113" y="151">
          손목 B
        </text>
        <circle {...svgCircle(p, 10)} fill={blue} stroke="var(--study-bg)" />
        <circle {...svgCircle(q, 10)} fill={orange} stroke="var(--study-bg)" />
        <text x={svgNum(p[0])} y={svgNum(p[1] + 4)} fill="var(--study-bg)">
          P
        </text>
        <text x={svgNum(q[0])} y={svgNum(q[1] + 4)} fill="var(--study-bg)">
          Q
        </text>
      </svg>
      <div className="mj-readout" role="status">
        {status}
      </div>
      <LessonData
        title="도구 원점 P와 표식 Q의 월드 좌표"
        description="행을 선택하고 두 점 사이의 거리가 계속 1 cm인지 확인하세요."
        columns={[
          { label: "손목", unit: "°", digits: 0 },
          { label: "P의 x", unit: "cm", digits: 3 },
          { label: "P의 y", unit: "cm", digits: 3 },
          { label: "Q의 x", unit: "cm", digits: 3 },
          { label: "Q의 y", unit: "cm", digits: 3 },
        ]}
        rows={frames.map((f) => [f.degrees, f.px, f.py, f.qx, f.qy])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
