"use client"

import { useState } from "react"
import { Choices } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const rust = "var(--study-orange)"
const green = "var(--study-cyan)"
const paper = {
  display: "block",
  width: "100%",
  maxWidth: 420,
  margin: "0.6rem auto",
  background: "var(--study-panel)",
  borderRadius: 10,
}
const notes =
  "https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/"
const geometry =
  notes + "0eccec5385a788c4359bde0ded7b4227_MIT18_03SCF11_s2_1text.pdf"
const numerical =
  notes + "28e86f0df95d073b990667eb2aae49bc_MIT18_03SCF11_s3_1text.pdf"

type Point = (x: number, y: number) => readonly [number, number]

function curve(
  point: Point,
  f: (x: number) => number,
  from: number,
  to: number
) {
  return svgPoints(
    Array.from({ length: 121 }, (_, i) => {
      const x = from + ((to - from) * i) / 120
      return point(x, f(x))
    })
  )
}

// A particular integral through (0,0) or (2,0). Both satisfy y' = x - y.
export function fieldSolution(x: number, start: number) {
  return x - 1 + (1 - start) * Math.exp(start - x)
}

export function SlopeExamples() {
  const [mode, setMode] = useState<"diagonal" | "columns">("diagonal")
  const diagonal = mode === "diagonal"
  const ticks = [-1, 0, 1, 2, 3, 4]
  const xy: Point = (x, y) => [76 + 46 * x, 210 - 46 * y]
  const slope = (x: number, y: number) => (diagonal ? x - y : 2 * x)
  return (
    <RebuiltFigure
      label="MIT의 두 방향장"
      title="기울기가 같은 선분을 찾아보세요"
      source={{
        name: "MIT 18.03SC, Direction Fields, Isoclines, Integral Curves, 1쪽과 2쪽",
        href: geometry + (diagonal ? "#page=2" : "#page=1"),
      }}
      note="원문의 두 식으로 기울기를 계산했습니다. 해곡선을 비교할 출발점과 격자 간격은 수업에서 정했습니다."
    >
      <Choices
        label="미분방정식"
        value={mode}
        onChange={setMode}
        options={[
          { value: "columns", label: "y′ = 2x" },
          { value: "diagonal", label: "y′ = x − y" },
        ]}
      />
      <svg
        style={paper}
        viewBox="0 0 300 288"
        role="img"
        aria-label={
          diagonal
            ? "대각선 y=x 위의 기울기는 0이고 y=x+1 위에서는 −1입니다. 두 해곡선의 접선이 회색 선분과 나란합니다."
            : "세로줄마다 기울기가 같은 방향장에 포물선 두 개가 놓입니다."
        }
      >
        <g fill="var(--study-ink)" textAnchor="middle" fontSize="14">
          {ticks.map((i) => (
            <g key={i}>
              <line
                {...svgLine(xy(i, -1), xy(i, 4))}
                stroke={i ? "var(--study-grid)" : "var(--study-line)"}
              />
              <line
                {...svgLine(xy(-1, i), xy(4, i))}
                stroke={i ? "var(--study-grid)" : "var(--study-line)"}
              />
              <text x={xy(i, 0)[0]} y="277">
                {i}
              </text>
              <text x="13" y={xy(0, i)[1] + 5}>
                {i}
              </text>
            </g>
          ))}
          <text x="284" y="215">
            x
          </text>
          <text x="76" y="14">
            y
          </text>
        </g>
        <g stroke="var(--study-muted)" strokeWidth="1.6" strokeLinecap="round">
          {Array.from({ length: 121 }, (_, i) => {
            const x = (i % 11) / 2 - 1,
              y = Math.floor(i / 11) / 2 - 1,
              m = slope(x, y)
            const dx = 0.16 / Math.hypot(1, m)
            return (
              <line
                key={i}
                {...svgLine(xy(x - dx, y - m * dx), xy(x + dx, y + m * dx))}
              />
            )
          })}
        </g>
        <g fill="none" strokeWidth="2" strokeDasharray="5 4">
          <line
            stroke={green}
            {...svgLine(xy(diagonal ? -1 : 0, -1), xy(diagonal ? 4 : 0, 4))}
          />
          {diagonal && <line stroke={rust} {...svgLine(xy(-1, 0), xy(3, 4))} />}
        </g>
        <g fill="none" stroke={blue} strokeWidth="3">
          {diagonal ? (
            <>
              <polyline points={curve(xy, (x) => fieldSolution(x, 0), -1, 4)} />
              <polyline
                points={curve(xy, (x) => fieldSolution(x, 2), 1.6, 4)}
              />
            </>
          ) : (
            <>
              <polyline points={curve(xy, (x) => x * x, -1, 2)} />
              <polyline
                points={curve(xy, (x) => x * x + 1, -1, Math.sqrt(3))}
              />
            </>
          )}
        </g>
        <circle fill={blue} {...svgCircle(xy(0, 0), 4)} />
        <circle fill={blue} {...svgCircle(diagonal ? xy(2, 0) : xy(0, 1), 4)} />
      </svg>
      {diagonal
        ? "초록 점선 위에서는 선분이 수평입니다. 주황 점선 위에서는 오른쪽으로 1만큼 갈 때 아래로 1만큼 기웁니다. 파란 두 선은 이 방향을 따라갑니다."
        : "x가 0인 세로줄을 보세요. 높이와 무관하게 선분이 수평입니다. 파란 두 포물선의 가장 낮은 점도 이 줄 위에 있습니다."}
    </RebuiltFigure>
  )
}

export function TangentExample() {
  const [step, setStep] = useState<"1" | "0.5">("1")
  const h = Number(step)
  const xy: Point = (x, y) => [36 + 234 * x, 180 - 80 * (y - 1)]
  return (
    <RebuiltFigure
      label="지수 함수와 첫 접선"
      title="같은 출발점에서 한 걸음만 가면?"
      source={{
        name: "MIT 18.03SC, Motivation and Implementation of Euler’s Method, 1쪽과 2쪽",
        href: numerical + "#page=2",
      }}
      note="원문의 지수 함수와 접선을 그렸습니다. 선분의 길이는 한 걸음에서 생긴 오차입니다."
    >
      <Choices
        label="한 걸음의 폭 h"
        value={step}
        onChange={setStep}
        options={[
          { value: "1", label: "1" },
          { value: "0.5", label: "0.5" },
        ]}
      />
      <svg
        viewBox="0 0 300 212"
        style={paper}
        role="img"
        aria-label="점 (0, 1)을 지나는 주황색 접선보다 파란색 지수 함수가 더 빠르게 증가합니다."
      >
        <g fill="var(--study-ink)" textAnchor="middle" fontSize="14">
          {[1, 1.5, 2, 2.5, 3].map((y) => (
            <g key={y}>
              <line
                {...svgLine(xy(0, y), xy(1, y))}
                stroke="var(--study-grid)"
              />
              <text x="15" y={xy(0, y)[1] + 5}>
                {y}
              </text>
            </g>
          ))}
          {[0, 0.5, 1].map((x) => (
            <g key={x}>
              <line
                {...svgLine(xy(x, 1), xy(x, 3))}
                stroke="var(--study-grid)"
              />
              <text x={xy(x, 1)[0]} y="200">
                {x}
              </text>
            </g>
          ))}
          <text x="290" y="200">
            x
          </text>
        </g>
        <polyline
          fill="none"
          stroke={blue}
          strokeWidth="3"
          points={curve(xy, Math.exp, 0, 1)}
        />
        <line stroke={rust} strokeWidth="3" {...svgLine(xy(0, 1), xy(1, 2))} />
        <line
          strokeWidth="2"
          strokeDasharray="3 2"
          stroke="var(--study-ink)"
          {...svgLine(xy(h, h + 1), xy(h, Math.exp(h)))}
        />
        <circle fill={blue} {...svgCircle(xy(h, Math.exp(h)), 5)} />
        <circle fill={rust} {...svgCircle(xy(h, h + 1), 5)} />
      </svg>
      <div aria-live="polite">
        접선 {h + 1} · 곡선 {Math.exp(h).toFixed(4)} · 차이{" "}
        {(Math.expm1(h) - h).toFixed(4)}
      </div>
    </RebuiltFigure>
  )
}

// A real cube root gives both the positive and negative branches.
export function departure(t: number, wait: number) {
  return Math.pow((2 * Math.max(0, t - wait)) / 3, 1.5)
}

export function UniquenessExample() {
  const [delay, setDelay] = useState<"0" | "1" | "2">("0")
  const wait = Number(delay)
  const xy: Point = (t, y) => [38 + 112 * t, 114 - 61 * y]
  return (
    <RebuiltFigure
      label="같은 초기값을 갖는 세 해"
      title="처음에는 모두 0인데 언제 갈라질까요?"
      source={{
        name: "위치타주립대 M555, 예제 2.4.3",
        href: "https://www.math.wichita.edu/math555/ch2/2_4_LinearAndNonlinearEquations.html#Example-2.4.3",
      }}
      note="예제의 영해와 양쪽 해를 그렸습니다. 기다리는 시간과 표시 범위를 바꿔 비교합니다."
    >
      <Choices
        label="기다리는 시간"
        value={delay}
        onChange={setDelay}
        options={(["0", "1", "2"] as const).map((value) => ({
          value,
          label: value,
        }))}
      />
      <svg
        style={paper}
        viewBox="0 0 300 242"
        role="img"
        aria-label={`시각 ${wait}까지 세 해가 0에서 겹치고 그 뒤에는 위와 아래로 갈라지는 두 해와 계속 0인 해가 있습니다.`}
      >
        <g fill="var(--study-ink)" textAnchor="middle" fontSize="14">
          {[-1, 0, 1].map((y) => (
            <g key={y}>
              <line
                stroke="var(--study-border)"
                {...svgLine(xy(0, y), xy(2, y))}
              />
              <text x="17" y={xy(0, y)[1] + 5}>
                {y}
              </text>
            </g>
          ))}
          {[0, 1, 2].map((t) => (
            <g key={t}>
              <line
                stroke="var(--study-border)"
                {...svgLine(xy(t, -1.6), xy(t, 1.6))}
              />
              <text x={xy(t, 0)[0]} y="232">
                {t}
              </text>
            </g>
          ))}
          <text x="285" y="232">
            t
          </text>
        </g>
        {[1, -1].map((sign) => (
          <polyline
            key={sign}
            points={curve(xy, (t) => sign * departure(t, wait), 0, 2)}
            fill="none"
            stroke={sign === 1 ? blue : rust}
            strokeWidth="3"
          />
        ))}
        <line
          stroke={green}
          strokeWidth="3"
          strokeDasharray="6 4"
          {...svgLine(xy(0, 0), xy(2, 0))}
        />
        <circle fill="var(--study-ink)" {...svgCircle(xy(wait, 0), 4)} />
      </svg>
      <div aria-live="polite">
        {wait === 2
          ? "관찰을 끝내는 t = 2까지 세 해가 겹칩니다."
          : `t = 2에서 위쪽 해는 ${departure(2, wait).toFixed(4)}, 가운데는 0, 아래쪽 해는 −${departure(2, wait).toFixed(4)}입니다.`}
      </div>
    </RebuiltFigure>
  )
}
