"use client"

import { useState } from "react"
import { Choices, Values, Verdict, arrow } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"

const scales = [1, 2, 4] as const
const errors = [
  [1, 1],
  [-1, -1],
  [1, 0],
  [-1, 0],
] as const

/** Enlarge only the horizontal basis. Coordinates of a displacement and
 * components of the temperature differential scale in opposite directions. */
export function basisAt(s: number) {
  const vx = 2 / s
  const rx = 3 * s
  const ry = -2
  const delta = rx * vx + ry
  const points = errors.map(([x, y]) => ({
    x: x / s,
    y,
    change: rx * (x / s) + ry * y,
  }))
  // These four equally probable position errors have zero mean.
  const meanProduct = (a: "x" | "y", b: "x" | "y") =>
    points.reduce((total, p) => total + p[a] * p[b], 0) / points.length
  const xx = meanProduct("x", "x")
  const xy = meanProduct("x", "y")
  const yy = meanProduct("y", "y")
  const variance = rx * rx * xx + 2 * rx * ry * xy + ry * ry * yy
  return { vx, rx, ry, gradientX: 3 / s, delta, xx, xy, yy, variance, points }
}

type Reading = ReturnType<typeof basisAt>
const blue = "var(--fr-accent)"
const red = "var(--fr-force)"
const green = "var(--fr-stick)"
const grid = "var(--fr-border)"
const axis = "var(--fr-faint)"
const plot = {
  display: "block",
  width: "100%",
  maxWidth: "23rem",
  margin: "0.5rem auto",
}
const movement = arrow([36, 132], [148, 76], 12)!

function Movement({ s, data }: { s: number; data: Reading }) {
  return (
    <svg
      viewBox="0 0 300 200"
      style={plot}
      fill="currentColor"
      fontSize={13}
      role="img"
      aria-label={`가로 한 칸이 ${s} m입니다. 오른쪽 ${data.vx}칸, 위쪽 1칸을 이동하면 20 °C에서 ${20 + data.delta} °C가 됩니다.`}
    >
      <path d="M36 20H260M36 76H260M36 132H260" stroke={grid} />
      {Array.from({ length: 4 / s + 1 }, (_, i) => (
        <g key={i} transform={`translate(${36 + 56 * s * i} 0)`}>
          <path d="M0 20V138" stroke={grid} />
          <text textAnchor="middle" y="154">
            {i}
          </text>
        </g>
      ))}
      <text x={12} y={16}>
        +y
      </text>
      <text x={19} y={81} textAnchor="middle">
        1
      </text>
      <text x={273} y={137}>
        +x
      </text>
      <path
        d="M36 132H148V76"
        fill="none"
        stroke={axis}
        strokeDasharray="3 3"
        strokeWidth={2}
      />
      <line {...movement.line} stroke={blue} strokeWidth={4} />
      <polygon points={movement.head} fill={blue} />
      <circle cx={36} cy={132} r={4} fill={blue} />
      <text x={42} y={89}>
        20 °C
      </text>
      <text x={148} y={56} fill={red} fontWeight={600} textAnchor="middle">
        {20 + data.delta} °C
      </text>
      <text x={162} y={108} fill={blue}>
        가로 {data.vx}칸
      </text>
      <path
        d={`M36 166v6h${56 * s}v-6`}
        stroke={green}
        strokeWidth={2}
        fill="none"
      />
      <text x={36 + 28 * s} y={191} fill={green} textAnchor="middle">
        {s} m
      </text>
    </svg>
  )
}

function ErrorPlot({ data }: { data: Reading }) {
  return (
    <svg
      viewBox="0 0 300 200"
      style={plot}
      fill="currentColor"
      fontSize={13}
      role="img"
      aria-label={`가로 오차의 크기는 ${data.points[0]!.x}칸입니다. 온도 오차는 ${data.points.map((p) => p.change).join(", ")} °C입니다.`}
    >
      <path d="M90 20V172M210 20V172M70 36H230M70 156H230" stroke={grid} />
      <path d="M150 15V170M68 96H232" stroke={axis} strokeDasharray="4 3" />
      <circle cx={150} cy={96} r={3} />
      <text x="150" y="14" textAnchor="middle">
        +y
      </text>
      <text x="242" y="73">
        +x
      </text>
      {[-1, 0, 1].map((x) => (
        <text key={x} x={150 + 60 * x} y={190} textAnchor="middle">
          {x}
        </text>
      ))}
      {data.points.map(({ x, y, change }) => (
        <g
          key={change}
          transform={`translate(${150 + 60 * x} ${96 - 60 * y})`}
          fill={change > 0 ? red : blue}
        >
          <circle r={5} />
          <text
            x={x > 0 ? 11 : -11}
            y={4}
            textAnchor={x > 0 ? "start" : "end"}
            fontWeight={600}
          >
            {change > 0 ? "+" : "−"}
            {Math.abs(change)} °C
          </text>
        </g>
      ))}
    </svg>
  )
}

export function BasisLab() {
  const [scale, setScale] = useState("2")
  const [mode, setMode] = useState("motion")
  const s = Number(scale)
  const data = basisAt(s)
  return (
    <RebuiltFigure
      label="기저와 온도 센서"
      title="가로 눈금을 바꿔도 온도계는 같은 값을 가리킬까요?"
      source={{
        name: "Covariance and contravariance of vectors의 Definition 절",
        href: "https://en.wikipedia.org/w/index.php?title=Covariance_and_contravariance_of_vectors&oldid=1386442413#Definition",
      }}
      note="이동 거리와 온도 식, 네 가지 위치 오차는 이 수업에서 정했습니다."
    >
      <Choices
        label="표시"
        value={mode}
        options={[
          { value: "motion", label: "로봇 이동" },
          { value: "errors", label: "위치 오차" },
        ]}
        onChange={setMode}
      />
      <Choices
        label="가로 한 칸"
        value={scale}
        options={scales.map((v) => ({ value: String(v), label: v + " m" }))}
        onChange={setScale}
      />
      {mode === "motion" ? (
        <>
          <Movement s={s} data={data} />
          <p>
            파란 화살표는 실제 이동입니다. 초록색 눈금이 가로 한 칸이고 세로 한
            칸은 항상 1 m입니다.
          </p>
        </>
      ) : (
        <>
          <ErrorPlot data={data} />
          <p>
            이 그림은 가로와 세로를 칸 수로 표시합니다. 각 점은 위치 오차이고
            옆의 숫자는 그때의 온도 오차입니다.
          </p>
        </>
      )}
      <div role="status">
        {mode === "motion" ? (
          <>
            <Values
              items={[
                ["이동 v′ (칸)", `(${data.vx}, 1)`],
                ["온도 변화율 r′ (°C/칸)", `(${data.rx}, −2)`],
              ]}
            />
            <Verdict tone="stick">
              온도 차 {data.rx} × {data.vx} − 2 × 1 = {data.delta} °C
            </Verdict>
          </>
        ) : (
          <>
            <Values
              items={[
                ["가로 분산", data.xx + " 칸²"],
                ["세로 분산", data.yy + " 칸²"],
                ["가로와 세로의 공분산", data.xy + " 칸²"],
              ]}
            />
            <Verdict tone="stick">온도 오차의 분산 {data.variance} °C²</Verdict>
          </>
        )}
      </div>
    </RebuiltFigure>
  )
}
