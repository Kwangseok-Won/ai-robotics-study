"use client"

import { useMemo } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import { dhSweep, dhXml } from "./mj-dh-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

const screen = (x: number, z: number) =>
  [150 + 92 * (x - 2), 132 - 92 * z] as const

export default function DhSensors({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, dhXml)
  const frames = useMemo(() => (sim ? dhSweep(mj, sim) : []), [mj, sim])
  const { step, controls, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    0.25
  )
  const frame = frames[step]
  if (!frame) return null
  const { phi, ox, oz, x, y, z } = frame
  const o = screen(ox, oz)
  const m = screen(x, z)
  const status = `φ ${phi}° · M (${x.toFixed(3)}, ${y.toFixed(3)}, ${z.toFixed(3)}) cm`
  return (
    <>
      {controls}
      <svg
        className="mj-plot"
        viewBox="0 0 300 182"
        role="img"
        aria-label={`x와 z로 읽는 표식의 반원 궤적. ${status}`}
        fill="var(--study-ink)"
        fontSize="14"
        textAnchor="middle"
      >
        <path
          d="M28 25V132H276M28 40H261M150 40V132"
          fill="none"
          stroke="var(--study-grid)"
        />
        <text x="26" y="17">
          z
        </text>
        <text x="284" y="136">
          x
        </text>
        <text x="14" y="45">
          1
        </text>
        <text x="14" y="136">
          0
        </text>
        {[1, 2, 3].map((t) => (
          <text key={t} x={screen(t, 0)[0]} y="162">
            {t}
          </text>
        ))}
        <text x="250" y="20">
          단위 cm
        </text>
        <polyline
          points={svgPoints(frames.map((f) => screen(f.x, f.z)))}
          fill="none"
          stroke="var(--study-blue)"
          strokeWidth="2"
          strokeDasharray="5 3"
        />
        <line {...svgLine(o, m)} stroke="var(--study-blue)" strokeWidth="4" />
        <circle {...svgCircle(o, 11)} fill="var(--study-blue)" />
        <text x={o[0]} y={o[1] + 5} fill="var(--study-bg)">
          O
        </text>
        <circle {...svgCircle(m, 11)} fill="var(--study-orange)" />
        <text x={m[0]} y={m[1] + 5} fill="var(--study-bg)">
          M
        </text>
      </svg>
      <div className="mj-readout" role="status">
        {status}
      </div>
      <LessonData
        title="회전각에 따른 원점과 표식의 위치"
        description="원점 O의 세 좌표와 표식 M의 y좌표는 변하지 않습니다."
        columns={[
          { label: "회전각", unit: "°", digits: 0 },
          ...["O의 x", "O의 y", "O의 z", "M의 x", "M의 y", "M의 z"].map(
            (label) => ({ label, unit: "cm", digits: 3 })
          ),
        ]}
        rows={frames.map((f) => [f.phi, f.ox, f.oy, f.oz, f.x, f.y, f.z])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
