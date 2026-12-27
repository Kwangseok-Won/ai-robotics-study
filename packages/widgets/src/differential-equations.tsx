"use client"

import { useId, useState } from "react"
import {
  cartEuler,
  cartSolution,
} from "@workspace/kinematics/differential-equations"
import { cartRk4 } from "@workspace/kinematics/ode-conditions"
import { Choices, Playback, RangeField, Values, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const course =
  "https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/pages/unit-i-first-order-differential-equations/"
const plot = { display: "block", width: "100%", maxWidth: 480, margin: "auto" }
const blue = "var(--study-blue)"
const orange = "var(--study-orange)"

function axes(seconds: number, speed: number) {
  const x = (t: number) => svgNum(36 + (264 * t) / seconds)
  const y = (v: number) => svgNum(220 - (180 * v) / speed)
  const point = (t: number, v: number) => [x(t), y(v)] as const
  return { seconds, speed, x, y, point }
}

const field = axes(3, 4)
const euler = axes(2, 2)

function VelocityGrid({
  scale,
  initial,
}: {
  scale: typeof field
  initial: number
}) {
  const { seconds, speed, x, y, point } = scale
  const path = Array.from({ length: 101 }, (_, i) => {
    const t = (i * seconds) / 100
    return point(t, cartSolution(t, initial).v)
  })
  return (
    <g fontSize="14" fill="var(--study-ink)" textAnchor="middle">
      <rect width="320" height="252" rx="10" fill="var(--study-panel)" />
      <text x="12" y="21" textAnchor="start">
        속도 (m/s)
      </text>
      <text x="304" y="21" textAnchor="end">
        시간 (s)
      </text>
      {Array.from({ length: 2 * seconds + 1 }, (_, i) => (
        <g key={i} transform={`translate(${x(i / 2)} 0)`}>
          <path
            d="M0 40V220"
            stroke={i ? "var(--study-grid)" : "var(--study-line)"}
          />
          <text y="242">{i / 2}</text>
        </g>
      ))}
      {Array.from({ length: 5 }, (_, i) => {
        const v = (i * speed) / 4
        return (
          <g key={i} transform={`translate(0 ${y(v)})`}>
            <path
              d="M36 0H300"
              stroke={i ? "var(--study-grid)" : "var(--study-line)"}
            />
            <text x="28" y="5" textAnchor="end">
              {v}
            </text>
          </g>
        )
      })}
      {scale === field && <DirectionField atEquilibrium={initial === 2} />}
      <polyline
        points={svgPoints(path)}
        stroke={blue}
        strokeWidth="3.25"
        fill="none"
      />
    </g>
  )
}

function DirectionField({ atEquilibrium }: { atEquilibrium: boolean }) {
  // The same speed gives the same slope at every time for this cart.
  const { point, y } = field
  return (
    <g stroke="var(--study-line)" strokeWidth="1.8" strokeLinecap="round">
      {Array.from({ length: 9 }, (_, i) => {
        const v = i / 2
        const a = cartSolution(0, v).a
        if (a === 0)
          return (
            <line
              key={i}
              x1="36"
              x2="300"
              y1={y(v)}
              y2={y(v)}
              stroke="var(--study-cyan)"
              strokeDasharray="6 5"
              strokeWidth={atEquilibrium ? 7 : 2.5}
            />
          )
        return Array.from({ length: 12 }, (_, j) => {
          const t = (j + 0.5) / 4
          return (
            <line
              key={j}
              {...svgLine(
                point(t - 0.07, v - 0.07 * a),
                point(t + 0.07, v + 0.07 * a)
              )}
            />
          )
        })
      })}
    </g>
  )
}

function Presets({
  label,
  options,
  value,
  select,
  unit = "",
}: {
  label: string
  options: number[]
  value: number
  select: (n: number) => void
  unit?: string
}) {
  return (
    <div className="presets">
      <Choices
        label={label}
        value={String(value)}
        options={options.map((n) => ({ value: String(n), label: n + unit }))}
        onChange={(key) => select(Number(key))}
      />
      <style jsx>{`
        .presets :global(.choices) {
          gap: 0.3rem;
        }
        .presets :global(.choices-label) {
          flex-basis: 100%;
        }
        .presets :global(.choice) {
          min-height: 2.75rem;
          padding: 0.25rem;
          flex: 1 1 auto;
        }
      `}</style>
    </div>
  )
}

export function DifferentialEquationsLab() {
  const id = useId()
  const [initial, setInitial] = useState(0)
  const [t, setTime] = useState(1)
  const { v, a } = cartSolution(t, initial)
  const { point } = field
  const tangent = (s: number) => point(s, v + (s - t) * a)
  const slope = svgLine(
    tangent(Math.max(0, t - 0.4)),
    tangent(Math.min(3, t + 0.4))
  )
  return (
    <RebuiltFigure
      label="카트의 방향장과 해곡선"
      title="어떤 속도로 출발하면 속도가 그대로일까요?"
      source={{
        name: "MIT 18.03SC의 Geometric Methods",
        href: course + "geometric-methods/",
      }}
      note="방향장에 해곡선을 그리는 방법을 이 수업의 2 kg 카트에 적용했습니다."
    >
      <Presets
        label="초기 속도 (m/s)"
        options={[0, 1, 2, 3, 4]}
        value={initial}
        select={setInitial}
      />
      <svg
        role="img"
        aria-label={`초기 속도 ${initial} m/s인 해곡선에서 ${t}초의 속도는 ${fmt(v, 4)} m/s, 접선의 기울기는 ${fmt(a, 4)} m/s²입니다.`}
        viewBox="0 0 320 252"
        style={plot}
      >
        <VelocityGrid scale={field} initial={initial} />
        <line
          {...svgLine(point(t, 0), point(t, v))}
          stroke="var(--study-ink)"
          strokeDasharray="3 3"
        />
        <circle {...svgCircle(point(0, initial), 4.5)} fill={blue} />
        <line
          {...slope}
          stroke="var(--study-bg)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <line
          {...slope}
          stroke={orange}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle
          {...svgCircle(point(t, v), 5)}
          fill="var(--study-bg)"
          stroke={orange}
          strokeWidth="3"
        />
      </svg>
      <RangeField
        id={id}
        label="시각"
        min={0}
        max={3}
        step={0.1}
        value={t}
        display={fmt(t, 1) + " s"}
        onChange={setTime}
      />
      <div aria-live="polite">
        <Values
          items={[
            ["속도", fmt(v, 4) + " m/s"],
            ["기울기 · 가속도", fmt(a, 4) + " m/s²"],
          ]}
        />
        <p>
          {a === 0
            ? "파란 해곡선이 2 m/s의 청록색 점선과 겹칩니다. 힘이 균형을 이뤄 가속도가 0입니다."
            : a > 0
              ? "파란 해곡선이 2 m/s의 청록색 점선 아래에서 올라갑니다. 속도가 증가합니다."
              : "파란 해곡선이 2 m/s의 청록색 점선 위에서 내려갑니다. 속도가 감소합니다."}
        </p>
      </div>
      <div>
        회색 선은 각 시각과 속도에서의 기울기를 나타냅니다. 주황색 접선은 선택한
        점에서의 기울기를 보여 줍니다.
      </div>
      <Playback>
        <div className="mj-row">
          <button
            type="button"
            onClick={() => {
              setInitial(0)
              setTime(1)
            }}
          >
            초기 설정으로
          </button>
        </div>
      </Playback>
    </RebuiltFigure>
  )
}

export function DifferentialEulerLab() {
  const [h, setIntervalSize] = useState(1)
  const [step, setStep] = useState(2)
  const count = 2 / h
  const t = step * h
  const { point } = euler
  const samples = Array.from({ length: count + 1 }, (_, k) => cartEuler(k, h).v)
  const nodes = samples.map((v, k) => point(k * h, v))
  const estimate = samples[step]!
  let rk4 = 0
  for (let i = 0; i < step; i++) rk4 = cartRk4(rk4, h).v
  const exact = cartSolution(t).v
  const error = Math.abs(estimate - exact)
  const previous = samples[step - 1]
  return (
    <RebuiltFigure
      label="카트 속도의 오일러 근사와 정확한 해"
      title="2초 동안 더 자주 계산하면 오차가 얼마나 줄까요?"
      source={{
        name: "MIT 18.03SC의 Numerical Methods",
        href: course + "numerical-methods/",
      }}
      note="오일러 방법을 정지 상태에서 출발하는 이 수업의 카트에 적용했습니다."
    >
      <Presets
        label="시간 간격"
        options={[1, 0.5, 0.25, 0.125]}
        unit=" s"
        value={h}
        select={(next) => {
          setIntervalSize(next)
          setStep(2 / next)
        }}
      />
      <svg
        role="img"
        aria-label={`${t}초에 오일러 방법으로 구한 속도는 ${fmt(estimate, 4)} m/s, 정확한 해의 속도는 ${fmt(exact, 4)} m/s입니다.`}
        viewBox="0 0 320 252"
        style={plot}
      >
        <VelocityGrid scale={euler} initial={0} />
        <polyline
          points={svgPoints(nodes)}
          stroke={orange}
          strokeWidth="2"
          fill="none"
          opacity="0.35"
        />
        {step > 0 && (
          <polyline
            points={svgPoints(nodes.slice(0, step + 1))}
            stroke={orange}
            strokeWidth="2.5"
            fill="none"
          />
        )}
        {nodes.map(([x, y], k) => (
          <rect
            key={k}
            x={svgNum(x - 3)}
            y={svgNum(y - 3)}
            width="6"
            height="6"
            fill={orange}
            opacity={k > step ? 0.35 : 1}
          />
        ))}
        <line
          {...svgLine(point(t, 0), point(t, estimate))}
          stroke="var(--study-ink)"
          strokeDasharray="3 3"
        />
        <line
          {...svgLine(point(t, exact), point(t, estimate))}
          stroke="var(--study-ink)"
          strokeWidth="2"
        />
        <rect
          x={euler.x(t) - 6}
          y={svgNum(euler.y(estimate) - 6)}
          width="12"
          height="12"
          stroke={orange}
          strokeWidth="2.5"
          fill="var(--study-bg)"
        />
        <circle {...svgCircle(point(t, exact), 4)} fill={blue} />
      </svg>
      <Playback>
        <div className="mj-row">
          <button type="button" disabled={!step} onClick={() => setStep(0)}>
            처음
          </button>
          <button
            type="button"
            disabled={!step}
            onClick={() => setStep(step - 1)}
          >
            이전
          </button>
          <button
            type="button"
            className="mj-key"
            disabled={step === count}
            onClick={() => setStep(step + 1)}
          >
            다음
          </button>
          <button
            type="button"
            disabled={step === count}
            onClick={() => setStep(count)}
          >
            끝
          </button>
        </div>
      </Playback>
      <div aria-live="polite">
        <strong>
          {step} / {count}걸음 · {t}초
        </strong>
        <Values
          items={[
            ["주황 네모 · 오일러", fmt(estimate, 4) + " m/s"],
            ["파란 점 · 정확한 해", fmt(exact, 4) + " m/s"],
            ["오일러 절대 오차", fmt(error, 4) + " m/s"],
            ["룽게쿠타(RK4)", fmt(rk4, 4) + " m/s"],
            ["RK4 절대 오차", fmt(Math.abs(rk4 - exact), 6) + " m/s"],
          ]}
        />
        {previous === undefined
          ? "처음에는 속도가 모두 0입니다. 다음을 눌러 첫걸음의 오차를 확인하세요."
          : `직전 속도 ${fmt(previous, 4)} m/s에서 구한 가속도 ${fmt(cartSolution(0, previous).a, 4)} m/s²를 ${h}초 동안 그대로 썼습니다.`}
      </div>
    </RebuiltFigure>
  )
}
