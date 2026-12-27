"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import {
  FRAME,
  measure,
  sensorXml,
  type Heading,
  type Speed,
} from "./mj-directional-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue as fmt } from "./sample-data"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

const directions = {
  example: "(3, 4)",
  tangent: "접선",
  up: "최대 증가",
} as const
type Trial = ReturnType<typeof measure>

// Keep a common time axis so steeper traces are visible at higher speed.
const point = (seconds: number, value: number) =>
  [38 + 264 * seconds, 173 - 20 * (value - 23)] as const

function Trace({ frames, step }: { frames: Trial["frames"]; step: number }) {
  const first = frames[0]!,
    last = frames.at(-1)!,
    current = frames[step]!
  const time = current.seconds
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 330 220"
      role="img"
      aria-label={`${fmt(time, 2)}초. 센서 온도 ${fmt(current.reading)} °C, 선형 예측 ${fmt(current.estimate)} °C`}
      fontSize="13"
      fill="var(--study-ink)"
    >
      <text x="12" y="19">
        온도 (°C)
      </text>
      <text x="310" y="19" textAnchor="end">
        이동 거리 {fmt(current.distance, 2)} m
      </text>
      {[23, 25, 27, 29].map((value) => (
        <g key={value}>
          <line
            {...svgLine(point(0, value), point(1, value))}
            stroke="var(--study-grid)"
          />
          <text x="27" y={point(0, value)[1] + 4} textAnchor="end">
            {value}
          </text>
        </g>
      ))}
      {[0, 0.2, 0.5, 1].map((t) => (
        <g key={t}>
          <line
            {...svgLine(point(t, 23), point(t, 30))}
            stroke="var(--study-grid)"
          />
          <text x={point(t, 23)[0]} y="192" textAnchor="middle">
            {t}
          </text>
        </g>
      ))}
      <text x="170" y="212" textAnchor="middle">
        시간 (초)
      </text>
      <line
        {...svgLine(
          point(first.seconds, first.estimate),
          point(last.seconds, last.estimate)
        )}
        stroke="color-mix(in srgb, var(--study-orange) 77%, var(--study-ink))"
        strokeWidth="2.5"
        strokeDasharray="5 4"
      />
      <polyline
        points={svgPoints(
          frames.slice(0, step + 1).map((f) => point(f.seconds, f.reading))
        )}
        fill="none"
        stroke="var(--study-blue)"
        strokeWidth="3"
      />
      <line
        {...svgLine(point(time, 23), point(time, current.reading))}
        stroke="var(--study-muted)"
        strokeDasharray="2 3"
      />
      <circle
        {...svgCircle(point(time, current.estimate), 6)}
        fill="var(--study-bg)"
        stroke="color-mix(in srgb, var(--study-orange) 77%, var(--study-ink))"
        strokeWidth="2"
      />
      <circle
        {...svgCircle(point(time, current.reading), 4.5)}
        fill="var(--study-blue)"
      />
    </svg>
  )
}

export default function MovingProbe({ mj }: { mj: MainModule }) {
  const [heading, setHeading] = useState<Heading>("example")
  const [speed, setSpeed] = useState<Speed>(1)
  const sim = useMjModel(mj, sensorXml)
  const trial = useMemo(
    () => sim && measure(mj, sim, heading, speed),
    [mj, sim, heading, speed]
  )
  const last = trial ? trial.frames.length - 1 : 0
  const { step, setStep, controls, reset } = usePlayback(last, FRAME * 5)
  if (!trial) return null
  const current = trial.frames[step]!
  return (
    <>
      <div className="mj-row" role="group" aria-label="이동 방향">
        <span>방향</span>
        {(Object.keys(directions) as Heading[]).map((key) => (
          <button
            type="button"
            key={key}
            aria-pressed={heading === key}
            onClick={() => {
              setHeading(key)
              reset()
            }}
          >
            {directions[key]}
          </button>
        ))}
      </div>
      <div className="mj-row" role="group" aria-label="속력">
        <span>속력</span>
        {([1, 2, 5] as const).map((v) => (
          <button
            type="button"
            key={v}
            aria-pressed={speed === v}
            onClick={() => {
              setSpeed(v)
              reset()
            }}
          >
            {v} m/s
          </button>
        ))}
      </div>
      <div>
        출발점의 온도 변화율
        <br />
        {fmt(trial.derivative)} °C/m × {speed} m/s ={" "}
        <strong>{fmt(trial.initialRate)} °C/s</strong>
      </div>
      <Trace frames={trial.frames} step={step} />
      <div>
        파란 실선은 센서 온도입니다. 갈색 점선은 출발점의 변화율로 예측한
        온도입니다. 재생은 실제보다 5배 느립니다.
      </div>
      {controls}
      <div className="mj-row">
        <button type="button" onClick={() => setStep(0.1 / FRAME)}>
          0.1초 지점
        </button>
        <button type="button" onClick={() => setStep(last)}>
          1 m 지점
        </button>
      </div>
      <div className="mj-readout" role="status">
        <div>
          {fmt(current.seconds, 2)}초 · 위치 ({fmt(current.position[0])},{" "}
          {fmt(current.position[1])}) m
        </div>
        <div>
          <strong>센서 온도 {fmt(current.reading)} °C</strong>
        </div>
        <div>
          선형 예측 {fmt(current.estimate)} °C · 차이{" "}
          {fmt(current.reading - current.estimate)} °C
        </div>
      </div>
    </>
  )
}
