"use client"

import { useId, useState } from "react"

import type { Vec2 } from "@workspace/kinematics"
import { tangentLaw } from "@workspace/kinematics/tangent-law"
import { arrow, DEG, fmt, RangeField, Values, wedge } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgLine, svgNum, svgPoints } from "./svg-number"

const source = {
  href: "https://math.libretexts.org/Bookshelves/Precalculus/Elementary_Trigonometry_(Corral)/02:_General_Triangles/2.03:_The_Law_of_Tangents",
  name: "Michael Corral, Elementary Trigonometry 2.3절 예제 2.10",
}
const blue = "var(--study-blue)"
const red = "var(--study-orange)"
const ink = "var(--study-ink)"
const green = "var(--study-green)"
const degree = (value: number) => fmt(value) + "°"

function AngleSplit({ a, b, c, A, B, C, D, M }: ReturnType<typeof tangentLaw>) {
  // At all slider positions A and B are acute, so the base spans the figure.
  const height = b * Math.sin(A * DEG)
  const scale = Math.min(246 / c, 127 / height)
  const left: Vec2 = [160 - (c * scale) / 2, 158]
  const right: Vec2 = [320 - left[0], 158]
  const top: Vec2 = [
    left[0] + b * scale * Math.cos(A * DEG),
    158 - height * scale,
  ]
  // The bar represents the remaining angle A+B. Its centre is always M.
  const split = 160 + (128 * D) / M
  const shift = arrow([160, 237], [split, 237], 8)
  return (
    <svg
      style={{
        display: "block",
        width: "100%",
        maxWidth: 428,
        margin: "0.75rem auto",
        background: "var(--study-panel)",
        borderRadius: 10,
      }}
      viewBox="0 0 320 274"
      role="img"
      aria-label={
        "변 a의 맞은각 A는 " +
        degree(A) +
        ", 변 b의 맞은각 B는 " +
        degree(B) +
        "입니다. 두 각을 나누는 경계가 중앙에서 이동한 각도는 " +
        degree(D) +
        "입니다."
      }
    >
      <g textAnchor="middle" fontSize={15} fill={ink} fontWeight="600">
        <polygon
          fill="var(--study-bg)"
          points={svgPoints([left, top, right])}
        />
        <polygon
          fill={blue}
          points={svgPoints(wedge(left, (-A * DEG) / 2, (A * DEG) / 2, 28))}
        />
        <polygon
          fill={red}
          points={svgPoints(
            wedge(right, Math.PI + (B * DEG) / 2, (B * DEG) / 2, 28)
          )}
        />
        <polygon
          fill={green}
          points={svgPoints(wedge(top, (B + C / 2) * DEG, (C * DEG) / 2, 18))}
        />
        <g strokeWidth={3} strokeLinecap="round">
          <line {...svgLine(left, top)} stroke={red} />
          <line {...svgLine(top, right)} stroke={blue} />
          <line {...svgLine(left, right)} stroke={green} />
        </g>
        <text fill={blue} x={svgNum(left[0] - 14)} y={164}>
          A
        </text>
        <text fill={red} x={svgNum(right[0] + 14)} y={164}>
          B
        </text>
        <text fill={green} x={svgNum(top[0])} y={svgNum(top[1] - 10)}>
          C = {C}°
        </text>
        <text
          fill={red}
          x={svgNum((left[0] + top[0]) / 2 - 12)}
          y={svgNum((top[1] + 158) / 2 - 7)}
          textAnchor="end"
        >
          b = {b}
        </text>
        <text
          fill={blue}
          x={svgNum((right[0] + top[0]) / 2 + 12)}
          y={svgNum((top[1] + 158) / 2 - 7)}
          textAnchor="start"
        >
          a = {a}
        </text>
        <text fill={green} x={160} y={178}>
          c ≈ {fmt(c)}
        </text>
        <text x={84} y={202} fill={blue}>
          A = {degree(A)}
        </text>
        <text x={236} y={202} fill={red}>
          B = {degree(B)}
        </text>
        <rect
          x={32}
          width={svgNum(split - 32)}
          y={210}
          height={14}
          fill={blue}
        />
        <rect
          x={svgNum(split)}
          width={svgNum(288 - split)}
          y={210}
          height={14}
          fill={red}
        />
        <path d="M160 203V246" stroke="var(--study-bg)" strokeWidth={4} />
        <path
          d="M160 203V246"
          stroke={ink}
          strokeWidth={2}
          strokeDasharray="3 3"
        />
        {shift && (
          <>
            <line
              {...svgLine([split, 210], [split, 244])}
              stroke={ink}
              strokeWidth={2}
            />
            <line {...shift.line} stroke={ink} strokeWidth={2} />
            <polygon points={shift.head} fill={ink} />
          </>
        )}
        <text x={84} y={263}>
          M = {degree(M)}
        </text>
        <text x={236} y={263}>
          D = {degree(D)}
        </text>
      </g>
    </svg>
  )
}

export function TangentLawLab() {
  const id = useId()
  const [a, setA] = useState(5)
  const [angle, setAngle] = useState(96)
  const triangle = tangentLaw(a, 8 - a, angle)
  const { b, ratio, tanD } = triangle
  return (
    <RebuiltFigure
      label="탄젠트 법칙으로 나눈 두 각"
      title="두 변의 길이 차이가 두 각의 크기를 어떻게 바꿀까요?"
      source={source}
      note="처음의 두 변 5, 3과 끼인각 96°는 원문 값입니다. 수업에서는 두 변의 합을 8로 고정하고 각의 합을 나눈 막대를 덧붙였습니다."
    >
      <RangeField
        id={id + "-a"}
        label="변 a의 길이"
        min={3}
        max={5}
        step={0.5}
        value={a}
        onChange={setA}
        display={"a = " + a}
      />
      <RangeField
        id={id + "-C"}
        label="끼인각 C"
        min={60}
        max={130}
        step={1}
        value={angle}
        onChange={setAngle}
        display={angle + "°"}
      />
      <div className="actions">
        <button type="button" onClick={() => setA(b)} disabled={a === b}>
          두 변 바꾸기
        </button>
        <button type="button" onClick={() => setA(4)}>
          같은 길이
        </button>
        <button
          type="button"
          onClick={() => {
            setA(5)
            setAngle(96)
          }}
        >
          예제 복원
        </button>
      </div>
      <AngleSplit {...triangle} />
      <Values
        items={[
          ["길이 비 r = (a − b)/(a + b)", fmt(ratio, 3)],
          ["tan D = r × tan M", fmt(tanD, 4)],
          ["각의 합 A + B", 180 - angle + "°"],
        ]}
      />
      <p aria-live="polite">
        {a > b
          ? "긴 변 a의 맞은각 A가 더 커서 경계가 중앙보다 오른쪽에 있습니다."
          : a < b
            ? "긴 변 b의 맞은각 B가 더 커서 경계가 중앙보다 왼쪽에 있습니다."
            : "두 변의 길이가 같아서 막대의 경계가 중앙에 옵니다."}
      </p>
      <style jsx>{`
        .actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
          margin-top: 0.65rem;
        }
        button {
          border: 1px solid var(--fr-border);
          border-radius: 0.4rem;
          background: var(--fr-surface);
          padding: 0.4rem 0.65rem;
          color: inherit;
          font: inherit;
          min-height: 44px;
          cursor: pointer;
        }
        button:disabled {
          opacity: 0.55;
          cursor: default;
        }
        p {
          margin: 0.6rem 0 0;
        }
      `}</style>
    </RebuiltFigure>
  )
}
