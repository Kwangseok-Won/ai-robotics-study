"use client"

import { useState } from "react"
import { Choices, Verdict, fmt } from "./friction-shared"
import {
  blur,
  blurSamples,
  blurWidths,
  cameraFrame,
  halve,
  kernel,
  type Frame,
  type Phase,
} from "./gaussian-filter"
import { LessonData } from "./lesson-data"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgNum, svgPoints } from "./svg-number"

function Weights({ sigma }: { sigma: number }) {
  const weights = kernel(sigma)
  const height = (x: number) =>
    svgNum(102 - 72 * Math.exp(-(x * x) / (2 * sigma * sigma)))
  const points = Array.from(
    { length: 81 },
    (_, i) => [12 + 1.6 * i, height((i - 40) / 20)] as const
  )
  return (
    <svg
      role="img"
      aria-label={`중심 높이를 1로 맞춘 곡선과 3×3 커널. 중앙 ${fmt(weights[1] ** 2, 4)}`}
      viewBox="0 0 320 128"
      fill="currentColor"
      textAnchor="middle"
      fontSize={12}
      style={{
        display: "block",
        width: "100%",
        maxWidth: "32rem",
        margin: "auto",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <text x={76} y={15}>
        중심에 대한 높이
      </text>
      <text x={238} y={15}>
        정규화한 가중치
      </text>
      <path
        d="M12 102H140 M12 66H140 M12 30H140"
        stroke="var(--fr-border)"
        strokeDasharray="3 2"
      />
      <text x={12} y={27}>
        1
      </text>
      <text x={12} y={62}>
        0.5
      </text>
      <text x={5} y={106}>
        0
      </text>
      <polyline
        points={svgPoints(points)}
        stroke="var(--fr-accent)"
        strokeWidth={2}
        fill="none"
      />
      {weights.map((w, i) => {
        const x = 44 + i * 32,
          y = height(i - 1)
        return (
          <g key={i}>
            <line
              x1={x}
              x2={x}
              y1={102}
              y2={y}
              stroke="var(--fr-cone)"
              strokeWidth={2}
            />
            <circle cx={x} cy={y} r={3.5} fill="var(--fr-cone)" />
            <text x={x} y={120}>
              {i - 1}
            </text>
            {weights.map((v, j) => (
              <g
                key={j}
                transform={`translate(${160 + j * 52} ${26 + i * 33})`}
              >
                <rect
                  width={50}
                  height={31}
                  rx={4}
                  fill="var(--fr-cone)"
                  opacity={svgNum(0.06 + (0.3 * w * v) / weights[1] ** 2)}
                />
                <text x={25} y={20}>
                  {fmt(w * v, 4)}
                </text>
              </g>
            ))}
          </g>
        )
      })}
      <text x={138} y={120}>
        px
      </text>
    </svg>
  )
}

// Group equal shades into one SVG path. Only the preview is quantized.
function Preview({
  frame,
  x,
  label,
}: {
  frame: Frame
  x: number
  label: string
}) {
  const h = frame.length,
    w = frame[0]!.length
  const y = h / 2
  const shades = new Map<number, string>()
  frame.forEach((row, j) =>
    row.forEach((v, i) => {
      const shade = Math.round(255 * svgNum(v))
      shades.set(
        shade,
        (shades.get(shade) ?? "") + `M${i} ${h - 1 - j}h1v1h-1z`
      )
    })
  )
  const value = fmt(frame[y]![x]!, 4)
  return (
    <div>
      <strong>{label}</strong>
      <svg
        role="img"
        aria-label={`${label}, ${w}×${h}. 표시한 픽셀의 밝기 ${value}`}
        viewBox={`0 0 ${w} ${h}`}
        style={{
          display: "block",
          width: "100%",
          border: "1px solid var(--fr-faint)",
          margin: ".25rem auto",
        }}
      >
        <g shapeRendering="crispEdges">
          {Array.from(shades, ([v, d]) => (
            <path key={v} d={d} fill={`rgb(${v},${v},${v})`} />
          ))}
        </g>
        <rect
          x={x}
          y={h - y - 1}
          width={1}
          height={1}
          fill="none"
          stroke="var(--study-orange)"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {w}×{h} · {value}
    </div>
  )
}

export function GaussianBlurLab() {
  const [step, setStep] = useState(7)
  const [phase, setPhase] = useState<Phase>(0)
  const [level, setLevel] = useState(1)
  const sigma = blurWidths[step]!
  const weights = kernel(sigma)
  const smooth = blur(cameraFrame, weights)
  const first = halve(smooth, phase)
  const raw = halve(cameraFrame, phase)
  // Repeated odd phases pick columns 4x+3. The representative column
  // stays far enough from the arrow for the full filter support.
  const originalX = 8 + phase * (2 ** level - 1)
  const even = weights[1]
  const odd = 2 * weights[0]
  return (
    <RebuiltFigure
      label="줄무늬와 가우시안 피라미드"
      title="한 칸 옆에서 시작하면 줄무늬가 무슨 색으로 보일까요?"
      source={{
        name: "Pyramid generation kernels와 Gaussian pyramid",
        href: "https://en.wikipedia.org/w/index.php?title=Pyramid_(image_processing)&oldid=1387400781#Pyramid_generation_kernels",
      }}
      note="32×16 영상을 만들고 단계마다 가로와 세로로 한 번씩 가중 평균을 냅니다. 바깥쪽은 가장자리 픽셀을 기준으로 대칭으로 채웁니다."
    >
      <Choices
        label="σ (px)"
        value={String(step)}
        options={[
          { value: "0", label: "0.50" },
          { value: "7", label: "기본값" },
          { value: "10", label: "1.00" },
        ]}
        onChange={(v) => setStep(Number(v))}
      />
      <Weights sigma={sigma} />
      <div
        style={{
          fontVariantNumeric: "tabular-nums",
          textAlign: "center",
          margin: "0.4rem auto 0.8rem",
        }}
      >
        σ ≈ {fmt(sigma, 5)} px · 흰 점 중심 {fmt(smooth[13]![24]!, 4)}
      </div>
      <Choices
        label="남길 열"
        value={String(phase)}
        options={[
          { value: "0", label: "짝수 열" },
          { value: "1", label: "홀수 열" },
        ]}
        onChange={(v) => setPhase(v === "0" ? 0 : 1)}
      />
      <Choices
        label="축소 횟수"
        value={String(level)}
        options={[
          { value: "1", label: "1회" },
          { value: "2", label: "2회" },
        ]}
        onChange={(v) => setLevel(Number(v))}
      />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2,minmax(0,1fr))",
          gap: ".75rem",
          margin: "0.8rem auto",
          maxWidth: "34rem",
          textAlign: "center",
          fontSize: ".9rem",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        <Preview frame={cameraFrame} label="원본" x={originalX} />
        <Preview frame={smooth} label="첫 블러" x={originalX} />
        <Preview
          frame={level === 1 ? raw : halve(raw, phase)}
          label="바로 축소"
          x={8 / 2 ** level}
        />
        <Preview
          frame={level === 1 ? first : halve(blur(first, weights), phase)}
          label="블러 후 축소"
          x={8 / 2 ** level}
        />
      </div>
      <div>
        각 그림 아래에 가로×세로 픽셀 수와 주황색 칸의 밝기를 표시합니다.
      </div>
      <Verdict tone={step === 7 ? "stick" : "neutral"}>
        <span role="status">
          블러 후 주황색 칸의 밝기
          <br />
          짝수 열 {fmt(even, 4)} · 홀수 열 {fmt(odd, 4)}
          <br />
          {even === odd
            ? "어느 열을 남겨도 같은 회색입니다."
            : "두 밝기의 차이 " + fmt(Math.abs(even - odd), 4)}
        </span>
      </Verdict>
      <LessonData
        title="남길 열에 따른 밝기 차이"
        description="줄무늬 안쪽에서 짝수 열과 홀수 열의 밝기 차이를 절댓값으로 표시합니다. 표의 행을 누르면 위 그림의 σ가 바뀝니다."
        columns={[
          { label: "σ", unit: "px", digits: 5 },
          { label: "밝기 차이", digits: 4 },
          { label: "짝수 열", digits: 4 },
          { label: "홀수 열", digits: 4 },
          { label: "흰 점 중심", digits: 4 },
        ]}
        highlight="min"
        rows={blurSamples}
        step={step}
        onSeek={setStep}
      />
    </RebuiltFigure>
  )
}
