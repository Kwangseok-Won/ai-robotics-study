"use client"

import { useMemo } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import { handEyeXml, mountSweep } from "./mj-hand-eye-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

const screen = ([x, , z]: readonly number[]) =>
  [39 + 1480 * x!, 39 - 1480 * z!] as const
const cm = (p: readonly number[]) =>
  "(" + p.map((v) => (100 * v).toFixed(2)).join(", ") + ") cm"

export default function HandEyeMotion({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, handEyeXml)
  const frames = useMemo(() => (sim ? mountSweep(mj, sim) : []), [mj, sim])
  const { step, controls, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    0.25
  )
  const frame = frames[step]
  if (!frame) return null
  const { degrees, camera, tip, offset } = frame
  const status = `${degrees}° · 월드에서 본 카메라 ${cm(camera)} · 월드에서 본 손끝 ${cm(tip)} · 카메라에서 본 손끝 ${cm(offset)}`
  return (
    <>
      {controls}
      <svg
        className="mj-plot"
        viewBox="0 0 300 218"
        role="img"
        aria-label={status}
        fill="var(--study-ink)"
        fontSize="13"
        textAnchor="middle"
      >
        <path
          d="M39 187H187V39 M39 113H187 M113 39V187"
          stroke="var(--study-grid)"
          fill="none"
        />
        <path d="M39 203V39H206" stroke="var(--study-line)" fill="none" />
        <text x="39" y="21">
          0
        </text>
        <text x="113" y="21">
          5
        </text>
        <text x="187" y="21">
          10
        </text>
        <text x="222" y="43">
          x
        </text>
        <text x="18" y="117">
          −5
        </text>
        <text x="18" y="191">
          −10
        </text>
        <text x="39" y="214">
          z
        </text>
        <text x="248" y="95" fill="var(--study-blue)">
          카메라
        </text>
        <text x="248" y="119" fill="var(--study-orange)">
          손끝
        </text>
        <text x="248" y="165">
          단위 cm
        </text>
        <polyline
          points={svgPoints(frames.map((f) => screen(f.tip)))}
          stroke="var(--study-orange)"
          strokeWidth={2}
          strokeDasharray="4 3"
          fill="none"
        />
        <line
          {...svgLine(screen(camera), screen(tip))}
          stroke="var(--study-muted)"
          strokeWidth={5}
        />
        <circle {...svgCircle(screen(camera), 7)} fill="var(--study-blue)" />
        <circle {...svgCircle(screen(tip), 7)} fill="var(--study-orange)" />
      </svg>
      <div className="mj-readout" role="status">
        {status}
      </div>
      <LessonData
        title="손끝의 위치를 두 기준으로 비교하기"
        description="그림에 생략한 월드 y좌표와 카메라에서 본 손끝의 x좌표를 비교하세요."
        columns={[
          { label: "각도", unit: "°", digits: 0 },
          ...[
            "월드 x",
            "월드 y",
            "월드 z",
            "카메라 기준 x",
            "카메라 기준 y",
            "카메라 기준 z",
          ].map((label) => ({ label, unit: "cm", digits: 2 })),
        ]}
        rows={frames.map((f) => [
          f.degrees,
          ...[...f.tip, ...f.offset].map((v) => 100 * v),
        ])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
