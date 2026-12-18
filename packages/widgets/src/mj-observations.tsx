"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { corridorXml, initial, observe } from "./mj-observations-model"
import { useMjModel } from "./mj-shared"
import { svgNum } from "./svg-number"

const px = (x: number) => svgNum(16 + 28 * x)
const fmt = (x: number) => x.toFixed(2)
const teal = "#08766b"
const orange = "#ac4909"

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
      fill="#274b68"
      fontSize="14"
      aria-label={`1초 뒤 로봇의 실제 위치 ${fmt(r.x)} m, 추정 위치 ${fmt(r.estimate)} m`}
    >
      <rect width="324" height="170" rx="12" fill="white" />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i}>
          <path d={`M${px(i)} 30V140`} stroke="#dce6ef" />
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
      <path d="M16 24V52 M16 52H296" stroke="#7890a5" strokeWidth="2" />
      <path
        d={`M${px(source)} 39H${px(r.x)}`}
        stroke={teal}
        strokeWidth="2.5"
        strokeDasharray="4 3"
      />
      {r.kind === "particles" && <Mark x={5} y={32} name="표지" />}
      {r.kind === "slam" && (
        <>
          <Mark x={6} y={39} name="A" />
          <Mark x={8} y={39} name="B" />
        </>
      )}
      {r.kind === "particles" && r.useWall && (
        <path
          d={`M16 46H${px(r.x)}`}
          stroke="#1b55a0"
          strokeWidth="2"
          strokeDasharray="3 2"
        />
      )}
      <g transform={`translate(${px(r.x)} 42)`}>
        <path d="M0 10V16M0 41V94" stroke="#2767c4" strokeDasharray="4 3" />
        <circle cx="-7" cy="6" r="4" />
        <circle cx="7" cy="6" r="4" />
        <rect x="-12" y="-10" width="24" height="15" rx="4" fill="#2767c4" />
        <circle cy="-3" r="3" fill="white" />
      </g>
      <text x="10" y="76" textAnchor="start" fill={orange}>
        {r.kind === "particles" ? "가중치와 평균" : "보정한 위치"}
      </text>
      <path d="M16 136H296" stroke="#7890a5" />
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
            stroke="white"
            strokeWidth="3"
            paintOrder="stroke"
          >
            예측
          </text>
          <path
            d={`M${px(r.kf.predicted)} 102V136`}
            stroke="#415a71"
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
        fill="white"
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
  const r = useMemo(
    () => sim && observe(mj, sim, lesson, input),
    [sim, mj, lesson, input]
  )
  if (!r) return null
  const slider = (
    name: "start" | "speed" | "reverse" | "rStd" | "offset",
    label: string,
    min: number,
    max: number,
    step: number,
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
        min={min}
        max={max}
        step={step}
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
              표지까지 {fmt(r.z)} m · 왼쪽 벽까지 {fmt(r.wall)} m
            </div>
            <div>가중평균 {fmt(r.estimate)} m</div>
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
                칼만 이득 {fmt(r.kf.gain)} · 보정 후 절대 오차{" "}
                {fmt(Math.abs(r.estimate - r.x))} m
              </div>
            )}
          </>
        )}
      </div>
      <div className="mj-sliders">
        {r.kind === "particles" ? (
          slider("start", "출발 위치", 1, 7, 1, "m")
        ) : r.kind === "slam" ? (
          slider("reverse", "후진 속력", 1, 4, 0.25, "m/s")
        ) : (
          <>
            {slider("speed", "전진 속력", 0, 2, 0.25, "m/s")}
            {lesson === "mahalanobis"
              ? slider("offset", "벽 거리 측정값에 더할 오차", -1, 1, 0.25, "m")
              : slider(
                  "rStd",
                  "필터가 가정한 측정 오차 표준편차",
                  0.25,
                  1.5,
                  0.25,
                  "m"
                )}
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
    </>
  )
}
