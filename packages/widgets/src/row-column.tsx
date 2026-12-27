"use client"

import { useId, useState } from "react"
import type { Vec2 } from "@workspace/kinematics"

import { arrow, Choices, RangeField } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum } from "./svg-number"

const blue = "var(--fr-accent)"
const rose = "var(--fr-force)"
const green = "var(--fr-stick)"
const goal: Vec2 = [0, 3]
const presets: readonly Vec2[] = [
  [0, 0],
  [1, 0],
  [1, 1],
  [1, 2],
]
const pair = ([a, b]: Vec2) => "(" + a + ", " + b + ")"

// The same input supplies coordinates in the row picture and
// multipliers of the columns in the output picture.
export function rowColumn(input: Vec2) {
  const [x, y] = input
  const first: Vec2 = [2 * x, -x]
  const second: Vec2 = [-y, 2 * y]
  const result: Vec2 = [first[0] + second[0], first[1] + second[1]]
  const matches = [result[0] === goal[0], result[1] === goal[1]] as const
  return { first, second, result, matches }
}

function Move({
  from,
  to,
  color,
  twice,
}: {
  from: Vec2
  to: Vec2
  color: string
  twice?: boolean
}) {
  // Keep the intermediate arrowhead in MIT's two-copy construction.
  if (twice) {
    const middle: Vec2 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]
    return (
      <>
        <Move from={from} to={middle} color={color} />
        <Move from={middle} to={to} color={color} />
      </>
    )
  }
  const shape = arrow(from, to, 13)
  if (!shape) return null
  return (
    <g>
      <line {...shape.line} stroke={color} strokeWidth="3.5" />
      <polygon points={shape.head} fill={color} />
    </g>
  )
}

const plots = {
  row: {
    ticks: [-1, 0, 1, 2, 3],
    unit: 41,
    min: -1,
    max: 3,
    horizontal: "x",
    vertical: "y",
  },
  column: {
    ticks: [-2, -1, 0, 1, 2, 3, 4],
    unit: 164 / 6,
    min: -2,
    max: 4,
    horizontal: "첫째",
    vertical: "둘째",
  },
}

function Plot({ input, view }: { input: Vec2; view: keyof typeof plots }) {
  const { first, result } = rowColumn(input)
  const row = view === "row"
  const { ticks, unit, min, max, horizontal, vertical } = plots[view]
  const point = ([x, y]: Vec2): Vec2 => [
    40 + (x - min) * unit,
    17 + (max - y) * unit,
  ]
  const current = row ? input : result
  const target: Vec2 = row ? [1, 2] : goal
  const heading = (row ? "행으로 본 입력 " : "열로 만든 출력 ") + pair(current)
  return (
    <div>
      <strong>{heading}</strong>
      <svg
        viewBox="0 0 248 211"
        role="img"
        aria-label={
          heading +
          (row ? ". 두 직선의 교점 " : ". 화살표가 도달할 목표 ") +
          pair(target)
        }
        style={{
          display: "block",
          margin: "auto",
          width: "100%",
          maxWidth: 320,
        }}
        fill="currentColor"
        fontSize={14}
      >
        {ticks.map((t) => (
          <g key={t} stroke={t === 0 ? "var(--fr-muted)" : "var(--fr-border)"}>
            <line {...svgLine(point([min, t]), point([max, t]))} />
            <line {...svgLine(point([t, min]), point([t, max]))} />
            <text
              stroke="none"
              x="26"
              y={svgNum(point([min, t])[1] + 5)}
              textAnchor="end"
            >
              {t}
            </text>
            <text
              stroke="none"
              x={svgNum(point([t, min])[0])}
              y="201"
              textAnchor="middle"
            >
              {t}
            </text>
          </g>
        ))}
        <text x={svgNum(point([0, max])[0] + 8)} y="12">
          {vertical}
        </text>
        <text x="214" y={svgNum(point([max, 0])[1] + 4)}>
          {horizontal}
        </text>
        {row ? (
          <>
            <line
              {...svgLine(point([min / 2, min]), point([max / 2, max]))}
              stroke={blue}
              strokeWidth="3"
            />
            <line
              {...svgLine(
                point([min, (3 + min) / 2]),
                point([max, (3 + max) / 2])
              )}
              stroke={rose}
              strokeDasharray="7 3"
              strokeWidth="3"
            />
          </>
        ) : (
          <>
            <Move
              from={point([0, 0])}
              to={point(first)}
              color={blue}
              twice={input[0] === 2}
            />
            <Move
              from={point(first)}
              to={point(result)}
              color={rose}
              twice={input[1] === 2}
            />
          </>
        )}
        <circle
          {...svgCircle(point(target), 10)}
          stroke={green}
          strokeWidth="2.5"
          fill="none"
        />
        <circle
          {...svgCircle(point(current), 4.5)}
          stroke="var(--fr-gap)"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  )
}

export function RowColumnLab() {
  const id = useId()
  const [input, setInput] = useState<Vec2>([1, 1])
  const [x, y] = input
  const { first, second, result, matches } = rowColumn(input)
  return (
    <RebuiltFigure
      label="두 직선의 교점과 두 열의 선형결합"
      title="어떤 입력이 목표 (0, 3)을 만들까요?"
      source={{
        name: "MIT 18.06SC, The Geometry of Linear Equations, 그림 1과 2",
        href: "https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/6913aa2f37dada8fdda334168b30339b_MIT18_06SCF11_Ses1.1sum.pdf#page=1",
      }}
      note="강의의 두 식을 그대로 사용했습니다. 행의 그림은 두 직선을, 열의 그림은 두 이동량을 이어서 더한 결과를 보여 줍니다. 배율이 2이면 같은 화살표를 두 번 이어 그립니다."
    >
      <Choices
        label="입력"
        options={presets.map((value) => ({
          value: pair(value),
          label: pair(value),
        }))}
        value={pair(input)}
        onChange={(value) => setInput(presets.find((p) => pair(p) === value)!)}
      />
      <RangeField
        id={id + "-x"}
        label="첫째 배율 x"
        min={0}
        max={2}
        step={0.25}
        display={x}
        value={x}
        onChange={(v) => setInput([v, y])}
      />
      <RangeField
        id={id + "-y"}
        label="둘째 배율 y"
        min={0}
        max={2}
        step={0.25}
        display={y}
        value={y}
        onChange={(v) => setInput([x, v])}
      />
      <div style={{ textAlign: "center", margin: "0.8rem 0" }}>
        ● 현재 값　<span style={{ color: green }}>○ 찾을 값</span>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(100%, 14rem), 1fr))",
          gap: "1rem",
          textAlign: "center",
        }}
      >
        <div>
          <Plot input={input} view="row" />
          <div style={{ color: blue }}>실선　2x − y = 0</div>
          <div style={{ color: rose }}>점선　−x + 2y = 3</div>
        </div>
        <div>
          <Plot input={input} view="column" />
          <div style={{ color: blue }}>
            첫째 열 × {x} = {pair(first)}
          </div>
          <div style={{ color: rose }}>
            둘째 열 × {y} = {pair(second)}
          </div>
        </div>
      </div>
      <div aria-live="polite" style={{ marginTop: "0.85rem" }}>
        <strong>
          {matches[0] && matches[1]
            ? "두 식을 모두 만족합니다."
            : matches[0]
              ? "첫째 식만 맞습니다."
              : matches[1]
                ? "둘째 식만 맞습니다."
                : "두 식 모두 맞지 않습니다."}
        </strong>{" "}
        첫째 성분은 {result[0]}, 둘째 성분은 {result[1]}입니다.
      </div>
    </RebuiltFigure>
  )
}
