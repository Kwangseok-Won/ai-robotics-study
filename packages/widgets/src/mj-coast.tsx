"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { useMjModel, usePlayback } from "./mj-shared"
import { coast, coasting, type CoastLesson, type Point } from "./mj-coast-model"
import { svgCircle, svgLine, svgPoints } from "./svg-number"
import { formatValue as fmt } from "./sample-data"

export default function Coasting({
  mj,
  lesson: slug,
}: {
  mj: MainModule
  lesson: string
}) {
  const lesson = slug as CoastLesson
  const [braking, setBraking] = useState(true)
  const config = coasting[lesson]
  const sim = useMjModel(mj, config.xml)
  const frames = useMemo(
    () => sim && coast(mj, sim, lesson, braking),
    [mj, sim, lesson, braking]
  )
  const { step, reset, controls } = usePlayback(100, 0.04)
  if (!frames) return null
  const f = frames[step]!
  const center: Point = [150, 133]
  const screen = ([x, y]: Point): Point => [
    150 + (104 * (x - f.origin[0])) / config.extent,
    133 - (104 * (y - f.origin[1])) / config.extent,
  ]
  const end = screen(f.end)
  const second = f.second && screen(f.second)
  const xy = (p: Point) => `(${fmt(p[0], 2)}, ${fmt(p[1], 2)}) ${config.unit}`
  const selected = `${config.label} · ${config.plane} ${xy(f.end)}`
  const link = lesson === "math-basics" || lesson === "homogeneous-transforms"
  return (
    <>
      <strong>같은 시간 동안 어디까지 돌까요?</strong>
      <div className="mj-row" role="group" aria-label="축의 회전 저항">
        {[false, true].map((on) => (
          <button
            type="button"
            key={String(on)}
            aria-pressed={braking === on}
            onClick={() => {
              reset()
              setBraking(on)
            }}
          >
            {on ? "저항 있음" : "저항 없음"}
          </button>
        ))}
      </div>
      {controls}
      <svg
        className="mj-plot"
        viewBox="0 0 300 263"
        role="img"
        aria-label={selected}
        fill="var(--study-ink)"
        fontSize="14"
      >
        <text x="10" y="20">
          {fmt(f.time, 2)} s
        </text>
        <text x="290" y="20" textAnchor="end">
          {fmt((f.angle * 180) / Math.PI, 1)}°
        </text>
        <path d="M20 133H280M150 28V239" stroke="var(--study-grid)" />
        <circle
          cx="150"
          cy="133"
          r="104"
          fill="none"
          stroke="var(--study-grid)"
        />
        <text x="286" y="138" textAnchor="middle">
          {config.plane === "동·북" ? "동" : "x"}
        </text>
        <text x="150" y="20" textAnchor="middle">
          {config.plane === "동·북" ? "북" : config.plane[1]}
        </text>
        <polyline
          points={svgPoints(
            frames.slice(0, step + 1).map((row) => screen(row.end))
          )}
          stroke="var(--study-blue)"
          strokeWidth="3"
          fill="none"
        />
        {second && (
          <>
            <line
              {...svgLine(center, second)}
              stroke="var(--study-orange)"
              strokeWidth="5"
              strokeDasharray="6 4"
            />
            <circle {...svgCircle(second, 7)} fill="var(--study-orange)" />
          </>
        )}
        <line
          {...svgLine(link && second ? second : center, end)}
          stroke="var(--study-blue)"
          strokeWidth="4"
        />
        <circle {...svgCircle(end, 5)} fill="var(--study-blue)" />
        <circle {...svgCircle(center, 4)} />
      </svg>
      <div className="mj-readout">
        <b>{selected}</b>
        <div>각속도 {fmt(f.omega, 3)} rad/s</div>
        {f.area !== null && <div>두 축이 만든 넓이 {fmt(f.area, 3)}</div>}
        {f.speed !== null && <div>순찰 속력 {fmt(f.speed, 2)} m/s</div>}
        {f.reading && (
          <div>
            {lesson === "gaussian-vision"
              ? `밝기 ${fmt(f.reading.light, 3)} · 초당 변화율 ${fmt(f.reading.rate, 3)}`
              : `센서 속도 (${fmt(f.reading.vx, 2)}, ${fmt(f.reading.vy, 2)}) m/s`}
          </div>
        )}
        {link && f.second && <div>중간 표식 {xy(f.second)}</div>}
      </div>
      <small>
        처음에만 각속도를 줍니다. 저항을 켜면 속도에 비례하는 제동 토크가
        작용합니다. 끝에서 각속도가 처음의 절반이 되도록 정했습니다. 그림 중심은
        회전축입니다.
      </small>
    </>
  )
}
