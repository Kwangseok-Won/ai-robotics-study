"use client"

import { useId, useState } from "react"
import {
  calculusLoss,
  calculusMotion,
} from "@workspace/kinematics/calculus-basics"
import { Choices, RangeField, Values } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { formatValue as fmt } from "./sample-data"
import { svgCircle, svgLine, svgNum } from "./svg-number"

const plot = { width: "100%", maxWidth: 480, display: "block", margin: "auto" }
const timeX = (t: number) => svgNum(44 + 132 * t)
const times = [0, 0.5, 1, 1.5, 2]
const counts = ["4", "8", "16", "32", "64"]

function TimeGrid({ velocity = false }: { velocity?: boolean }) {
  const levels = velocity ? [-2, -1, 0, 1, 2] : [-0.5, 0, 0.5, 1]
  return (
    <g fontSize="13" fill="var(--study-ink)">
      <rect width="336" height="246" rx="10" fill="var(--study-panel)" />
      <text x="12" y="20">
        {velocity ? "속도 (m/s)" : "위치 (m)"}
      </text>
      <text x="315" y="20" textAnchor="end">
        시간 (s)
      </text>
      {times.map((t) => (
        <g key={t} transform={`translate(${timeX(t)} 0)`}>
          <path
            d="M0 34V216"
            stroke={t === 0 ? "var(--study-line)" : "var(--study-grid)"}
          />
          <text textAnchor="middle" y="236">
            {t}
          </text>
        </g>
      ))}
      {levels.map((value) => (
        <g
          key={value}
          transform={`translate(0 ${svgNum(velocity ? 125 - 44 * value : 164 - 104 * value)})`}
        >
          <path
            d="M44 0H308"
            stroke={value === 0 ? "var(--study-line)" : "var(--study-grid)"}
          />
          <text x="36" y="5" textAnchor="end">
            {value}
          </text>
        </g>
      ))}
    </g>
  )
}

function SlopePlot() {
  const id = useId()
  const [t, setTime] = useState(1)
  const [count, setCount] = useState("4")
  const frames = calculusMotion(Number(count))
  const h = 2 / Number(count)
  const f = frames[t / h]!
  const next = frames[t / h + 1]!
  const at = (time: number, x: number) => [timeX(time), 164 - 104 * x] as const
  const line = (slope: number) => {
    const start = Math.max(0, t - 0.5)
    return svgLine(
      at(start, f.x + (start - t) * slope),
      at(t + 0.5, f.x + 0.5 * slope)
    )
  }
  return (
    <RebuiltFigure
      label="위치 그래프의 secant와 접선"
      title="측정 간격을 줄이면 두 기울기가 어떻게 달라질까요?"
      source={{
        name: "Calculus의 Differential calculus 절",
        href: "https://en.wikipedia.org/w/index.php?title=Calculus&oldid=1390622067#Differential_calculus",
      }}
      note="두 점을 잇는 방법을 이 수업의 왕복 운동에 적용했습니다."
    >
      <svg
        style={plot}
        viewBox="0 0 336 246"
        role="img"
        aria-label={`${t}초에서 순간 속도 ${f.v} m/s, 그 뒤 ${h}초의 평균 속도 ${f.mean} m/s입니다.`}
      >
        <TimeGrid />
        {/* Exact quadratic Bezier for x = (t - 1)^2 in plot coordinates. */}
        <path
          d="M44 60 Q176 268 308 60"
          fill="none"
          stroke="var(--study-blue)"
          strokeWidth="3"
        />
        <line {...line(f.v)} stroke="var(--study-cyan)" strokeWidth="3.5" />
        <line
          {...line(f.mean!)}
          stroke="var(--study-orange)"
          strokeWidth="2.5"
          strokeDasharray="5 3"
        />
        <circle {...svgCircle(at(t, f.x), 4.5)} fill="var(--study-ink)" />
        <circle
          {...svgCircle(at(next.t, next.x), 4)}
          stroke="var(--study-orange)"
          strokeWidth="2"
          fill="var(--study-bg)"
        />
      </svg>
      <p>
        파란 곡선은 위치입니다. 검은 점에 그은 청록색 접선과 두 점을 이은 주황색
        점선을 비교하세요.
      </p>
      <RangeField
        id={id}
        label="시작 시각"
        min={0}
        max={1.5}
        step={0.5}
        value={t}
        display={t + " s"}
        onChange={setTime}
      />
      <Choices
        label="측정 간격"
        value={count}
        onChange={setCount}
        options={counts.map((value) => ({
          value,
          label: 2 / Number(value) + " s",
        }))}
      />
      <div aria-live="polite">
        <Values
          items={[
            ["시작 위치", f.x + " m"],
            ["다음 위치", fmt(next.x, 5) + " m"],
            ["점선 · 평균 속도", f.mean + " m/s"],
            ["접선 · 순간 속도", f.v + " m/s"],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

function AreaPlot() {
  const [count, setCount] = useState("4")
  const n = Number(count)
  const frames = calculusMotion(n)
  const h = 2 / n
  const last = frames[n]!
  return (
    <RebuiltFigure
      label="속도 그래프와 직사각형의 넓이"
      title="첫 속도로 그린 직사각형이 놓치는 넓이"
      source={{
        name: "Modern Robotics 8.5절 299쪽",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=317",
      }}
      note="교재의 오일러 방법으로 이 수업의 로봇을 2초 동안 움직였습니다."
    >
      <svg
        style={plot}
        viewBox="0 0 336 246"
        role="img"
        aria-label={`왼쪽 끝에서 속도를 읽은 직사각형 ${n}개의 부호 있는 넓이 합은 ${last.eulerX - 1} m입니다. 정확한 변위는 0 m입니다.`}
      >
        <TimeGrid velocity />
        <path d="M44 125V213L176 125Z" fill="var(--study-orange-soft)" />
        <path d="M176 125L308 37V125Z" fill="var(--study-cyan)" />
        {frames.slice(0, -1).map((f) => (
          <rect
            key={f.t}
            x={timeX(f.t)}
            y={svgNum(125 - 44 * Math.max(f.v, 0))}
            width={svgNum(132 * h)}
            height={svgNum(44 * Math.abs(f.v))}
            fill="var(--study-violet)"
            fillOpacity="0.085"
            stroke="var(--study-violet)"
            strokeWidth="1.3"
          />
        ))}
        <path d="M44 213L308 37" stroke="var(--study-ink)" strokeWidth="2.5" />
        {frames.slice(0, -1).map((f) => (
          <circle
            key={f.t}
            cx={timeX(f.t)}
            cy={svgNum(125 - 44 * f.v)}
            r="1.9"
            fill="var(--study-violet)"
          />
        ))}
      </svg>
      <p>
        주황 삼각형은 음의 변위, 청록 삼각형은 양의 변위입니다. 보라색 점에서
        속도를 읽어 각 구간에 직사각형을 그렸습니다.
      </p>
      <Choices
        label="구간 수"
        value={count}
        onChange={setCount}
        options={counts.map((value) => ({ value, label: value + "개" }))}
      />
      <div aria-live="polite">
        <Values
          items={[
            ["한 구간의 시간", h + " s"],
            ["직사각형 합", last.eulerX - 1 + " m"],
            ["오일러 방법의 끝 위치", last.eulerX + " m"],
            ["정확한 끝 위치", last.x + " m"],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

function LossPlot() {
  const id = useId()
  const [time, setTime] = useState(0.5)
  const [mode, setMode] = useState("fixed")
  const f = calculusLoss(time, mode === "moving")
  const along = (x: number) => svgNum(44 + x * 132)
  return (
    <RebuiltFigure
      label="로봇과 목표 사이의 오차"
      title="목표도 움직이면 손실이 더 빨리 줄까요?"
      source={{
        name: "Deep Learning 4.5절 식 (4.21)",
        href: "https://www.deeplearningbook.org/contents/numerical.html#pf11",
      }}
      note="예측과 목표의 차이를 로봇과 목표의 위치 차이로 바꾸었습니다."
    >
      <svg
        style={plot}
        viewBox="0 0 336 130"
        role="img"
        aria-label={`로봇 위치 ${f.x} m, 목표 위치 ${f.target} m입니다.`}
      >
        <rect width="336" height="130" rx="10" fill="var(--study-panel)" />
        <g fontSize="13" fill="var(--study-ink)">
          <text x="12" y="20">
            위치 (m)
          </text>
          {times.map((x) => (
            <g key={x} transform={`translate(${along(x)} 0)`}>
              <path d="M0 31V98" stroke="var(--study-blue-soft)" />
              <text y="117" textAnchor="middle">
                {x}
              </text>
            </g>
          ))}
          <text x="6" y="49">
            로봇
          </text>
          <text x="6" y="89">
            목표
          </text>
        </g>
        <path
          d="M44 44H308M44 84H308"
          stroke="var(--study-border)"
          strokeWidth="2"
        />
        <path
          d={`M${along(f.x)} 44V64H${along(f.target)}V84`}
          fill="none"
          stroke="var(--study-violet)"
          strokeWidth="2"
          strokeDasharray="4 2"
        />
        <circle cx={along(f.x)} cy="44" r="6" fill="var(--study-blue)" />
        <rect
          x={along(f.target) - 5}
          y="79"
          width="10"
          height="10"
          fill="var(--study-orange)"
        />
      </svg>
      <Choices
        label="목표"
        value={mode}
        onChange={setMode}
        options={[
          { value: "fixed", label: "원점에 고정" },
          { value: "moving", label: "1 m/s로 이동" },
        ]}
      />
      <RangeField
        id={id}
        label="시각"
        min={0}
        max={2}
        step={0.25}
        value={time}
        display={time + " s"}
        onChange={setTime}
      />
      <div aria-live="polite">
        <Values
          items={[
            ["손실", fmt(f.loss, 5) + " m²"],
            ["그레이디언트", `(${fmt(f.dx, 4)}, ${fmt(f.dr, 4)}) m`],
            ["로봇이 바꾼 몫", fmt(f.fromX, 4) + " m²/s"],
            ["목표가 바꾼 몫", fmt(f.fromTarget, 4) + " m²/s"],
            ["손실 변화율", fmt(f.rate, 4) + " m²/s"],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

export function CalculusBasicsLab({ mode }: { mode?: "area" | "loss" }) {
  if (mode === "area") return <AreaPlot />
  if (mode === "loss") return <LossPlot />
  return <SlopePlot />
}
