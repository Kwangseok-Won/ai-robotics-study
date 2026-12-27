"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import {
  BEAD_COUNTS,
  FORMULA_SPEED,
  MARKS,
  TIME_STEPS,
  cableRow,
  chainXml,
  pluck,
  spacing,
  stepLimit,
  type Sample,
} from "./mj-cable-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const soft = "var(--study-muted)"
const grid = "var(--study-grid)"
const columns = [
  { label: "시간", unit: "ms", digits: 1 },
  { label: "0.5 m 구슬의 높이", unit: "mm", digits: 2 },
  { label: "1.5 m 구슬의 높이", unit: "mm", digits: 2 },
]
/** Pixels per metre along the chain and per metre of height (25 times). */
const X0 = 20
const ALONG = 154
const BASE = 96
const UP = 4000
/** Heights beyond this are drawn at the edge of the picture. */
const EDGE = 0.018
/** A space that keeps a number and its unit on one line. */
const NB = "\u00a0"

const text = (value: number, digits = 2) =>
  formatValue(value, digits).replace("-", "−")
const at = (x: number, height: number) =>
  [X0 + ALONG * x, BASE - UP * Math.max(-EDGE, Math.min(EDGE, height))] as [
    number,
    number,
  ]

function Picture({ sample, label }: { sample: Sample; label: string }) {
  const beads = sample.heights.length
  const dx = spacing(beads)
  const points = sample.heights.map((height, i) => at(i * dx, height))
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 360 190"
      role="img"
      aria-label={label}
      fontSize="14"
      fill={ink}
    >
      {[0.01, 0, -0.01].map((height) => (
        <g key={height}>
          <line
            x1={X0}
            x2={X0 + 2 * ALONG}
            y1={svgNum(BASE - UP * height)}
            y2={svgNum(BASE - UP * height)}
            stroke={grid}
          />
          <text
            x={X0 + 2 * ALONG + 4}
            y={svgNum(BASE - UP * height + 5)}
            fill={soft}
          >
            {height === 0 ? "0" : text(height * 1e3, 0)}
          </text>
        </g>
      ))}
      {MARKS.map((x) => (
        <g key={x}>
          <line
            x1={svgNum(X0 + ALONG * x)}
            x2={svgNum(X0 + ALONG * x)}
            y1="14"
            y2="166"
            stroke={soft}
            strokeDasharray="5 4"
          />
          <text
            x={svgNum(X0 + ALONG * x)}
            y="184"
            textAnchor="middle"
            fill={soft}
          >
            {text(x, 1)} m
          </text>
        </g>
      ))}
      <text x={X0} y="184" textAnchor="middle" fill={soft}>
        손
      </text>
      <text x={X0 + 2 * ALONG} y="184" textAnchor="middle" fill={soft}>
        고정
      </text>
      <polyline
        points={svgPoints(points)}
        fill="none"
        stroke={blue}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {points.map(([x, y], i) => (
        <circle
          key={i}
          cx={svgNum(x)}
          cy={svgNum(y)}
          r={beads > 41 ? 1.8 : beads > 21 ? 2.6 : 3.5}
          fill={i === 0 || i === beads - 1 ? orange : blue}
        />
      ))}
    </svg>
  )
}

export default function CableOfBeads({ mj }: { mj: MainModule }) {
  const [beads, setBeads] = useState<number>(41)
  const [step, setStep] = useState<number>(TIME_STEPS[0])
  const xml = useMemo(() => chainXml(beads), [beads])
  const sim = useMjModel(mj, xml)
  const run = useMemo(() => sim && pluck(mj, sim, step), [mj, sim, step])
  const last = run ? run.samples.length - 1 : 0
  // The whole run takes 10 s on the screen: 50 times slower than the chain.
  const playback = usePlayback(last, Math.max(step, 0.001) * 50)
  const row = useMemo(() => cableRow(beads), [beads])
  const rows = useMemo(() => run?.samples.map(row) ?? [], [run, row])
  if (!run) return null
  const now = run.samples[playback.step]!
  const limit = stepLimit(beads)
  const ms = (seconds: number, digits = 1) => text(seconds * 1e3, digits)
  return (
    <>
      <div className="mj-row" role="group" aria-label="구슬의 수">
        구슬
        {BEAD_COUNTS.map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={beads === value}
            onClick={() => {
              setBeads(value)
              playback.reset()
            }}
          >
            {value}개
          </button>
        ))}
      </div>
      <div className="mj-row" role="group" aria-label="시간 간격">
        시간 간격
        {TIME_STEPS.map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={step === value}
            onClick={() => {
              setStep(value)
              playback.reset()
            }}
          >
            {text(value * 1e3, value < 0.001 ? 2 : 1)} ms
          </button>
        ))}
      </div>
      <Picture
        sample={now}
        label={`구슬 ${beads}개를 줄로 이은 2 m 줄을 옆에서 본 모습. ${ms(now.time)} ms. ${
          run.broke === null
            ? `봉우리의 속력은 ${text(run.speed)} m/s입니다.`
            : `${ms(run.broke)} ms에 구슬이 1 m 넘게 벗어났습니다.`
        }`}
      />
      {playback.controls}
      <div className="mj-readout">
        <strong>
          {ms(now.time)}
          {NB}ms · 구슬 간격 {text(spacing(beads) * 100, 1)}
          {NB}cm
        </strong>
        <span>
          한계 Δx/c = {ms(limit, 3)}
          {NB}ms
        </span>
        {run.broke === null ? (
          <>
            <span>
              0.5{NB}m에 {ms(run.out[0].time, 2)}
              {NB}ms, 1.5{NB}m에 {ms(run.out[1].time, 2)}
              {NB}ms
            </span>
            <span>
              속력 {text(run.speed)}
              {NB}m/s · 식의 값 {text(FORMULA_SPEED)}
              {NB}m/s
            </span>
            <span>
              높이 {text(run.out[0].height * 1e3)}
              {NB}mm (0.5{NB}m), {text(run.out[1].height * 1e3)}
              {NB}mm (1.5{NB}m)
            </span>
            <span>
              돌아와서 0.5{NB}m에서 {text(run.back.height * 1e3)}
              {NB}mm ({ms(run.back.time)}
              {NB}ms)
            </span>
          </>
        ) : (
          <>
            <span>
              {ms(run.broke)}
              {NB}ms에 구슬이 1{NB}m 넘게 벗어나서 계산을 멈췄습니다.
            </span>
            <span>
              시간 간격 {ms(step)}
              {NB}ms가 한계 {ms(limit, 3)}
              {NB}ms보다 큽니다.
            </span>
          </>
        )}
      </div>
      <LessonData
        title="두 표시의 구슬은 언제 올라갈까요?"
        description="줄을 따라 0.5 m와 1.5 m에 있는 구슬의 높이입니다."
        columns={columns}
        rows={rows}
        step={playback.step}
        onSeek={playback.setStep}
      />
      <style jsx>{`
        span {
          display: block;
        }
      `}</style>
    </>
  )
}
