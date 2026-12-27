"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import { arrow } from "./friction-shared"
import { LessonData } from "./lesson-data"
import {
  BALL,
  GOAL,
  LAST,
  SAMPLE_SECONDS,
  SIDE,
  START,
  WALLS,
  ballRow,
  roomXml,
  rollBall,
  type MapKind,
  type Sample,
} from "./mj-harmonic-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const green = "var(--study-green)"
const ink = "var(--study-ink)"
const wall = "var(--study-muted)"
const kinds: { value: MapKind; label: string }[] = [
  { value: "pull", label: "당김과 밀침" },
  { value: "mean", label: "이웃 평균" },
]
const masses = [1, 2, 4]
const columns = [
  { label: "시간", unit: "초", digits: 1 },
  { label: "목표까지", unit: "m", digits: 2 },
  { label: "속력", unit: "m/s", digits: 2 },
  { label: "힘의 크기", unit: "N", digits: 2 },
  { label: "굴러간 길이", unit: "m", digits: 2 },
]
/** Pixels per metre and per newton. */
const SCALE = 34
const NEWTON = 14
const EDGE = (360 - SCALE * SIDE) / 2

const text = (value: number, digits = 2) =>
  formatValue(value, digits).replace("-", "−")
const at = (x: number, y: number) =>
  [EDGE + SCALE * x, 360 - EDGE - SCALE * y] as [number, number]

function Picture({
  samples,
  step,
  label,
}: {
  samples: Sample[]
  step: number
  label: string
}) {
  const now = samples[step]!
  const here = at(now.x, now.y)
  const goal = at(...GOAL)
  const start = at(...START)
  const force = arrow(
    here,
    [here[0] + NEWTON * now.fx, here[1] - NEWTON * now.fy],
    9
  )
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 360 360"
      role="img"
      aria-label={label}
      fontSize="14"
      fill={ink}
    >
      {WALLS.map(([x, y, w, h], i) => {
        const [left, top] = at(x - w, y + h)
        return (
          <rect
            key={i}
            x={svgNum(left)}
            y={svgNum(top)}
            width={svgNum(2 * w * SCALE)}
            height={svgNum(2 * h * SCALE)}
            fill={wall}
          />
        )
      })}
      <circle
        cx={svgNum(goal[0])}
        cy={svgNum(goal[1])}
        r="8"
        fill="none"
        stroke={green}
        strokeWidth="3"
      />
      <text x={svgNum(goal[0])} y={svgNum(goal[1] - 14)} textAnchor="middle">
        목표
      </text>
      <circle
        cx={svgNum(start[0])}
        cy={svgNum(start[1])}
        r="3"
        fill="none"
        stroke={ink}
        strokeWidth="1.5"
      />
      <text x={svgNum(start[0])} y={svgNum(start[1] + 20)} textAnchor="middle">
        출발
      </text>
      <polyline
        points={svgPoints(
          samples.slice(0, step + 1).map(({ x, y }) => at(x, y))
        )}
        fill="none"
        stroke={blue}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle
        cx={svgNum(here[0])}
        cy={svgNum(here[1])}
        r={svgNum(Math.max(5, BALL * SCALE))}
        fill={blue}
        stroke="var(--study-bg)"
        strokeWidth="1.5"
      />
      {force && (
        <g fill={orange} stroke={orange}>
          <line {...force.line} strokeWidth="3.5" />
          <polygon points={force.head} stroke="none" />
        </g>
      )}
    </svg>
  )
}

export default function BallOnTheMap({ mj }: { mj: MainModule }) {
  const [kind, setKind] = useState<MapKind>("pull")
  const [mass, setMass] = useState(1)
  const sim = useMjModel(mj, roomXml)
  const { step, reset, controls, setStep } = usePlayback(LAST, 0.05)
  const samples = useMemo(
    () => sim && rollBall(mj, sim, kind, mass),
    [mj, sim, kind, mass]
  )
  const rows = useMemo(() => samples?.map(ballRow) ?? [], [samples])
  if (!samples) return null
  const now = samples[step]!
  const size = Math.sqrt(now.fx * now.fx + now.fy * now.fy)
  const state =
    now.away < 0.05 && now.speed < 0.02
      ? "목표에 도착"
      : now.speed < 0.002 && step > 0
        ? "목표 밖에서 멈춤"
        : "움직이는 중"
  return (
    <>
      <div className="mj-row" role="group" aria-label="힘을 정하는 지도">
        지도
        {kinds.map(({ value, label }) => (
          <button
            type="button"
            key={value}
            aria-pressed={kind === value}
            onClick={() => {
              setKind(value)
              reset()
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mj-row" role="group" aria-label="공의 질량">
        공의 질량
        {masses.map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={mass === value}
            onClick={() => {
              setMass(value)
              reset()
            }}
          >
            {value} kg
          </button>
        ))}
      </div>
      <Picture
        samples={samples}
        step={step}
        label={`위에서 본 방과 공이 지나온 길. ${text(now.time, 1)}초, ${state}, 목표까지 ${text(now.away)} m, 굴러간 길이 ${text(now.length)} m`}
      />
      {controls}
      <div className="mj-readout">
        <strong>
          {text(now.time, 1)}초 · {state}
        </strong>
        <span>
          목표까지 {text(now.away)} m · 속력 {text(now.speed)} m/s
        </span>
        <span>
          힘 {text(size)} N (주황 화살표) · 굴러간 길이 {text(now.length)} m
        </span>
        <span>벽과 가장 가까웠던 틈 {text(now.nearest)} m</span>
      </div>
      <LessonData
        title="공은 언제 가장 빠르고 언제 멈출까요?"
        description={`${text(SAMPLE_SECONDS, 1)}초마다 잰 값입니다.`}
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
      />
      <style jsx>{`
        span {
          display: block;
        }
      `}</style>
    </>
  )
}
