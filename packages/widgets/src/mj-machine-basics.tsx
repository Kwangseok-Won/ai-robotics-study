"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { gearRatios } from "@workspace/kinematics/machine-basics"

import { LessonData } from "./lesson-data"
import { lastMs, liftXml, runLift } from "./mj-machine-basics-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue as fmt } from "./sample-data"
import { svgNum } from "./svg-number"

export default function Lab({ mj }: { mj: MainModule }) {
  const [ratio, setRatio] = useState(4)
  const sim = useMjModel(mj, liftXml)
  const frames = useMemo(
    () => (sim ? runLift(mj, sim, ratio) : []),
    [mj, sim, ratio]
  )
  const { step, controls, setStep } = usePlayback(lastMs, 0.05)
  const frame = frames[step]
  if (!frame) return null
  const y = svgNum(174 - 15 * frame.rise)
  const label = `${step} ms에 상자가 ${fmt(frame.rise, 3)} mm 올라갔습니다. 위로 당기는 힘은 ${fmt(frame.force, 2)} N입니다.`
  return (
    <>
      <div className="mj-row" role="group" aria-label="실험할 감속비">
        {gearRatios.map((g) => (
          <button
            type="button"
            key={g}
            aria-pressed={g === ratio}
            onClick={() => {
              setRatio(g)
              setStep(step)
            }}
          >
            감속비 {g}
          </button>
        ))}
        <button type="button" onClick={() => setStep(lastMs)}>
          60 ms
        </button>
      </div>
      {controls}
      <svg
        className="mj-plot"
        viewBox="0 0 320 212"
        role="img"
        aria-label={label}
        fontSize="13"
        fill="var(--study-ink)"
      >
        <rect
          x="2"
          y="2"
          width="316"
          height="208"
          rx="9"
          fill="var(--study-bg)"
        />
        <text x="18" y="25">
          상승 거리 (mm)
        </text>
        <text x="295" y="25" textAnchor="end">
          {step} ms
        </text>
        {[0, 2, 4, 6, 8].map((mm) => (
          <g key={mm} transform={`translate(0 ${174 - 15 * mm})`}>
            <text x="28" y="4" textAnchor="end">
              {mm}
            </text>
            <path
              d="M36 0H126"
              stroke="var(--study-grid)"
              strokeDasharray="3 3"
            />
          </g>
        ))}
        <line
          x1="84"
          y1="33"
          x2="84"
          y2={svgNum(y - 15)}
          stroke="var(--study-cyan)"
          strokeWidth="2"
        />
        <g transform={`translate(84 ${y})`}>
          <rect
            x="-27"
            y="-15"
            width="54"
            height="30"
            rx="3"
            fill="var(--study-orange)"
          />
          <text x="0" y="5" textAnchor="middle" fill="var(--study-bg)">
            2 kg
          </text>
          <path d="M-27 -4l-18 4 18 4Z" fill="var(--study-orange)" />
        </g>
        <text x="152" y="60">
          ↑ 장력 {fmt(frame.force, 2)} N
        </text>
        <rect
          x="152"
          y="70"
          width={svgNum(7 * frame.force)}
          height="12"
          rx="3"
          fill="var(--study-cyan)"
        />
        <text x="152" y="114">
          ↓ 무게 19.62 N
        </text>
        <rect
          x="152"
          y="124"
          width="137.34"
          height="12"
          rx="3"
          fill="var(--study-red)"
        />
        <text x="152" y="168">
          {frame.acceleration < -0.001
            ? "장력이 작아 느려집니다"
            : "속도가 일정합니다"}
        </text>
      </svg>
      <div className="mj-readout" role="status">
        <div>
          {step} ms · 상승 거리 {fmt(frame.rise, 3)} mm
        </div>
        <strong>
          속도 {fmt(frame.speed, 4)} m/s · 가속도 {fmt(frame.acceleration, 2)}{" "}
          m/s²
        </strong>
      </div>
      <LessonData
        title="상자가 올라가는 속도는 언제 줄어들까요?"
        description="시간을 고르면 해당 순간의 위치와 힘이 보입니다. 감속비를 바꿔 같은 순간을 비교합니다."
        columns={[
          { label: "시간", unit: "ms", digits: 0 },
          { label: "속도", unit: "m/s", digits: 4 },
          { label: "상승 거리", unit: "mm", digits: 3 },
          { label: "장력", unit: "N", digits: 2 },
          { label: "가속도", unit: "m/s²", digits: 2 },
        ]}
        rows={frames.map((f) => [
          f.ms,
          f.speed,
          f.rise,
          f.force,
          f.acceleration,
        ])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
