"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import {
  corridorXml,
  initial,
  observationControls,
  observationSweep,
  type observe,
} from "./mj-observations-model"
import { useMjModel } from "./mj-shared"
import { svgNum } from "./svg-number"

const px = (x: number) => svgNum(16 + 28 * x)
const fmt = (x: number) => x.toFixed(2)
const teal = "var(--study-green)"
const orange = "var(--study-orange)"

const actual = { label: "실제 위치", unit: "m" }
const estimated = { label: "추정 위치", unit: "m" }
const absoluteError = { label: "절대 오차", unit: "m" }
const reports = {
  start: {
    title: "어디서 출발하면 가중 평균과 실제 위치가 가장 다를까요?",
    description:
      "이동 거리는 1 m입니다. 벽까지의 거리도 함께 쓰면 같은 출발 위치에서 오차가 어떻게 바뀌는지 비교하세요.",
    columns: [
      { label: "출발", unit: "m", digits: 0 },
      absoluteError,
      actual,
      { label: "가중 평균", unit: "m" },
      { label: "랜드마크까지", unit: "m" },
      { label: "최대 가중치", unit: "%", digits: 2 },
    ],
  },
  reverse: {
    title: "후진 속력에 따라 지도에서 B의 위치가 얼마나 바뀔까요?",
    description:
      "바퀴로 계산한 후진 거리는 3 m입니다. 로봇과 B의 공분산을 지우기 전후의 그래프를 비교하세요.",
    columns: [
      { label: "후진 속력", unit: "m/s", digits: 2 },
      { label: "지도 B", unit: "m" },
      { label: "지도 A", unit: "m" },
      actual,
      estimated,
      { label: "A까지", unit: "m" },
    ],
  },
  rStd: {
    title: "측정 오차의 표준편차를 크게 가정하면 Kalman gain은 어떻게 될까요?",
    description:
      "같은 전진 속력에서는 센서값이 일정합니다. Kalman gain이 작을수록 측정값이 보정 위치에 미치는 영향이 줄어듭니다.",
    columns: [
      { label: "표준편차", unit: "m", digits: 2 },
      { label: "Kalman gain" },
      estimated,
      actual,
      absoluteError,
    ],
  },
  offset: {
    title: "NIS가 가장 작을 때 NEES도 가장 작을까요?",
    description:
      "전진 속력을 고정하고 벽 거리 측정값에 더할 오차를 바꿉니다. 전체 표에서 NIS와 NEES를 번갈아 정렬하세요.",
    columns: [
      { label: "더한 오차", unit: "m", digits: 2 },
      { label: "NIS" },
      { label: "NEES" },
      { label: "측정값", unit: "m" },
      estimated,
      actual,
    ],
  },
}

function Mark({ x, y, name }: { x: number; y: number; name: string }) {
  return (
    <g fill={teal}>
      <text x={px(x)} y={y - 12}>
        {name}
      </text>
      <path d={`M${px(x)} ${y - 7} l7 7 -7 7 -7 -7Z`} />
    </g>
  )
}

function Corridor({ reading: r }: { reading: ReturnType<typeof observe> }) {
  const source = r.kind === "particles" ? 5 : r.kind === "slam" ? 6 : 0
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 324 170"
      role="img"
      textAnchor="middle"
      fill="var(--study-ink)"
      fontSize="14"
      aria-label={`1초 뒤 로봇의 실제 위치 ${fmt(r.x)} m, 추정 위치 ${fmt(r.estimate)} m`}
    >
      <rect width="324" height="170" rx="12" fill="var(--study-bg)" />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i}>
          <path d={`M${px(i)} 30V140`} stroke="var(--study-grid)" />
          <text x={px(i)} y="158">
            {i}
          </text>
        </g>
      ))}
      <text x="315" y="158">
        m
      </text>
      <text x="10" y="19" textAnchor="start">
        실제 위치
      </text>
      <path
        d="M16 24V52 M16 52H296"
        stroke="var(--study-line)"
        strokeWidth="2"
      />
      <path
        d={`M${px(source)} 39H${px(r.x)}`}
        stroke={teal}
        strokeWidth="2.5"
        strokeDasharray="4 3"
      />
      {r.kind === "particles" && <Mark x={5} y={32} name="랜드마크" />}
      {r.kind === "slam" && (
        <>
          <Mark x={6} y={39} name="A" />
          <Mark x={8} y={39} name="B" />
        </>
      )}
      {r.kind === "particles" && r.useWall && (
        <path
          d={`M16 46H${px(r.x)}`}
          stroke="var(--study-blue)"
          strokeWidth="2"
          strokeDasharray="3 2"
        />
      )}
      <g transform={`translate(${px(r.x)} 42)`}>
        <path
          d="M0 10V16M0 41V94"
          stroke="var(--study-blue)"
          strokeDasharray="4 3"
        />
        <circle cx="-7" cy="6" r="4" />
        <circle cx="7" cy="6" r="4" />
        <rect
          x="-12"
          y="-10"
          width="24"
          height="15"
          rx="4"
          fill="var(--study-blue)"
        />
        <circle cy="-3" r="3" fill="var(--study-bg)" />
      </g>
      <text x="10" y="76" textAnchor="start" fill={orange}>
        {r.kind === "particles" ? "가중치와 평균" : "보정한 위치"}
      </text>
      <path d="M16 136H296" stroke="var(--study-line)" />
      {r.kind === "particles" &&
        r.result.weights.map((w, i) => {
          const h = svgNum(w * 50)
          return (
            <rect
              key={i}
              x={px(r.result.x[i]!) - 8}
              y={svgNum(136 - h)}
              width="16"
              height={h}
              rx="2"
              fill={teal}
            />
          )
        })}
      {r.kind === "slam" && (
        <>
          <Mark x={r.a} y={118} name="A" />
          <Mark x={r.b} y={118} name="B" />
        </>
      )}
      {r.kind === "wall" && (
        <g>
          <text
            x={px(r.kf.predicted)}
            y="97"
            stroke="var(--study-bg)"
            strokeWidth="3"
            paintOrder="stroke"
          >
            예측
          </text>
          <path
            d={`M${px(r.kf.predicted)} 102V136`}
            stroke="var(--study-muted)"
            strokeWidth="3"
          />
        </g>
      )}
      <circle
        cx={px(r.estimate)}
        cy="129"
        r="7"
        stroke={orange}
        strokeWidth="3"
        fill="var(--study-bg)"
      />
    </svg>
  )
}

export default function Observations({
  mj,
  lesson,
}: {
  mj: MainModule
  lesson: string
}) {
  const sim = useMjModel(mj, corridorXml)
  const [input, setInput] = useState(initial)
  const { speed, wall, ignoreCorrelation } = input
  const sweep = useMemo(
    () =>
      sim &&
      observationSweep(mj, sim, lesson, { speed, wall, ignoreCorrelation }),
    [sim, mj, lesson, speed, wall, ignoreCorrelation]
  )
  if (!sweep) return null
  const { axis, rows, readings } = sweep
  const step = rows.findIndex((row) => row[0] === input[axis])
  const r = readings[step]!
  const slider = (
    name: keyof typeof observationControls,
    label: string,
    unit: string
  ) => (
    <label>
      {label}{" "}
      <b>
        {fmt(input[name])} {unit}
      </b>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={fmt(input[name]) + " " + unit}
        {...observationControls[name]}
        value={input[name]}
        onChange={(e) =>
          setInput({ ...input, [name]: e.currentTarget.valueAsNumber })
        }
      />
    </label>
  )
  return (
    <>
      <Corridor reading={r} />
      <div className="mj-readout" aria-live="polite" aria-atomic="true">
        <strong>1초 뒤 실제 위치 {fmt(r.x)} m</strong>
        {r.kind === "particles" ? (
          <>
            <div>
              랜드마크까지 {fmt(r.z)} m · 왼쪽 벽까지 {fmt(r.wall)} m
            </div>
            <div>가중 평균 {fmt(r.estimate)} m</div>
            <div>
              최대 가중치 {fmt(r.peak * 100)}% · {r.best.join(" m, ")} m
            </div>
          </>
        ) : r.kind === "slam" ? (
          <>
            <div>
              A까지 {fmt(r.z)} m · 로봇 추정 위치 {fmt(r.estimate)} m
            </div>
            <div>
              지도에서 A {fmt(r.a)} m · B {fmt(r.b)} m
            </div>
          </>
        ) : (
          <>
            <div>
              벽까지 측정값 {fmt(r.z)} m · 보정 위치 {fmt(r.estimate)} m
            </div>
            {lesson === "mahalanobis" ? (
              <div>
                NIS {r.nis.toFixed(3)} · NEES {r.nees.toFixed(3)}
              </div>
            ) : (
              <div>
                Kalman gain {fmt(r.kf.gain)} · 보정 후 절대 오차{" "}
                {fmt(Math.abs(r.estimate - r.x))} m
              </div>
            )}
          </>
        )}
      </div>
      <div className="mj-sliders">
        {r.kind === "particles" ? (
          slider("start", "출발 위치", "m")
        ) : r.kind === "slam" ? (
          slider("reverse", "후진 속력", "m/s")
        ) : (
          <>
            {slider("speed", "전진 속력", "m/s")}
            {lesson === "mahalanobis"
              ? slider("offset", "벽 거리 측정값에 더할 오차", "m")
              : slider("rStd", "필터가 가정한 측정 오차 표준편차", "m")}
          </>
        )}
      </div>
      <div className="mj-row">
        {r.kind === "particles" && (
          <button
            type="button"
            aria-pressed={input.wall}
            onClick={() => setInput({ ...input, wall: !input.wall })}
          >
            왼쪽 벽도 사용
          </button>
        )}
        {r.kind === "slam" && (
          <button
            type="button"
            aria-pressed={input.ignoreCorrelation}
            onClick={() =>
              setInput({
                ...input,
                ignoreCorrelation: !input.ignoreCorrelation,
              })
            }
          >
            공분산 지우기
          </button>
        )}
        <button type="button" onClick={() => setInput(initial)}>
          예제 값
        </button>
      </div>
      <LessonData
        {...reports[axis]}
        rows={rows}
        step={step}
        onSeek={(i) => setInput((prev) => ({ ...prev, [axis]: rows[i]![0]! }))}
        chart={axis === "start" ? "points" : "line"}
        highlight={axis === "offset" ? "min" : "max"}
      />
    </>
  )
}
