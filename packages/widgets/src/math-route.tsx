"use client"

import { useId, useState } from "react"

import { Choices, RangeField, Values } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

const portal =
  "https://en.wikipedia.org/w/index.php?title=Portal:Mathematics&oldid=1338430455"
const plot = {
  display: "block",
  width: "100%",
  maxWidth: "27rem",
  margin: "auto",
}

// The warehouse has 5 × 4 intersections. Index them by the remaining west
// and north steps, starting at the box. Count its empty route once.
const counts: number[][] = []
for (let n = 0; n <= 3; n++) {
  const row: number[] = []
  for (let w = 0; w <= 4; w++) {
    row.push(n === 0 || w === 0 ? 1 : counts[n - 1]![w]! + row[w - 1]!)
  }
  counts.push(row)
}

const total = counts[3]![4]!
const northFirst = counts[2]![4]!
type Point = [number, number]

// At each junction, all paths starting north precede those starting west.
// Select the requested path by skipping whole blocks of continuations.
export function warehouseRoute(rank: number) {
  if (!Number.isInteger(rank) || rank < 1 || rank > total)
    throw new RangeError("Route number outside the warehouse map")
  let w = 4
  let n = 3
  const points: Point[] = [[w, n]]
  const steps: string[] = []
  while (w || n) {
    const north = n > 0 ? counts[n - 1]![w]! : 0
    if (rank <= north) {
      n--
      steps.push("북")
    } else {
      rank -= north
      w--
      steps.push("서")
    }
    points.push([w, n])
  }
  return { points, steps }
}

function gridPoint([w, n]: Point): Point {
  return [52 + w * 54, 40 + n * 54]
}

function RouteCount() {
  const id = useId()
  const [rank, select] = useState(1)
  const { points, steps } = warehouseRoute(rank)
  const directions = steps.join(" → ")
  const size = steps[0] === "북" ? northFirst : total - northFirst
  return (
    <RebuiltFigure
      label="센서와 상자를 잇는 최단 경로"
      title="일곱 칸을 걷는 순서는 몇 가지일까요?"
      source={{
        name: "영문 위키백과 수학 포털, Topics in mathematics",
        href: portal + "#Topics_in_mathematics",
      }}
      note="기하학과 이산수학이 같은 이동을 어떻게 다루는지 비교하기 위해 이 수업의 창고에 격자를 그렸습니다. 선분 하나의 길이는 1 m입니다."
    >
      <svg
        viewBox="0 0 320 240"
        style={plot}
        role="img"
        aria-label={`센서에서 상자까지 ${rank}번 경로는 ${directions} 순서입니다. 첫걸음이 같은 경로는 ${size}개입니다.`}
        fill="currentColor"
        fontSize={15}
        textAnchor="middle"
      >
        <text x={54} y={17}>
          상자 (−2, 4)
        </text>
        <text x={266} y={235}>
          센서 (2, 1)
        </text>
        <path
          d="M52 40H268M52 94H268M52 148H268M52 202H268M52 40V202M106 40V202M160 40V202M214 40V202M268 40V202"
          stroke="var(--fr-faint)"
          strokeWidth={2}
        />
        <line
          x1={52}
          y1={40}
          x2={268}
          y2={202}
          stroke="var(--fr-force)"
          strokeWidth={2.5}
          strokeDasharray="5 4"
        />
        <polyline
          points={svgPoints(points.map(gridPoint))}
          stroke="var(--fr-accent)"
          strokeWidth={6}
          strokeLinejoin="round"
          fill="none"
        />
        {counts.flatMap((row, n) =>
          row.map((count, w) => {
            const [x, y] = gridPoint([w, n])
            const onRoute = points.some(([a, b]) => a === w && b === n)
            return (
              <g key={n * 5 + w} transform={`translate(${x} ${y})`}>
                <circle
                  r={15}
                  fill="var(--fr-gap)"
                  stroke={onRoute ? "var(--fr-accent)" : "var(--fr-faint)"}
                  strokeWidth={onRoute ? 3 : 1}
                />
                <text y={5} fontWeight={onRoute ? 700 : 400}>
                  {count}
                </text>
              </g>
            )
          })
        )}
        <text x={29} y={125}>
          북 ↑
        </text>
        <text x={157} y={232}>
          ← 서
        </text>
      </svg>
      <p>
        숫자는 그 점에서 상자까지 남은 최단 경로의 수입니다. 파란 실선은 선택한
        길이고 점선은 두 점을 바로 잇습니다.
      </p>
      <RangeField
        id={id}
        label="경로 번호"
        min={1}
        max={total}
        step={1}
        value={rank}
        display={`${rank} / ${total}`}
        onChange={select}
      />
      <Choices
        label="바로 보기"
        value={String(rank)}
        options={[1, northFirst, northFirst + 1, total].map((i) => ({
          value: String(i),
          label: i + "번",
        }))}
        onChange={(value) => select(Number(value))}
      />
      <div aria-live="polite">
        <p>{directions}</p>
        <strong>
          {steps[0]}쪽으로 출발하는 길은 {total}개 중 {size}개입니다.
        </strong>
      </div>
    </RebuiltFigure>
  )
}

const bases = [
  { base: 2, label: "2", color: "var(--fr-accent)" },
  { base: Math.E, label: "e", color: "var(--fr-stick)" },
  { base: 10, label: "10", color: "var(--fr-force)" },
]
const inputs = { "½": 0.5, "1": 1, "2": 2, e: Math.E, "8": 8, "10": 10 }
type Input = keyof typeof inputs
export function logAt(x: number, base: number) {
  return Math.log(x) / Math.log(base)
}
const chartPoint = (x: number, y: number): Point => [36 + 23 * x, 149 - 36 * y]

function LogPlot() {
  const [input, choose] = useState<Input>("8")
  const x = inputs[input]
  return (
    <RebuiltFigure
      label="밑이 다른 세 로그 함수"
      title="같은 수를 만들 때 몇 제곱이 필요할까요?"
      source={{
        name: "영문 위키백과 수학 포털, Logarithm",
        href: portal,
      }}
      note="포털에서 소개한 세 밑으로 함숫값을 계산했습니다. 창고 센서의 배율을 비교하도록 입력 범위를 0.5부터 10까지로 정했습니다."
    >
      <svg
        viewBox="0 0 320 226"
        role="img"
        style={plot}
        fill="currentColor"
        fontSize={14}
        aria-label={`밑 2, e, 10의 로그는 모두 (1, 0)을 지납니다. 입력 ${input}에서 각각 ${bases.map(({ base }) => logAt(x, base).toFixed(3)).join(", ")}입니다.`}
      >
        <text x={12} y={16}>
          지수
        </text>
        {[3, 2, 1, 0, -1].map((y) => (
          <g key={y}>
            <text x={21} y={154 - 36 * y} textAnchor="middle">
              {y}
            </text>
            <line
              x1={36}
              x2={266}
              y1={149 - 36 * y}
              y2={149 - 36 * y}
              stroke={y === 1 || y === 0 ? "currentColor" : "var(--fr-faint)"}
              strokeDasharray={y === 1 ? "3 3" : undefined}
            />
          </g>
        ))}
        <path d="M36 24V190" stroke="currentColor" />
        {[1, 2, 4, 6, 8, 10].map((i) => (
          <text key={i} x={36 + 23 * i} y={207} textAnchor="middle">
            {i}
          </text>
        ))}
        <text x={314} y={207} textAnchor="end">
          입력
        </text>
        <polyline
          points={svgPoints([chartPoint(x, 3.5), chartPoint(x, -1)])}
          stroke="currentColor"
          strokeDasharray="5 4"
        />
        {bases.map(({ base, label, color }) => {
          const point = (t: number) => chartPoint(t, logAt(t, base))
          return (
            <g key={label} fill={color}>
              <polyline
                points={svgPoints(
                  Array.from({ length: 191 }, (_, i) => point(0.5 + i / 20))
                )}
                strokeWidth={2.5}
                fill="none"
                stroke={color}
              />
              <circle {...svgCircle(point(base), 3.5)} />
              <circle
                {...svgCircle(point(x), 5.5)}
                fill="var(--fr-gap)"
                stroke={color}
                strokeWidth={2.5}
              />
              <text x={277} y={svgNum(point(10)[1] + 5)}>
                밑 {label}
              </text>
            </g>
          )
        })}
      </svg>
      <Choices
        label="입력"
        value={input}
        options={(["½", "1", "2", "e", "8", "10"] as const).map((v) => ({
          value: v,
          label: v,
        }))}
        onChange={choose}
      />
      <div aria-live="polite">
        <Values
          items={bases.map(({ base, label }) => [
            `밑 ${label}의 로그`,
            logAt(x, base).toFixed(3),
          ])}
        />
      </div>
    </RebuiltFigure>
  )
}

export function MathRouteLab({
  mode = "routes",
}: {
  mode?: "routes" | "logs"
}) {
  return mode === "logs" ? <LogPlot /> : <RouteCount />
}
