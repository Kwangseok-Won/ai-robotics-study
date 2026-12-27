"use client"

import { useState } from "react"
import { Choices } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"

// Positions on the fixed centimetre grid. B is the base of the two links.
// Each selected frame has orthogonal unit directions ex and ey.
const frames = {
  e: { label: "도구 e", x: 3, y: 3, cos: 1, sin: 0 },
  b: { label: "손목 b", x: 3, y: 1, cos: 0, sin: 1 },
  s: { label: "월드 s", x: 0, y: 0, cos: 1, sin: 0 },
}
type Basis = keyof typeof frames
const bases = Object.keys(frames) as Basis[]
const X = (x: number) => 32 + x * 48
const Y = (y: number) => 224 - y * 48

export function FrameChain() {
  const [basis, setBasis] = useState<Basis>("e")
  const { x, y, cos, sin, label } = frames[basis]
  const dx = 4 - x,
    dy = 3 - y
  const u = cos * dx + sin * dy,
    v = cos * dy - sin * dx
  const answer = `${label}에서 읽은 Q = (${u}, ${v}) cm`
  return (
    <RebuiltFigure
      label="도구의 표식 Q를 세 좌표계에서 읽기"
      title="Q는 그대로 두고 기준을 바꿔 보세요."
      source={{
        name: "아이오와주립대 Yan-Bin Jia, Homogeneous Coordinates 예제 3, 그림 7",
        href: "https://faculty.sites.iastate.edu/jia/files/inline-files/homogeneous-coords.pdf#page=6",
      }}
      note="두 링크의 길이를 2 cm와 1 cm로 정했습니다. 첫 joint를 월드 원점에서 (3, 1) cm로 옮기고 두 joint의 각도를 90°와 −90°로 정했습니다."
    >
      <Choices
        label="좌표계"
        value={basis}
        onChange={setBasis}
        options={bases.map((value) => ({ value, label: frames[value].label }))}
      />
      <svg
        viewBox="0 0 300 253"
        width="100%"
        style={{ maxWidth: 390, display: "block", margin: "auto" }}
        role="img"
        aria-label={answer}
        fontSize="14"
        fill="currentColor"
        textAnchor="middle"
      >
        <path
          stroke="var(--fr-border)"
          d="M32 32V224M80 32V224M128 32V224M176 32V224M224 32V224M272 32V224M32 32H272M32 80H272M32 128H272M32 176H272M32 224H272"
        />
        <path
          stroke="var(--fr-muted)"
          d="M176 176V80H224"
          fill="none"
          strokeWidth="12"
          strokeLinejoin="round"
          opacity=".45"
        />
        <path
          stroke="var(--fr-force)"
          strokeWidth="3"
          strokeDasharray="5 4"
          fill="none"
          d={`M${X(x)} ${Y(y)} L${X(x + u * cos)} ${Y(y + u * sin)} L224 80`}
        />
        {bases.map((k) => (
          <g
            key={k}
            transform={`translate(${X(frames[k].x)} ${Y(frames[k].y)})`}
          >
            <circle
              r="6"
              fill={k === basis ? "var(--fr-accent)" : "var(--fr-muted)"}
            />
            <text x="-9" y="21" fontWeight="bold">
              {k}
            </text>
          </g>
        ))}
        <g
          transform={`translate(${X(x)} ${Y(y)})`}
          fill="var(--fr-accent)"
          fontWeight="bold"
        >
          <g transform={`rotate(${-90 * sin})`}>
            <path
              d="M0 0H28M0 0V-28"
              stroke="var(--fr-accent)"
              strokeWidth="3"
            />
            <path d="M34 0L24 -5V5Z M0 -34L-5 -24H5Z" />
          </g>
          <text x={32 * cos - 14 * sin} y={-12 * cos - 30 * sin}>
            x
          </text>
          <text x={-12 * cos - 32 * sin} y={-30 * cos - 12 * sin}>
            y
          </text>
        </g>
        <circle cx="224" cy="80" r="6" fill="var(--fr-force)" />
        <text x="242" y="85" fontWeight="bold">
          Q
        </text>
      </svg>
      <strong aria-live="polite">{answer}</strong>
      <p>
        한 칸은 1 cm입니다. 선택한 원점에서 x축과 y축을 따라 각각 몇 칸을 가면
        Q에 닿는지 세어 보세요.
      </p>
    </RebuiltFigure>
  )
}
