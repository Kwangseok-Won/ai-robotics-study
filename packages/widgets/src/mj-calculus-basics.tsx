"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import { calculusXml, compareEuler } from "./mj-calculus-basics-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue as fmt } from "./sample-data"
import { svgNum } from "./svg-number"

const along = (x: number) => svgNum(24 + (x + 0.5) * 112)

export default function CalculusSimulation({ mj }: { mj: MainModule }) {
  const [steps, setSteps] = useState(4)
  const sim = useMjModel(mj, calculusXml(steps))
  const frames = useMemo(() => (sim ? compareEuler(mj, sim) : []), [mj, sim])
  const { controls, step, setStep } = usePlayback(steps, 2 / steps)
  const frame = frames[step]
  if (!frame) return null
  const lanes = [
    { name: "명시적 오일러", x: frame.eulerX, color: "var(--study-orange)" },
    { name: "정확한 위치", x: frame.x, color: "var(--study-ink)" },
    { name: "MuJoCo", x: frame.mjX, color: "var(--study-cyan)" },
  ]
  return (
    <>
      {controls}
      <div className="mj-row" role="group" aria-label="2초를 나눌 구간 수">
        {[4, 8, 16].map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={steps === n}
            onClick={() => {
              setStep(0)
              setSteps(n)
            }}
          >
            {n}구간
          </button>
        ))}
        <button type="button" onClick={() => setStep(steps / 2)}>
          1초
        </button>
        <button type="button" onClick={() => setStep(steps)}>
          2초
        </button>
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 328 222"
        role="img"
        aria-label={lanes
          .map((l) => l.name + " " + fmt(l.x, 3) + " m")
          .join(", ")}
      >
        <rect width="328" height="222" rx="10" fill="var(--study-bg)" />
        {[-0.5, 0, 0.5, 1, 1.5, 2].map((x) => (
          <g key={x} transform={`translate(${along(x)} 0)`}>
            <path
              d="M0 36V58 M0 98V120 M0 160V182"
              stroke="var(--study-grid)"
            />
            <text
              y="207"
              textAnchor="middle"
              fontSize="13"
              fill="var(--study-muted)"
            >
              {x}
            </text>
          </g>
        ))}
        {lanes.map(({ name, x, color }, i) => (
          <g key={name} transform={`translate(0 ${i * 62})`} fill={color}>
            <text x="16" y="23" fontSize="14">
              {name}
            </text>
            <text x="312" y="23" fontSize="14" textAnchor="end">
              {fmt(x)} m
            </text>
            <path d="M24 47H304" stroke="var(--study-muted)" strokeWidth="2" />
            <rect x={along(x) - 10} y="38" width="20" height="18" rx="4" />
            <path
              d={`M${along(x)} 38v18`}
              stroke="var(--study-bg)"
              strokeWidth="2"
            />
          </g>
        ))}
      </svg>
      <div role="status" className="mj-readout">
        {fmt(frame.t)} s · MuJoCo 속도 {fmt(frame.mjV, 2)} m/s
      </div>
      <LessonData
        title="같은 속도로 다른 위치에 도착하는 이유"
        description="같은 시각의 위치 세 개와 두 방법으로 구한 속도를 비교하세요."
        rows={frames.map((f) => [f.t, f.mjX, f.x, f.eulerX, f.mjV, f.eulerV])}
        columns={[
          { label: "시각", unit: "s", digits: 3 },
          { label: "MuJoCo", unit: "m", digits: 6 },
          { label: "정확한 위치", unit: "m", digits: 6 },
          { label: "명시적 오일러", unit: "m", digits: 6 },
          { label: "MuJoCo 속도", unit: "m/s" },
          { label: "명시적 오일러 속도", unit: "m/s" },
        ]}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
