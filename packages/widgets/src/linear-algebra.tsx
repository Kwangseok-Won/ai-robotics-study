"use client"

import { useId, useState } from "react"
import { buttonPlane, planeMotion } from "@workspace/kinematics/linear-algebra"
import { arrow, Choices, RangeField, Values } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

// A chart of the plane in the ordered basis (a1,a2). Longest path runs
// through (-3,-3), because the redundant control subtracts t from c and d.
const xy = (c: number, d: number): [number, number] => [
  185 + 43 * c + 13 * d,
  116 - 6 * c - 40 * d,
]
const grid = [-3, -2, -1, 0, 1, 2]
const presets = [
  { value: "sum", label: "두 배와 한 배", input: [2, 1, 0] },
  { value: "reverse", label: "반대 방향", input: [-1, 0.5, 0] },
  { value: "swap", label: "세 번째 명령", input: [2, 1, 1] },
  { value: "loop", label: "원점으로", input: [0, 0, 1] },
] as const

function tuple(values: readonly number[]) {
  return "(" + values.join(", ") + ")"
}

export function LinearAlgebraLab() {
  const id = useId()
  const [[c, d, t], setInput] = useState<readonly [number, number, number]>(
    presets[0].input
  )
  const { command, point, residual } = planeMotion(c, d, t)
  const [u, v] = command
  const from = xy(0, 0),
    first = xy(u, 0),
    second = xy(u, v),
    target = xy(c, d)
  const legs = [
    { color: "var(--study-blue)", vector: arrow(from, first, 10) },
    { color: "var(--study-orange)", vector: arrow(first, second, 10) },
    { color: "var(--study-violet)", vector: arrow(second, target, 10) },
  ]
  return (
    <RebuiltFigure
      label="세 이동 명령의 선형결합"
      title="경로를 바꿔도 같은 점에 닿을까요?"
      source={{
        name: "Gilbert Strang, Introduction to Linear Algebra 6판, 머리말 v쪽부터 vii쪽",
        href: "https://math.mit.edu/~gs/linearalgebra/ila6/Introduction%20to%20Linear%20Algebra%206th%20edition_02.pdf#page=2",
      }}
      note="원문의 세 열로 계산했습니다. 격자는 앞의 두 열을 기준으로 그렸고 경로와 조절 범위는 수업에서 정했습니다."
    >
      <Choices
        label="예제"
        value={
          presets.find(
            (p) => p.input[0] === c && p.input[1] === d && p.input[2] === t
          )?.value ?? null
        }
        options={presets}
        onChange={(key) =>
          setInput(presets.find((p) => p.value === key)!.input)
        }
      />
      <svg
        viewBox="0 0 330 278"
        role="img"
        aria-label={
          "원점에서 명령 " +
          tuple(command) +
          "을 따라 이동한 결과 " +
          tuple(point)
        }
        style={{
          display: "block",
          width: "100%",
          maxWidth: 430,
          margin: "0 auto",
        }}
      >
        <rect width="330" height="278" rx="12" fill="var(--study-panel)" />
        <polygon
          points={svgPoints([xy(-2, -2), xy(2, -2), xy(2, 2), xy(-2, 2)])}
          fill="var(--study-green-soft)"
        />
        {grid.map((i) => (
          <g
            key={i}
            stroke={i === 0 ? "var(--study-line)" : "var(--study-grid)"}
            strokeWidth={i === 0 ? 1.5 : 1}
          >
            <line {...svgLine(xy(-3, i), xy(2, i))} />
            <line {...svgLine(xy(i, -3), xy(i, 2))} />
          </g>
        ))}
        <g fontSize="14" fontWeight={600} textAnchor="middle">
          <text x="290" y="109" fill="var(--study-blue)">
            a₁
          </text>
          <text x="211" y="23" fill="var(--study-orange)">
            a₂
          </text>
          <text x="170" y="135" fill="var(--study-ink)">
            O
          </text>
        </g>
        <line
          {...svgLine(from, target)}
          stroke="var(--study-green)"
          strokeWidth="2"
          strokeDasharray="5 4"
        />
        {legs.map(
          ({ color, vector }) =>
            vector && (
              <g key={color}>
                <line {...vector.line} stroke={color} strokeWidth="3.5" />
                <polygon points={vector.head} fill={color} />
              </g>
            )
        )}
        <circle {...svgCircle(from, 3.5)} fill="var(--study-ink)" />
        <circle
          {...svgCircle(target, 7)}
          fill="none"
          strokeWidth="3"
          stroke="var(--study-green)"
        />
      </svg>
      <p>
        검은 점 O에서 파란 a₁, 주황 a₂, 보라 a₃ 순으로 움직입니다. 초록 고리가
        도착점입니다. 한 칸은 해당 방향의 벡터 한 개입니다.
      </p>
      <RangeField
        id={id + "-c"}
        label="기저 좌표 c"
        min={-2}
        max={2}
        step={0.5}
        value={c}
        display={c}
        onChange={(value) => setInput([value, d, t])}
      />
      <RangeField
        id={id + "-d"}
        label="기저 좌표 d"
        min={-2}
        max={2}
        step={0.5}
        value={d}
        display={d}
        onChange={(value) => setInput([c, value, t])}
      />
      <RangeField
        id={id + "-t"}
        label="대체할 양 t"
        min={0}
        max={1}
        step={0.5}
        value={t}
        display={t}
        onChange={(value) => setInput([c, d, value])}
      />
      <div aria-live="polite">
        <Values
          items={[
            ["실제 명령 (c − t, d − t, t)", tuple(command)],
            ["도착점 (x, y, z)", tuple(point)],
            ["평면 확인 2x − 3y + 5z", String(residual)],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

const scaleSteps = [-1, -0.5, 0, 0.5, 1]

export function RankLab() {
  const [s, setS] = useState(0)
  const id = useId()
  const { rank, second, coordinates } = buttonPlane(s)
  const at = (c: number, d: number): [number, number] => {
    const [x, y] = coordinates(c, d)
    return [156 + 62 * x + 16 * y, 104 - 6 * x - 66 * y]
  }
  const a = arrow(at(0, 0), at(1, 0), 12)!
  const b = arrow(at(0, 0), at(0, 1), 9)!
  const shape = rank === 2 ? "평면" : "직선"
  return (
    <RebuiltFigure
      label="두 버튼이 만드는 열공간과 랭크"
      title="둘째 버튼이 첫째와 같아지면?"
      source={{
        name: "Strang 6판 머리말 vi쪽",
        href: "https://math.mit.edu/~gs/linearalgebra/ila6/Introduction%20to%20Linear%20Algebra%206th%20edition_02.pdf#page=3",
      }}
      note="교재의 두 열에서 시작해 둘째 열을 바꾸는 실험을 덧붙였습니다."
    >
      <svg
        role="img"
        aria-label={"두 버튼으로 갈 수 있는 곳은 " + shape + ", 랭크 " + rank}
        viewBox="0 0 312 208"
        style={{
          width: "100%",
          maxWidth: 370,
          display: "block",
          margin: "auto",
        }}
      >
        <rect rx="10" width="312" height="208" fill="var(--study-panel)" />
        {rank === 2 ? (
          <>
            <polygon
              points={svgPoints([at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)])}
              fill="var(--study-green-soft)"
            />
            {scaleSteps.map((i) => (
              <g key={i} stroke="var(--study-cyan)" strokeWidth="1.2">
                <line {...svgLine(at(-1, i), at(1, i))} />
                <line {...svgLine(at(i, -1), at(i, 1))} />
              </g>
            ))}
          </>
        ) : (
          <line
            {...svgLine(at(-1, -1), at(1, 1))}
            stroke="var(--study-green)"
            strokeWidth={5}
          />
        )}
        <line {...a.line} stroke="var(--study-blue)" strokeWidth={6} />
        <polygon points={a.head} fill="var(--study-blue)" />
        <line
          {...b.line}
          stroke="var(--study-orange)"
          strokeWidth={3}
          strokeDasharray="6 3"
        />
        <polygon points={b.head} fill="var(--study-orange)" />
        <circle {...svgCircle(at(0, 0), 4)} fill="var(--study-ink)" />
        <g fontSize={16} fontWeight={600} textAnchor="middle">
          <text x="218" y="119" fill="var(--study-blue)">
            a₁
          </text>
          <text x={at(0, 1)[0]} y={at(0, 1)[1] - 10} fill="var(--study-orange)">
            b₂
          </text>
        </g>
      </svg>
      <RangeField
        id={id}
        label="섞는 비율 s"
        value={s}
        display={s}
        min={0}
        max={1}
        step={0.5}
        onChange={setS}
      />
      <div aria-live="polite">
        <Values
          items={[
            ["파란 실선 a₁", "(2, 3, 1)"],
            ["주황 점선 b₂", tuple(second)],
            ["열공간", shape + " · 랭크 " + rank],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}
