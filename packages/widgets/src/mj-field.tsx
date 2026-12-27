"use client"

import { useId, useMemo } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { fieldXml, scanField } from "./mj-field-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { LessonData } from "./lesson-data"
import { formatValue as fmt } from "./sample-data"
import { arrow, svgId } from "./friction-shared"
import { svgNum as n } from "./svg-number"

export default function FieldScan({
  mj,
  lesson,
}: {
  mj: MainModule
  lesson: string
}) {
  const halo = svgId(useId(), "field")
  const camera = lesson === "gaussian-vision"
  const sim = useMjModel(mj, fieldXml(camera ? 1 : 0))
  const frames = useMemo(() => (sim ? scanField(mj, sim) : []), [mj, sim])
  const { controls, step, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    Math.PI / 36
  )
  const f = frames[step]
  if (!f) return null
  const cx = 160,
    cy = 144,
    r = 91
  const x = n(cx + (f.x - (camera ? 1 : 0)) * r),
    y = n(cy - f.y * r)
  const dir = arrow([x, y], [x + 48 * f.vx, y - 48 * f.vy], 11)!
  return (
    <>
      {controls}
      <div className="mj-row" role="group" aria-label="센서 회전각">
        {[0, 90, 180, 270].map((q) => (
          <button
            type="button"
            key={q}
            aria-pressed={q === f.degrees}
            onClick={() => setStep(q / 5)}
          >
            {q}°
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 320 278"
        role="img"
        aria-label={`회전각 ${f.degrees}°. 위치 (${fmt(f.x)}, ${fmt(f.y)}) m. 속도 (${fmt(f.vx)}, ${fmt(f.vy)}) m/s`}
      >
        <rect
          x="4"
          y="6"
          width="312"
          height="266"
          rx="9"
          fill={camera ? "var(--mj-field-floor-bg)" : "var(--study-bg)"}
        />
        {camera && (
          <>
            <defs>
              <radialGradient
                id={halo}
                gradientUnits="userSpaceOnUse"
                cx={cx - r}
                cy={cy}
                r={3.2 * r}
              >
                {Array.from({ length: 41 }, (_, i) => (
                  <stop
                    key={i}
                    offset={i / 40}
                    stopColor="var(--mj-field-peak-bg)"
                    stopOpacity={n(0.9 * Math.exp(-((0.08 * i) ** 2) / 2))}
                  />
                ))}
              </radialGradient>
            </defs>
            <rect
              x="4"
              y="6"
              width="312"
              height="266"
              rx="9"
              fill={`url(#${halo})`}
            />
          </>
        )}
        <g
          fill="var(--study-ink)"
          fontSize="13"
          paintOrder="stroke"
          stroke="var(--study-bg)"
          strokeWidth="3"
          strokeLinejoin="round"
        >
          <text x="16" y="29">
            {f.degrees}°
          </text>
          <text x="298" y="29" textAnchor="end">
            반지름 1 m
          </text>
          <text x="160" y="261" textAnchor="middle">
            청록 화살표 · 센서 속도
          </text>
        </g>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="var(--study-line)"
          strokeDasharray="3 4"
        />
        <line
          x1={cx}
          y1={cy}
          x2={x}
          y2={y}
          stroke="var(--study-blue)"
          strokeWidth={5}
        />
        <circle cx={cx} cy={cy} r={6} fill="var(--study-ink)" />
        <line {...dir.line} stroke="var(--study-cyan)" strokeWidth="4" />
        <polygon points={dir.head} fill="var(--study-cyan)" />
        <circle
          cx={x}
          cy={y}
          r="7"
          fill="var(--study-orange)"
          stroke="var(--study-bg)"
          strokeWidth="2"
        />
      </svg>
      <div role="status" className="mj-readout">
        <div>
          위치 ({fmt(f.x)}, {fmt(f.y)}) m
        </div>
        <div>
          속도 ({fmt(f.vx)}, {fmt(f.vy)}) m/s
        </div>
        {camera ? (
          <strong>
            밝기 {fmt(f.light, 4)} · 초당 변화 {fmt(f.rate, 4)}
          </strong>
        ) : (
          <strong>
            속력 {fmt(Math.hypot(f.vx, f.vy))} m/s · 반지름과 속도의 내적{" "}
            {fmt(f.x * f.vx + f.y * f.vy)} m²/s
          </strong>
        )}
      </div>
      <LessonData
        title={
          camera
            ? "어디에서 밝기가 가장 빨리 증가할까요?"
            : "어디에서 북쪽 속도가 가장 클까요?"
        }
        description="한 칸에 5°씩 회전합니다. 표에서 각도를 고르면 그 위치와 속도가 보입니다."
        rows={frames.map((a) => [
          a.degrees,
          ...(camera ? [a.rate, a.light] : [a.vy, a.vx]),
          a.x,
          a.y,
        ])}
        columns={[
          { label: "회전각", unit: "°", digits: 0 },
          ...(camera
            ? [
                { label: "초당 밝기 변화", digits: 4 },
                { label: "밝기", digits: 4 },
              ]
            : [
                { label: "북쪽 속도", unit: "m/s" },
                { label: "동쪽 속도", unit: "m/s" },
              ]),
          { label: "동쪽 좌표", unit: "m" },
          { label: "북쪽 좌표", unit: "m" },
        ]}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
