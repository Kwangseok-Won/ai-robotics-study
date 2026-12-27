"use client"

import { useId, useState } from "react"
import { carTwist } from "@workspace/kinematics/transform-examples"
import { RebuiltFigure } from "./rebuilt-figure"
import { Choices } from "./friction-shared"
import { svgNum } from "./svg-number"

export function AdjointLab() {
  const [rate, setRate] = useState("2")
  const tip = useId()
  const { sx, sy, vx, vy, spacePower, bodyPower } = carTwist(Number(rate))
  const label =
    "S (" +
    svgNum(sx) +
    ", " +
    svgNum(sy) +
    ") m/s · B (" +
    svgNum(vx) +
    ", " +
    svgNum(vy) +
    ") m/s"
  return (
    <RebuiltFigure
      label="자동차의 두 점에서 본 속도"
      title="어느 점의 속도를 읽고 있나요?"
      source={{
        name: "Lynch와 Park, Modern Robotics, Cambridge University Press, 2017, 102쪽 그림 3.18",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=120",
      }}
      note="교재의 회전축과 두 원점을 그대로 두고 각속도를 바꿉니다. 속도 화살표는 1 m/s를 격자 0.4칸으로 표시합니다."
    >
      <Choices
        label="각속도 (rad/s)"
        value={rate}
        onChange={setRate}
        options={["-2", "0", "1", "2"].map((value) => ({
          value,
          label: value,
        }))}
      />
      <svg
        viewBox="0 0 308 225"
        role="img"
        aria-label={label}
        style={{
          display: "block",
          width: "100%",
          maxWidth: 460,
          margin: "auto",
        }}
        fill="currentColor"
        fontSize={14}
      >
        <defs>
          <marker
            id={tip}
            markerUnits="userSpaceOnUse"
            markerWidth="9"
            markerHeight="9"
            refX="8"
            refY="4.5"
            orient="auto"
          >
            <path d="M0 0L9 4.5L0 9Z" fill="currentColor" />
          </marker>
        </defs>
        <path
          stroke="var(--fr-border)"
          fill="none"
          d="M28 25H280M28 61H280M28 97H280M28 133H280M28 169H280M28 205H280M28 25V205M64 25V205M100 25V205M136 25V205M172 25V205M208 25V205M244 25V205M280 25V205"
        />
        <path
          d="M64 97L136 133L208 82.6"
          fill="none"
          stroke="currentColor"
          strokeDasharray="4 4"
          opacity=".6"
        />
        <rect
          x="184"
          y="53"
          width="48"
          height="80"
          fill="var(--fr-force)"
          fillOpacity=".1"
          stroke="var(--fr-force)"
          rx="11"
        />
        <circle cx="136" cy="133" r="4" />
        <text x="136" y="154" textAnchor="middle">
          회전축 r
        </text>
        {(
          [
            [64, 97, sx, sy, "accent"],
            [208, 82.6, vx, vy, "force"],
          ] as const
        ).map(([x, y, u, v, tone]) => (
          <g key={tone} fill={`var(--fr-` + tone + ")"}>
            <circle cx={x} cy={y} r="5" />
            {rate !== "0" && (
              <line
                x1={x}
                y1={y}
                x2={svgNum(x + 14.4 * u)}
                y2={svgNum(y - 14.4 * v)}
                stroke={`var(--fr-` + tone + ")"}
                strokeWidth={3}
                markerEnd={"url(#" + tip + ")"}
              />
            )}
          </g>
        ))}
        <text x="52" y="84" textAnchor="end">
          S
        </text>
        <text x="222" y="85">
          B
        </text>
        <text x="280" y="221" textAnchor="end">
          한 칸 1 m
        </text>
      </svg>
      <div role="status">
        {label}
        <br />
        일률 · S 기준 {spacePower} W · B 기준 {bodyPower} W
      </div>
      <p>
        두 속도는 월드 축에서 읽었습니다. B에 위쪽으로 1 N을 가할 때의 일률도
        비교하세요.
      </p>
    </RebuiltFigure>
  )
}
