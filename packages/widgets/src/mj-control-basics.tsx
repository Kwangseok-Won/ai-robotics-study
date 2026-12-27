"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { controlPeriod } from "@workspace/kinematics/control-basics"
import { LessonData } from "./lesson-data"
import {
  cartControllers,
  cartXml,
  runCart,
  type CartController,
} from "./mj-control-basics-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgNum } from "./svg-number"

export default function Lab({ mj }: { mj: MainModule }) {
  const [controller, setController] = useState<CartController>("PD")
  const sim = useMjModel(mj, cartXml)
  const frames = useMemo(
    () => (sim ? runCart(mj, sim, controller) : []),
    [mj, sim, controller]
  )
  const { step, controls, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    controlPeriod
  )
  const current = frames[step]
  if (!current) return null
  const { x, p, i, d, speed, force } = current
  const terms = [
    ["P", p, "var(--study-blue)"],
    ["I", i, "var(--study-cyan)"],
    ["D", d, "var(--study-violet)"],
    ["모터", force, "var(--study-orange)"],
  ] as const

  return (
    <>
      <div
        className="mj-row"
        role="group"
        aria-label="왼쪽으로 1 N이 작용하는 수레의 제어기"
      >
        {cartControllers.map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={controller === mode}
            onClick={() => {
              setStep(step)
              setController(mode)
            }}
          >
            {mode}
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 320 236"
        role="img"
        aria-label={`목표 1 m, 위치 ${formatValue(x, 4)} m. ${terms.map(([name, value]) => name + " " + formatValue(value, 3) + " N").join(", ")}`}
      >
        <rect
          x="3"
          y="3"
          width="314"
          height="230"
          rx="10"
          fill="var(--study-bg)"
        />
        <g fontSize={13} textAnchor="middle" fill="var(--study-ink)">
          <text x={18} y={25} textAnchor="start">
            위치 {formatValue(x, 4)} m
          </text>
          <text x={233} y={25} fill="var(--study-red)">
            목표 1 m
          </text>
          <path d="M26 58H296" stroke="var(--study-line)" strokeWidth={3} />
          <path d="M234 32V67" stroke="var(--study-red)" strokeWidth={3} />
          {[0, 0.5, 1, 1.25].map((v) => (
            <text key={v} x={26 + 208 * v} y={83}>
              {v}
            </text>
          ))}
          <rect
            x={svgNum(16 + 208 * x)}
            y={45}
            width={20}
            height={13}
            rx={3}
            fill="var(--study-orange)"
          />
          <path d="M16 96H304 M140 102V223" stroke="var(--study-muted)" />
          {terms.map(([name, value, tone], index) => (
            <g key={name} transform={`translate(0 ${116 + index * 31})`}>
              <text x={17} y={4} textAnchor="start">
                {name}
              </text>
              <line
                x1={140}
                x2={svgNum(140 + 19 * value)}
                y1={0}
                y2={0}
                stroke={tone}
                strokeWidth={8}
              />
              <circle cx={svgNum(140 + 19 * value)} cy={0} r={3} fill={tone} />
              <text x={301} y={4} textAnchor="end">
                {formatValue(value, 3)} N
              </text>
            </g>
          ))}
        </g>
      </svg>
      {controls}
      <div className="mj-row" role="group" aria-label="측정 시각">
        {[0, 1, 3, 10].map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={step === t / controlPeriod}
            onClick={() => setStep(t / controlPeriod)}
          >
            {t}초
          </button>
        ))}
      </div>
      <div className="mj-readout" role="status">
        <div>
          {formatValue(current.time, 2)}초 · 속도 {formatValue(speed, 4)} m/s
        </div>
        <strong>
          모터 힘 {formatValue(force, 4)} N · 알짜힘 {formatValue(force - 1, 4)}{" "}
          N
        </strong>
      </div>
      <LessonData
        title="같은 하중을 어떤 힘으로 버틸까요?"
        description="시간에 따른 위치를 읽고, 표에서 같은 시각의 P, I, D 항과 모터의 힘을 비교합니다."
        rows={frames.map((r) => [r.time, r.x, r.speed, r.p, r.i, r.d, r.force])}
        columns={[
          { label: "시간", unit: "s", digits: 2 },
          { label: "위치", unit: "m", digits: 4 },
          { label: "속도", unit: "m/s", digits: 4 },
          ...["P", "I", "D", "모터 힘"].map((label) => ({
            label,
            unit: "N",
            digits: 4,
          })),
        ]}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
