"use client"

import { useState } from "react"
import { START, type Vec2 } from "@workspace/kinematics/directional-derivative"

import { Choices, arrow } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"

const blue = "var(--fr-accent)"
const red = "var(--fr-force)"
// The source example gives the components directly. Keep the integer
// displacement exact instead of round-tripping through a unit direction.
const components: Vec2 = [3, 4]
const speed = 5
const graph = {
  role: "img",
  fontSize: 14,
  fill: "currentColor",
  style: { display: "block", margin: "auto", width: "100%", maxWidth: 400 },
} as const

function Arrow({
  from,
  to,
  color,
  width = 2,
}: {
  from: [number, number]
  to: [number, number]
  color: string
  width?: number
}) {
  const shape = arrow(from, to, 10)
  if (!shape) return null
  return (
    <g>
      <line {...shape.line} strokeWidth={width} stroke={color} />
      <polygon points={shape.head} fill={color} />
    </g>
  )
}

// Keep the physical floor fixed. Only the axes and coordinate readings move.
function Displacement() {
  const [origin, setOrigin] = useState<"corner" | "start">("corner")
  const moved = origin === "start"
  const [ox, oy]: Vec2 = moved ? START : [0, 0]
  const end: Vec2 = [START[0] + components[0], START[1] + components[1]]
  const position = ([x, y]: Vec2) => `(${x - ox}, ${y - oy})`
  const floor = ([x, y]: Vec2): [number, number] => [72 + 32 * x, 190 - 32 * y]
  const [x, y] = floor([ox, oy])
  const p = floor(START)
  const q = floor(end)
  const difference = position(end) + " − " + position(START) + " = (3, 4) m"
  return (
    <RebuiltFigure
      title="원점을 바꾸면 변위도 바뀔까요?"
      label="두 점의 위치와 변위 비교"
      source={{
        name: "John Yang, Georgia Tech Physics Book · Position and Displacement",
        href: "https://physicsbook.gatech.edu/Vectors#Position_and_Displacement",
      }}
      note="두 점과 원점은 로봇의 이동 예에 맞춰 정했습니다. 한 칸은 1 m입니다."
    >
      <Choices
        label="원점"
        value={origin}
        options={[
          { value: "corner", label: "바닥 모서리" },
          { value: "start", label: "출발점 P" },
        ]}
        onChange={setOrigin}
      />
      <svg
        {...graph}
        viewBox="0 0 312 222"
        aria-label={`원점은 ${moved ? "출발점" : "모서리"}입니다. P에서 Q까지의 변위는 ${difference}`}
      >
        <g stroke="var(--fr-border)">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={`M72 ${190 - 32 * i}h160 M${72 + 32 * i} 30v160`}
            />
          ))}
        </g>
        <Arrow from={[56, y]} to={[252, y]} color="var(--fr-muted)" />
        <Arrow from={[x, 202]} to={[x, 7]} color="var(--fr-muted)" />
        <text x={259} y={y + 5}>
          동쪽
        </text>
        <text x={x - 9} y={18} textAnchor="end">
          북쪽
        </text>
        <circle cx={x} cy={y} r={5} fill={red} />
        <text x={x - 8} y={y + 19} textAnchor="end" fill={red}>
          {moved ? "O = P" : "O"}
        </text>
        <path
          d="M104 158H200V30"
          fill="none"
          stroke={blue}
          strokeWidth={2.5}
          strokeDasharray="4 4"
        />
        <text x={152} textAnchor="middle" y={177} fill={blue}>
          3 m
        </text>
        <text x={208} y={116} fill={blue}>
          4 m
        </text>
        <Arrow from={p} to={q} color={blue} width={4} />
        <text x={133} y={91} textAnchor="end" fill={blue} fontWeight={700}>
          5 m
        </text>
        {!moved && (
          <>
            <path d="M65 146L104 158" stroke="var(--fr-muted)" fill="none" />
            <circle cx={p[0]} cy={p[1]} r={4} fill={blue} />
          </>
        )}
        <text x={moved ? 93 : 62} y={148} textAnchor="end">
          P {position(START)}
        </text>
        <text x={208} y={29}>
          Q {position(end)}
        </text>
      </svg>
      <div aria-live="polite">
        <strong>Q − P</strong> = {difference}
      </div>
    </RebuiltFigure>
  )
}

function Components() {
  const [mode, setMode] = useState<"speed" | "unit">("speed")
  const unit = mode === "unit"
  const [east, north]: Vec2 = unit
    ? [components[0] / speed, components[1] / speed]
    : components
  const length = unit ? 1 : speed
  const label = (n: number) => (unit ? String(n) : n + " mph")
  return (
    <RebuiltFigure
      title="속도를 속력으로 나누면 무엇이 남을까요?"
      label="오리건주립대 그림 1.5.1의 성분과 정규화"
      source={{
        name: "Manogue와 Dray, The Geometry of Vector Calculus 1.5절, 그림 1.5.1",
        href: "https://books.physics.oregonstate.edu/GVC/unit.html#VectorC",
      }}
      note="원문의 그림에 표시된 성분 3과 4에 본문의 속도 단위를 붙이고 방향을 비교할 수 있도록 했습니다."
    >
      <Choices
        label="표시"
        value={mode}
        options={[
          { value: "speed", label: "속도" },
          { value: "unit", label: "속력으로 나눈 방향" },
        ]}
        onChange={setMode}
      />
      <svg
        {...graph}
        viewBox="0 0 312 220"
        aria-label={`동쪽 ${label(east)}, 북쪽 ${label(north)}, 빗변 ${label(length)}`}
      >
        <path d="M71 179 H188 V23 Z" fill={blue} opacity={0.08} />
        <path d="M175 179v-13h13" stroke="currentColor" fill="none" />
        <Arrow from={[71, 179]} to={[188, 179]} color={red} width={3} />
        <Arrow from={[188, 179]} to={[188, 23]} color={red} width={3} />
        <Arrow from={[71, 179]} to={[188, 23]} color={blue} width={4} />
        <text x={129} y={202} textAnchor="middle" fill={red}>
          동쪽 {label(east)}
        </text>
        <text x={198} y={106} fill={red}>
          북쪽 {label(north)}
        </text>
        <text x={118} y={83} textAnchor="end" fill={blue}>
          {unit ? "크기" : "속력"}
        </text>
        <text x={118} y={103} textAnchor="end" fill={blue} fontWeight={700}>
          {label(length)}
        </text>
      </svg>
      <div aria-live="polite">
        {unit
          ? "동쪽 3/5 = 0.6, 북쪽 4/5 = 0.8입니다. 단위가 약분됩니다."
          : "동쪽과 북쪽 성분을 합친 화살표의 길이는 5 mph입니다."}
      </div>
    </RebuiltFigure>
  )
}

export function VectorReference({
  example,
}: {
  example: "displacement" | "components"
}) {
  return example === "displacement" ? <Displacement /> : <Components />
}
