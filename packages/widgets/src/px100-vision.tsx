"use client"

import { useState } from "react"
import { Choices, Values, fmtDeg } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine } from "./svg-number"

type Yaw = "0" | "90"
const cameraX = 100
const forward = 120
const left = 10

/** A quarter turn maps camera (x, y) to base (-y, x), before translation. */
export function px100Target(yaw: Yaw) {
  const dx = yaw === "90" ? -left : forward
  const dy = yaw === "90" ? forward : left
  const x = cameraX + dx
  const y = dy
  return { dx, dy, x, y, bearing: Math.atan2(y, x) }
}

export function Px100Vision() {
  const [yaw, setYaw] = useState<Yaw>("90")
  const { dx, dy, x, y, bearing } = px100Target(yaw)
  const turned = yaw === "90"
  const base = [30, 174] as const
  const target = [base[0] + x, base[1] - y] as const
  const angle = fmtDeg(bearing, 2)
  const blue = "var(--fr-accent)"
  const pink = "var(--fr-force)"
  const green = "var(--fr-stick)"

  return (
    <RebuiltFigure
      label="카메라 좌표를 베이스 좌표로 바꾸기"
      title="카메라에서 본 좌표가 같으면 베이스에서도 같을까요?"
      source={{
        name: "Madi Babaiasl · Saint Louis University, Project 2 Part 2, Guides 6–7",
        href: "https://github.com/madibabaiasl/modern-robotics-course/wiki/Project-2-%E2%80%90-Part-2:-Vision%E2%80%90Aided-Numerical-Inverse-Kinematics-of-the-PX100-Robot-Arm#vision-aided-inverse-kinematics-code-guides",
      }}
      note="두 배치의 수치는 이 실습에서 정했습니다. 깊이와 보정값으로 구한 3차원 위치를 같은 높이의 수평면에 투영했습니다. 단위는 mm입니다. 픽셀 좌표는 이 계산에 바로 쓸 수 없습니다."
    >
      <Choices<Yaw>
        label="카메라의 회전각"
        value={yaw}
        onChange={setYaw}
        options={[
          { value: "0", label: "0°" },
          { value: "90", label: "90°" },
        ]}
      />
      두 경우 모두 카메라는 베이스의 x축을 따라 {cameraX} mm 떨어져 있습니다.
      카메라의 x축으로 {forward} mm, y축으로 {left} mm 가면 물체에 닿도록
      배치했습니다.
      <svg
        viewBox="0 0 300 212"
        role="img"
        aria-label={`카메라가 ${yaw}° 돌아간 배치에서 베이스 기준 물체 위치는 (${x}, ${y}) mm, 점선 방향은 ${angle}입니다.`}
        style={{
          display: "block",
          width: "100%",
          maxWidth: "28rem",
          margin: "0 auto",
        }}
        fontSize="15"
        fill="currentColor"
      >
        <g stroke="var(--fr-border)" strokeWidth="0.8">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={`M${50 + 20 * i} 34V174`} />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M30 ${34 + 20 * i}H270`} />
          ))}
        </g>
        <path d="M30 18V174H278" stroke="currentColor" fill="none" />
        <path d="M26 26L30 16L34 26ZM272 170L282 174L272 178Z" />
        <text x="13" y="25">
          y
        </text>
        <text x="286" y="179">
          x
        </text>
        <text x="260" y="26" textAnchor="end" fill="var(--fr-muted)">
          한 칸 20 mm
        </text>
        <line
          {...svgLine(base, target)}
          stroke={green}
          strokeWidth="2.5"
          strokeDasharray="5 4"
        />
        <g
          transform={`translate(${base[0] + cameraX} ${base[1]}) rotate(-${yaw})`}
        >
          <path d={`M0 0H${forward}`} stroke={blue} strokeWidth="3" />
          <path d="M34 -5L45 0L34 5Z" fill={blue} />
          <path
            d={`M0 0V-38 M${forward} 0v-${left}`}
            stroke={pink}
            strokeWidth="3"
          />
          <path d="M-5 -32L0 -43L5 -32Z" fill={pink} />
        </g>
        <text x={turned ? 142 : 179} y={turned ? 111 : 198} fill={blue}>
          x축 {forward}
        </text>
        <text x={turned ? 81 : 75} y={turned ? 159 : 132} fill={pink}>
          y축
        </text>
        <path
          d={turned ? "M125 48V26H106" : "M256 169H266V133"}
          fill="none"
          stroke={pink}
        />
        <text x={turned ? 83 : 257} y={turned ? 30 : 128} fill={pink}>
          {left}
        </text>
        <circle {...svgCircle(base, 5)} />
        <text x="30" y="198" textAnchor="middle">
          베이스
        </text>
        <rect
          x={base[0] + cameraX - 6}
          y={base[1] - 6}
          width="12"
          height="12"
          rx="3"
        />
        <text x={base[0] + cameraX} y="198" textAnchor="middle">
          카메라
        </text>
        <circle {...svgCircle(target, 5)} fill={green} />
        <text x={turned ? 77 : 213} y={turned ? 56 : 151} fill={green}>
          물체
        </text>
      </svg>
      <div aria-live="polite">
        <Values
          items={[
            ["회전한 변위", `(${dx}, ${dy}) mm`],
            ["베이스 기준 위치", `(${x}, ${y}) mm`],
            ["점선의 방향각", angle],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}
