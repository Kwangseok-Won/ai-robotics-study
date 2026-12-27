"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import { inspectRoute, radius, warehouseXml } from "./mj-opennav-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { svgCircle, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const red = "var(--study-red)"
const ink = "var(--study-ink)"
const modes = { clear: "카트 없음", blocked: "카트 추가", detour: "우회 경로" }
const columns = [
  ...["경로 거리", "간격", "중심 x", "중심 y"].map((label) => ({
    label,
    unit: "m",
    digits: 2,
  })),
  { label: "접촉 여부", digits: 0 },
]

const project = ([x, y]: [number, number]) =>
  [28 + 30 * x, 222 - 30 * y] as const

export default function Warehouse({ mj }: { mj: MainModule }) {
  const [mode, setMode] = useState<keyof typeof modes>("clear")
  const sim = useMjModel(mj, warehouseXml(mode !== "clear"))
  const trial = useMemo(
    () => sim && inspectRoute(mj, sim, mode === "detour"),
    [mj, sim, mode]
  )
  const { step, controls, setStep, reset } = usePlayback(
    trial ? trial.samples.length - 1 : 0,
    0.05
  )
  if (!trial) return null
  const { length, path, samples, rows, minimum, first } = trial
  const { distance, x, y, contact, clearance } = samples[step]!
  const position = `(${x.toFixed(2)}, ${y.toFixed(2)}) m`
  const status = contact ? "충돌" : "접촉 없음"
  return (
    <>
      <div className="mj-row" role="group" aria-label="창고와 경로 선택">
        {(["clear", "blocked", "detour"] as const).map((key) => (
          <button
            type="button"
            key={key}
            aria-pressed={mode === key}
            onClick={() => {
              setMode(key)
              reset()
            }}
          >
            {modes[key]}
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 352 250"
        role="img"
        aria-label={`${modes[mode]} · ${length} m 경로. 로봇 중심 ${position}, ${status}.`}
      >
        <rect
          x="28"
          y="12"
          width="300"
          height="210"
          fill="var(--study-panel)"
        />
        <g fill={ink} fontSize="13" textAnchor="middle">
          {Array.from({ length: 11 }, (_, i) => (
            <g key={i}>
              <path d={`M${28 + 30 * i} 12v210`} stroke="var(--study-grid)" />
              <text x={28 + 30 * i} y="240">
                {i}
              </text>
            </g>
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i}>
              <path d={`M28 ${222 - 30 * i}h300`} stroke="var(--study-grid)" />
              <text x="14" y={226 - 30 * i}>
                {i}
              </text>
            </g>
          ))}
          <rect
            x="148"
            y="72"
            width="60"
            height="90"
            fill="var(--study-blue-soft)"
            stroke={blue}
          />
          <text x="178" y="122" fontSize="15">
            선반
          </text>
          {mode !== "clear" && (
            <rect
              x="148"
              y="42"
              width="30"
              height="30"
              fill="color-mix(in srgb, var(--study-orange) 47%, var(--study-bg))"
              stroke="var(--study-orange)"
            />
          )}
          <text x="73" y="111">
            출발
          </text>
          <text x="283" y="111">
            도착
          </text>
        </g>
        <polyline
          points={svgPoints(path.map(project))}
          fill="none"
          stroke="var(--study-green)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {samples.map(
          (s, i) =>
            s.contact && (
              <circle
                key={i}
                {...svgCircle(project([s.x, s.y]), 2.5)}
                fill={red}
              />
            )
        )}
        {path.map((point, i) => (
          <circle
            key={i}
            {...svgCircle(project(point), 2.5)}
            stroke={ink}
            fill="var(--study-bg)"
          />
        ))}
        <circle
          {...svgCircle(project([x, y]), 30 * radius)}
          fill={contact ? red : blue}
          stroke={ink}
        />
        <circle {...svgCircle(project([x, y]), 2)} fill="var(--study-bg)" />
      </svg>
      <div>
        한 칸은 1 m입니다. {mode !== "clear" && "주황색 칸이 카트입니다. "}
        {first >= 0 && "빨간 구간에서 로봇이 카트와 겹치거나 닿습니다."}
      </div>
      <div className="mj-readout">
        <strong>
          경로 {length} m · 최소 간격 {minimum.toFixed(2)} m
        </strong>
        <div>
          검사 위치 {distance.toFixed(2)} m · 중심 {position}
        </div>
        <div>
          현재 간격 {clearance.toFixed(2)} m ·{" "}
          <strong style={{ color: contact ? red : blue }}>{status}</strong>
        </div>
      </div>
      {first >= 0 && (
        <div className="mj-row">
          <button type="button" onClick={() => setStep(first)}>
            첫 충돌 보기
          </button>
          출발점에서 {samples[first]!.distance.toFixed(2)} m
        </div>
      )}
      {controls}
      <LessonData
        title="경로를 따라가면 어느 지점에서 간격이 가장 작을까요?"
        description="로봇 표면과 가장 가까운 장애물 사이의 간격입니다. 닿거나 겹치면 간격은 0 m입니다. 전체 표의 접촉 여부는 접촉하면 1, 떨어져 있으면 0입니다."
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
        highlight="min"
      />
    </>
  )
}
