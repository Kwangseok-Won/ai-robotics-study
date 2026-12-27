"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import {
  corridorXml,
  dockOptions,
  driveCorridor,
  frameInterval,
  type Dock,
} from "./mj-ml-basics-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgNum } from "./svg-number"

const px = (x: number) => svgNum(160 + 64 * x)
const metres = (v: number) => formatValue(v, 2) + " m"

export default function Lab({ mj }: { mj: MainModule }) {
  const [dock, setDock] = useState<Dock>(0)
  const sim = useMjModel(mj, corridorXml)
  const frames = useMemo(
    () => (sim ? driveCorridor(mj, sim, dock) : []),
    [mj, sim, dock]
  )
  const { step, controls, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    frameInterval
  )
  const f = frames[step]
  if (!f) return null
  const distances = [
    ["센서", f.actual, "var(--study-red)"],
    ["직선", f.line, "var(--study-blue)"],
    ["ReLU", f.relu, "var(--study-cyan)"],
    ["상대 위치", f.relative, "var(--study-violet)"],
  ] as const
  return (
    <>
      <div className="mj-row" role="group" aria-label="충전대 위치">
        {dockOptions.map((d) => (
          <button
            type="button"
            key={d}
            aria-pressed={dock === d}
            onClick={() => {
              setStep(step)
              setDock(d)
            }}
          >
            충전대 {d} m
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 320 250"
        role="img"
        aria-label={`위치 ${metres(f.x)}, 충전대 ${metres(dock)}. ${distances.map(([label, v]) => label + " " + metres(v)).join(", ")}`}
      >
        <rect
          x={3}
          y={3}
          width={314}
          height={244}
          rx={10}
          fill="var(--study-bg)"
        />
        <g fontSize={13} fill="var(--study-ink)" textAnchor="middle">
          <text x={18} y={25} textAnchor="start">
            위치 {metres(f.x)}
          </text>
          <text x={301} y={25} textAnchor="end">
            충전대 {metres(dock)}
          </text>
          <path d="M32 60H288" stroke="var(--study-line)" strokeWidth={3} />
          {[-2, -1, 0, 1, 2].map((p) => (
            <g key={p}>
              <line
                x1={px(p)}
                y1={54}
                x2={px(p)}
                y2={69}
                stroke="var(--study-line)"
              />
              <text x={px(p)} y={87}>
                {p}
              </text>
            </g>
          ))}
          <path
            d={`M${px(dock)} 36v36`}
            stroke="var(--study-red)"
            strokeWidth={3}
          />
          <line
            x1={px(f.x)}
            y1={45}
            x2={px(dock)}
            y2={45}
            stroke="var(--study-red)"
            strokeWidth={2}
            strokeDasharray="4 3"
          />
          <rect
            x={px(f.x) - 9}
            y={53}
            width={18}
            height={14}
            rx={3}
            fill="var(--study-orange)"
          />
          <path d="M20 100H300" stroke="var(--study-grid)" />
          {distances.map(([name, value, color], index) => (
            <g
              key={name}
              transform={`translate(0 ${svgNum(121 + index * 34)})`}
            >
              <text x={16} y={5} textAnchor="start">
                {name}
              </text>
              <path
                d="M82 0H242"
                stroke="var(--study-grid)"
                strokeWidth={8}
                strokeLinecap="round"
              />
              <line
                x1={82}
                x2={svgNum(82 + 64 * value)}
                y1={0}
                y2={0}
                stroke={color}
                strokeWidth={8}
              />
              <circle cx={svgNum(82 + 64 * value)} cy={0} r={4} fill={color} />
              <text x={302} y={5} textAnchor="end">
                {metres(value)}
              </text>
            </g>
          ))}
        </g>
      </svg>
      {controls}
      <div className="mj-row" role="group" aria-label="로봇 위치">
        {[-0.5, 0, 0.5, 1].map((x) => {
          const index = Math.round((x + 2) / frameInterval)
          return (
            <button
              type="button"
              key={x}
              aria-pressed={step === index}
              onClick={() => setStep(index)}
            >
              x = {x} m
            </button>
          )
        })}
      </div>
      <div className="mj-readout" role="status">
        <div>
          {formatValue(f.time, 2)}초 · 센서 거리 {metres(f.actual)}
        </div>
        <div>
          ReLU에 위치 {metres(f.x)} 입력 → {metres(f.relu)}
        </div>
        <strong>
          상대 위치 {metres(f.x - dock)} 입력 → {metres(f.relative)}
        </strong>
      </div>
      <LessonData
        title="충전대를 옮긴 뒤에도 같은 거리가 나올까요?"
        description="가로축은 로봇의 위치, 세로축은 센서로 구한 거리입니다. 표에서 한 위치를 골라 두 입력의 결과를 확인합니다."
        rows={frames.map((r) => [r.x, r.actual, r.line, r.relu, r.relative])}
        columns={[
          { label: "위치", unit: "m", digits: 2 },
          { label: "센서 거리", unit: "m", digits: 2 },
          { label: "직선", unit: "m", digits: 2 },
          { label: "ReLU", unit: "m", digits: 2 },
          { label: "상대 위치로 예측", unit: "m", digits: 2 },
        ]}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
