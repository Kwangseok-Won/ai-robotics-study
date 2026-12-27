"use client"
import { useMemo } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import { pxSweep, pxXml } from "./mj-px100-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { svgNum, svgPoints } from "./svg-number"

export default function PxVelocity({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, pxXml)
  const frames = useMemo(() => (sim ? pxSweep(mj, sim) : []), [mj, sim])
  const { step, controls, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    0.25
  )
  const q = frames[step]
  if (!q) return null
  const point = ({ x, y }: { x: number; y: number }) =>
    [80 + x, 205 - y] as const
  const [x, y] = point(q)
  const status = `허리 ${q.degrees}° · 손끝 (${q.x.toFixed(3)}, ${q.y.toFixed(3)}, ${q.z.toFixed(3)}) mm · 속도 (${q.vx.toFixed(3)}, ${q.vy.toFixed(3)}, ${q.vz.toFixed(3)}) mm/s`
  return (
    <>
      {controls}
      <svg
        className="mj-plot"
        viewBox="0 0 292 242"
        role="img"
        aria-label={`위에서 본 손끝의 궤적과 접선 방향 속도. ${status}`}
        fill="var(--study-ink)"
        fontSize="13"
      >
        <path d="M80 30V205H250" fill="none" stroke="var(--study-line)" />
        <text x="73" y="22">
          y
        </text>
        <text x="256" y="209">
          x
        </text>
        <text x="64" y="223">
          허리
        </text>
        <polyline
          points={svgPoints(frames.map(point))}
          fill="none"
          stroke="var(--study-muted)"
          strokeDasharray="4 3"
          strokeWidth="2"
        />
        <path
          d={`M80 205L${svgNum(x)} ${svgNum(y)}`}
          stroke="var(--study-blue)"
          strokeWidth="4"
        />
        <circle cx="80" cy="205" r="5" />
        <g
          transform={`translate(${svgNum(x)},${svgNum(y)}) rotate(${svgNum((Math.atan2(q.vx, q.vy) * 180) / Math.PI)})`}
          fill="var(--study-orange)"
        >
          <path d="M-2 0V-38H-7L0 -52L7 -38H2V0Z" />
          <circle r="5" />
        </g>
        <text x="199" y="26" fill="var(--study-orange)">
          손끝 속도
        </text>
      </svg>
      <div className="mj-readout" role="status">
        {status}
      </div>
      <LessonData
        title="허리 회전에 따른 손끝 속도"
        description="행을 선택해 속도 화살표와 위치가 직각인지 확인하세요."
        columns={[
          { label: "허리", unit: "°", digits: 0 },
          { label: "x 방향 속도", unit: "mm/s", digits: 3 },
          { label: "y 방향 속도", unit: "mm/s", digits: 3 },
          { label: "x", unit: "mm", digits: 3 },
          { label: "y", unit: "mm", digits: 3 },
        ]}
        rows={frames.map((f) => [f.degrees, f.vx, f.vy, f.x, f.y])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
