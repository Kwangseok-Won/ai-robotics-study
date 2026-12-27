"use client"

import { useState } from "react"
import {
  readings,
  sensorResidual,
  vmlsContour,
  vmlsLoss,
} from "@workspace/kinematics/projection-lab"
import { Choices, Values, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Pair = readonly [number, number]

const paper = {
  display: "block",
  width: "100%",
  maxWidth: 390,
  background: "var(--study-panel)",
  borderRadius: 10,
  margin: "0.7rem auto",
}
const blue = "var(--study-blue)"
const rust = "var(--study-orange)"
const green = "var(--study-cyan)"
const ink = "var(--study-ink)"
const book = "https://web.stanford.edu/~boyd/vmls/vmls.pdf#page="

function Grid({
  scale,
  ticks,
  labels,
}: {
  scale: number
  ticks: number[]
  labels: PairLabels
}) {
  return (
    <g fill={ink} fontSize={12}>
      {ticks.map((t) => {
        const x = svgNum(158 + t * scale),
          y = svgNum(150 - t * scale)
        return (
          <g key={t}>
            <path
              d={"M" + x + " 30 V270 M38 " + y + " H278"}
              stroke="var(--study-blue)"
            />
            <text x={x} y={286} textAnchor="middle">
              {t + labels.offset}
            </text>
            <text x={30} y={y + 4} textAnchor="end">
              {t + labels.offset}
            </text>
          </g>
        )
      })}
      <rect x="38" y="30" width="240" height="240" fill="none" stroke={ink} />
      <text x={38} y={20}>
        {labels.vertical}
      </text>
      <text x={278} y={305} textAnchor="end">
        {labels.horizontal}
      </text>
    </g>
  )
}
type PairLabels = { offset: number; vertical: string; horizontal: string }

function SensorPlane() {
  const [choice, choose] = useState("1.8")
  const x = Number(choice)
  const { a, b, dot, squared } = sensorResidual(x)
  const point = (u: number, v: number): Pair => [
    158 + 400 * (u - 2),
    150 - 400 * (v - 2),
  ]
  const candidate = point(x, x)
  const mean = (readings[0] + readings[1]) / 2
  const observed = point(...readings)
  const foot = point(mean, mean)
  return (
    <RebuiltFigure
      label="두 센서의 측정 평면"
      title="어느 예측값이 측정점에 가장 가까울까요?"
      source={{
        name: "Boyd와 Vandenberghe, VMLS 226쪽, 열벡터로 보는 최소제곱법",
        href: book + "236",
      }}
      note="열벡터의 선형결합을 0° 센서의 측정 평면에 표시했습니다. 측정값과 후보는 이 수업에서 정했습니다."
    >
      <Choices
        label="동쪽 좌표"
        value={choice}
        onChange={choose}
        options={["1.8", "2.0", "2.2"].map((value) => ({
          value,
          label: value + " m",
        }))}
      />
      <svg
        viewBox="0 0 306 316"
        role="img"
        aria-label={
          "측정점 (2.1, 1.9)에서 대각선 위 예측점 (" +
          choice +
          ", " +
          choice +
          ")까지의 거리와 수선의 길이"
        }
        style={paper}
      >
        <Grid
          scale={400}
          ticks={[-0.2, -0.1, 0, 0.1, 0.2]}
          labels={{
            offset: 2,
            vertical: "둘째 센서 (m)",
            horizontal: "첫째 센서 (m)",
          }}
        />
        <line
          {...svgLine(point(1.7, 1.7), point(2.3, 2.3))}
          stroke={blue}
          strokeWidth={3}
        />
        <line {...svgLine(observed, foot)} stroke={green} strokeWidth={3} />
        <path
          d="M166 142 L174 150 L166 158"
          fill="none"
          stroke={green}
          strokeWidth={2}
        />
        {x !== mean && (
          <line
            {...svgLine(observed, candidate)}
            stroke={rust}
            strokeWidth={2.5}
            strokeDasharray="6 4"
          />
        )}
        <circle {...svgCircle(foot, 4)} fill={green} />
        <circle
          {...svgCircle(candidate, 7)}
          stroke={rust}
          strokeWidth={3}
          fill="none"
        />
        <circle {...svgCircle(observed, 5)} fill={ink} />
        <g fontSize="13" fontWeight="600">
          <text x="47" y="52" fill={blue}>
            가능한 예측값
          </text>
          <text x="45" y="138" fill={green}>
            수선의 발 (2, 2)
          </text>
          <text x="186" y="212" fill={ink}>
            측정점
          </text>
          <text x="186" y="229" fill={ink}>
            (2.1, 1.9)
          </text>
        </g>
      </svg>
      <div aria-live="polite">
        <Values
          items={[
            ["잔차", "(" + fmt(a) + ", " + fmt(b) + ") m"],
            ["(1, 1)과 잔차의 내적", fmt(dot) + " m"],
            ["잔차 제곱합", fmt(squared) + " m²"],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

const examples = [
  { value: "outer", label: "첫째와 셋째 식", point: [0.5, -0.5] },
  { value: "best", label: "최소제곱 해", point: [1 / 3, -1 / 3] },
  { value: "zero", label: "원점", point: [0, 0] },
] as const

function LevelCurves() {
  const [value, select] = useState<string>("outer")
  const [u, v] = examples.find((item) => item.value === value)!.point
  const point = ([x, y]: Pair): Pair => [158 + 80 * x, 150 - 80 * y]
  const loss = vmlsLoss([u, v])
  return (
    <RebuiltFigure
      label="VMLS 예제의 잔차 제곱합 등고선"
      title="세 식을 함께 고려하면 어느 점으로 이동할까요?"
      source={{
        name: "Boyd와 Vandenberghe, VMLS 228쪽 그림 12.1",
        href: book + "238",
      }}
      note="원문의 세 식에서 등고선을 다시 계산했습니다. 잔차 제곱합이 1인 안쪽 타원과 세 후보를 추가했습니다."
    >
      <Choices
        label="맞춰 볼 조건"
        value={value}
        onChange={select}
        options={examples}
      />
      <svg
        viewBox="0 0 306 316"
        style={paper}
        role="img"
        aria-label={
          "잔차 제곱합 등고선의 중심은 (1/3, −1/3)입니다. 선택한 점의 제곱합은 " +
          fmt(loss, 3) +
          "입니다."
        }
      >
        <Grid
          scale={80}
          ticks={[-1, 0, 1]}
          labels={{
            offset: 0,
            vertical: "둘째 미지수 v",
            horizontal: "첫째 미지수 u",
          }}
        />
        {[1 / 3, 1, 2, 3, 4].map((level) => (
          <polygon
            key={level}
            points={svgPoints(
              Array.from({ length: 120 }, (_, i) =>
                point(vmlsContour(level, (2 * Math.PI * i) / 120))
              )
            )}
            fill="none"
            stroke={level === 1 / 3 ? green : blue}
            strokeWidth={level === 1 / 3 ? 2.5 : 1.5}
          />
        ))}
        <circle {...svgCircle(point([1 / 3, -1 / 3]), 4)} fill={ink} />
        <circle
          {...svgCircle(point([u, v]), 7)}
          stroke={rust}
          strokeWidth={3}
          fill="none"
        />
        <text x="48" y="52" fontSize={13} fill={ink}>
          중심의 최솟값 2/3
        </text>
      </svg>
      <div aria-live="polite">
        <Values
          items={[
            [
              "선택한 점",
              value === "best"
                ? "(1/3, −1/3)"
                : "(" + fmt(u, 1) + ", " + fmt(v, 1) + ")",
            ],
            ["잔차 제곱합", fmt(loss, 3)],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

export function ProjectionLab() {
  return (
    <>
      <SensorPlane />
      <LevelCurves />
    </>
  )
}
