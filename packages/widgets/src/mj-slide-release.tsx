"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import { useMjModel, usePlayback } from "./mj-shared"
import { releaseFrames, releaseXml, type Rail } from "./mj-slide-release-model"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

const plan = (x: number, y: number) => [44 + 84 * x, 215 - 84 * y] as const
const blue = "var(--study-blue)",
  orange = "var(--study-orange)"
const origin = plan(0, 0)

export function SlideRelease({ mj, rail }: { mj: MainModule; rail: Rail }) {
  const sim = useMjModel(mj, releaseXml(rail))
  const [speed, setSpeed] = useState(30)
  const frames = useMemo(
    () => (sim ? releaseFrames(mj, sim, speed) : []),
    [mj, sim, speed]
  )
  const { step, controls, reset, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    0.06
  )
  const point = frames[step]
  if (!point) return null
  const path = frames.slice(0, step + 1)
  const a = plan(point.fixedX, point.fixedY),
    b = plan(point.x, point.y)
  const tilted = rail === "inclined"
  const description = tilted ? "극각 30°에 ρ = 4 m" : "높이 1.5 m에 r = 2 m"
  return (
    <div role="group" aria-label="길이 고정과 잠금 해제">
      <strong>회전 중에 직동 joint를 풀면 어떻게 될까요?</strong>
      <p>
        이 비교는 {description}에서 따로 출발합니다. 위에서 보면 두 팔 끝 모두
        오른쪽 2 m에 있습니다. 모터를 끈 뒤 1초를 세 배 느리게 봅니다.
      </p>
      <div className="mj-row">
        처음 각속도
        {[30, 60].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={speed === value}
            onClick={() => {
              reset()
              setSpeed(value)
            }}
          >
            {value}°/s
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 300 261"
        role="img"
        aria-label={`위에서 본 두 경로. 고정한 쪽의 반지름은 2 m, 풀어 준 쪽은 ${point.radius.toFixed(3)} m입니다.`}
      >
        <g stroke="var(--study-grid)" fill="none">
          <path d="M44 47H261 M44 131H261 M128 24V215 M212 24V215" />
          <path d="M44 24V215H261" stroke="var(--study-line)" />
          <path
            d="M212 215A168 168 0 0 0 44 47"
            strokeDasharray="4 4"
            fill="none"
          />
        </g>
        <g fontSize="14" fill="var(--study-ink)">
          <text x="12" y="17">
            y (m)
          </text>
          <text x="253" y="236">
            x (m)
          </text>
          <text x="24" y="52">
            2
          </text>
          <text x="24" y="136">
            1
          </text>
          <text x="24" y="220">
            0
          </text>
          <text x="124" y="236">
            1
          </text>
          <text x="208" y="236">
            2
          </text>
          <text x="221" y="209">
            출발
          </text>
        </g>
        <line
          {...svgLine(origin, a)}
          stroke={blue}
          strokeWidth="2"
          strokeDasharray="5 4"
        />
        <line {...svgLine(origin, b)} stroke={orange} strokeWidth="2" />
        <polyline
          points={svgPoints(path.map((p) => plan(p.fixedX, p.fixedY)))}
          fill="none"
          stroke={blue}
          strokeWidth="3"
        />
        <polyline
          points={svgPoints(path.map((p) => plan(p.x, p.y)))}
          fill="none"
          stroke={orange}
          strokeWidth="3"
        />
        <circle {...svgCircle(origin, 4)} fill="var(--study-ink)" />
        <circle
          {...svgCircle(a, 8)}
          stroke={blue}
          fill="var(--study-bg)"
          strokeWidth="3"
        />
        <circle {...svgCircle(b, 5)} fill={orange} />
        <circle
          cx="67"
          cy="251"
          r="6"
          stroke={blue}
          fill="none"
          strokeWidth="2"
        />
        <text x="81" y="256" fill={blue} fontSize="14">
          길이 고정
        </text>
        <circle cx="168" cy="251" r="5" fill={orange} />
        <text x="182" y="256" fill={orange} fontSize="14">
          잠금 해제
        </text>
      </svg>
      <div className="mj-readout">
        <div>
          {point.time.toFixed(2)}초 · 길이 고정 {speed}°/s
        </div>
        <div>
          잠금 해제 <strong>{point.rate.toFixed(2)}°/s</strong>
        </div>
        <div>
          수평 반지름 {point.radius.toFixed(3)} m · 높이 {point.z.toFixed(3)} m
        </div>
        <div>레일을 따라 늘어난 길이 {point.extension.toFixed(3)} m</div>
      </div>
      {controls}
      <LessonData
        title="잠금을 푼 뒤 각속도가 어떻게 변할까요?"
        description="가로축은 모터를 끈 뒤 흐른 시간입니다. 파란 고리는 처음 각속도를 유지합니다. 표는 주황색 점의 기록입니다."
        columns={[
          { label: "시간", unit: "초", digits: 2 },
          { label: "각속도", unit: "°/s", digits: 2 },
          { label: "수평 반지름", unit: "m", digits: 3 },
          { label: "높이", unit: "m", digits: 3 },
          { label: "늘어난 길이", unit: "m", digits: 3 },
        ]}
        rows={frames.map((p) => [p.time, p.rate, p.radius, p.z, p.extension])}
        step={step}
        onSeek={setStep}
      />
    </div>
  )
}
