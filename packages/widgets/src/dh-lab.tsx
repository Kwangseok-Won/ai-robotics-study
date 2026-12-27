"use client"

import { useState } from "react"
import { svgNum } from "./svg-number"
import { Choices } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { dhRow, type DhPoint as Point } from "./dh-row"

const angles = [
  { value: "0", label: "0°" },
  { value: "90", label: "90°" },
]
const offsets = [0, 1, 2].map((n) => ({ value: String(n), label: n + " cm" }))

// Oblique drawing. +x points right, +z up and +y recedes to the upper right.
function project([x, y, z]: Point) {
  return { x: svgNum(87 + 55 * x + 27 * y), y: svgNum(163 - 23 * y - 52 * z) }
}

export function DhLab() {
  const [alpha, setAlpha] = useState("90")
  const [d, setD] = useState("1")
  const [phi, setPhi] = useState("90")
  const { origin, marker } = dhRow(Number(alpha), Number(d), Number(phi))
  const o = project(origin)
  const m = project(marker)
  const alongZ = alpha === "0"
  const answer = `O = (${origin.map(Math.round).join(", ")}) cm · M = (${marker.map(Math.round).join(", ")}) cm`
  return (
    <RebuiltFigure
      label="DH 파라미터에 따른 원점과 표식의 위치"
      title="회전축이 바뀌면 어느 쪽으로 미끄러질까요?"
      source={{
        name: "Modern Robotics 부록 C, 586쪽 그림 C.1",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=604",
      }}
      note="두 축의 간격을 2 cm로 정하고 새 원점에서 새 x축으로 1 cm 떨어진 곳에 M을 붙였습니다."
    >
      <Choices
        label="축 기울기 α"
        value={alpha}
        options={angles}
        onChange={setAlpha}
      />
      <Choices label="이동 d" value={d} options={offsets} onChange={setD} />
      <Choices label="회전 φ" value={phi} options={angles} onChange={setPhi} />
      <svg
        role="img"
        aria-label={answer}
        viewBox="0 0 300 260"
        width="100%"
        style={{ maxWidth: 405, display: "block", margin: "auto" }}
        fill="currentColor"
        fontSize={15}
      >
        <path
          d="M87 163V66M87 163l54 -46M87 163H208"
          fill="none"
          stroke="var(--fr-muted)"
          strokeWidth={2}
        />
        <path d="M87 61l-4 10h8Z M144 114l-10 3 5 6Z M213 163l-10 -4v8Z" />
        <text x={80} y={51}>
          z
        </text>
        <text x={148} y={111}>
          y
        </text>
        <text x={97} y={153}>
          x
        </text>
        <path
          d="M87 163H197"
          stroke="var(--fr-muted)"
          strokeWidth={7}
          opacity={0.55}
        />
        <circle cx={87} cy={163} r={5} />
        <text x={67} y={184}>
          기준
        </text>
        <text x={93} y={202}>
          2 cm
        </text>
        <g fill="var(--fr-accent)">
          <path
            d={alongZ ? "M197 163V30" : "M197 163l-81 69"}
            stroke="var(--fr-accent)"
            strokeWidth={2}
            strokeDasharray="5 4"
          />
          <path d={alongZ ? "M197 26l-5 11h10Z" : "M112 235l12 -4 -6 -7Z"} />
          <text x={alongZ ? 155 : 60} y={alongZ ? 30 : 240}>
            새 z
          </text>
          <path
            d={`M197 163L${o.x} ${o.y}`}
            stroke="var(--fr-accent)"
            strokeWidth={4}
          />
          <circle cx={197} cy={163} r={4} />
        </g>
        <path
          d={`M${o.x} ${o.y}L${m.x} ${m.y}`}
          stroke="var(--fr-force)"
          strokeWidth={4}
        />
        <circle cx={o.x} cy={o.y} r={7} fill="var(--fr-accent)" />
        <circle cx={m.x} cy={m.y} r={6} fill="var(--fr-force)" />
        <text x={o.x - 10} y={o.y + 20} fontWeight={700}>
          O
        </text>
        <text x={m.x + 10} y={m.y - 7} fontWeight={700}>
          M
        </text>
      </svg>
      <div aria-live="polite">
        <strong>{answer}</strong>
      </div>
      <p>
        새 z축의 화살표를 따라 d만큼 가면 O입니다. O에서 M으로 그은 선이 새
        x축의 방향입니다. 좌표는 모두 처음 축으로 읽습니다.
      </p>
    </RebuiltFigure>
  )
}
