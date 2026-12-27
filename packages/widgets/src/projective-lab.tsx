"use client"

import { useState } from "react"
import { projectBoard } from "@workspace/kinematics/transform-examples"
import { Choices } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgNum, svgPoints } from "./svg-number"

export function ProjectiveLab() {
  const [tilt, setTilt] = useState("0.6")
  const [scale, setScale] = useState("1")
  const { width, depth, farWidth, v } = projectBoard(
    Number(tilt),
    Number(scale)
  )
  const label =
    `먼 변의 깊이 ` +
    depth.toFixed(1) +
    " m · 사진 속 폭 " +
    farWidth.toFixed(1) +
    " px"
  const left = 160 - farWidth / 2
  const right = 160 + farWidth / 2
  return (
    <RebuiltFigure
      label="정사각형의 원근 투영"
      title="사진 속 두 변의 폭을 비교하세요."
      source={{
        name: "Torralba, Isola, Freeman, Foundations of Computer Vision, 그림 41.6과 식 (41.7)",
        href: "https://visionbook.mit.edu/homography.html#planar-surface",
      }}
      note="판을 가로축 둘레로 기울였습니다. 정사각형 크기와 카메라 수치는 이 수업에서 정했습니다. 점선은 기울이기 전 모습입니다."
    >
      <Choices
        label="기울기 sin θ"
        value={tilt}
        onChange={setTilt}
        options={["0", "0.3", "0.6"].map((value) => ({ value, label: value }))}
      />
      <Choices
        label="길이와 거리"
        value={scale}
        onChange={setScale}
        options={["1", "2"].map((value) => ({ value, label: value + "배" }))}
      />
      <svg
        viewBox="0 120 320 235"
        role="img"
        aria-label={label}
        style={{
          display: "block",
          width: "100%",
          maxWidth: 460,
          margin: "auto",
        }}
        fontSize="14"
        fill="currentColor"
        textAnchor="middle"
      >
        <path
          d="M80 160V320H240V160"
          stroke="currentColor"
          strokeDasharray="5 5"
          fill="none"
          opacity=".55"
        />
        <polygon
          points={svgPoints([
            [80, 160],
            [240, 160],
            [right, v],
            [left, v],
          ])}
          stroke="var(--fr-accent)"
          strokeWidth="2"
          fill="var(--fr-accent)"
          fillOpacity=".15"
        />
        <path d="M80 160H240" stroke="var(--fr-accent)" strokeWidth="4" />
        <line
          x1={svgNum(left)}
          y1={svgNum(v)}
          x2={svgNum(right)}
          y2={svgNum(v)}
          strokeWidth="4"
          stroke="var(--fr-force)"
        />
        <text x="160" y="148">
          가까운 변 160 px
        </text>
        <text x="160" y={svgNum(v + 21)}>
          먼 변 {farWidth.toFixed(1)} px
        </text>
        <circle
          cx={svgNum(right)}
          cy={svgNum(v)}
          r="5"
          fill="var(--fr-force)"
        />
        <text x={svgNum(right + 11)} y={svgNum(v - 6)} textAnchor="start">
          P
        </text>
        <path d="M17 144v49l-4 -6m4 6l4 -6" stroke="currentColor" fill="none" />
        <text x="17" y="139">
          v
        </text>
      </svg>
      <div role="status">
        판 한 변 {width} m · {label}
        <br />P = ({right.toFixed(1)}, {v.toFixed(1)}) px
      </div>
    </RebuiltFigure>
  )
}
