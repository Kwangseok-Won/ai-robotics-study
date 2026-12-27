"use client"

import { useState } from "react"
import { arrow, Choices, DEG } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

type Step = "home" | "one" | "two"
type Point = [number, number]
const axis = "var(--fr-tangent)"
const active = "var(--fr-normal)"

// All axes point out of the page. Node 0 is joint 1 and node 5 is the tip.
function Chain({ body, step }: { body: boolean; step: Step }) {
  const first = step !== "home" ? 45 : 0
  const second = step === "two" ? 30 : 0
  const angles = body ? [0, 0, 0, first, second] : [-second, first, 0, 0, 0]
  const nodes: Point[] = [[42, 146]]
  let heading = 0
  for (const degrees of angles) {
    heading += degrees * DEG
    const [x, y] = nodes.at(-1)!
    nodes.push([x + 44 * Math.cos(heading), y - 44 * Math.sin(heading)])
  }
  const origin: Point = body ? nodes[5]! : [14, 173]
  const angle = body ? heading : 0
  const text = body
    ? `θ₄ = ${first}°, θ₅ = ${second}°`
    : `θ₂ = ${first}°, θ₁ = ${-second}°`
  return (
    <div>
      <strong>
        {body ? "끝점에서 읽는 " : "공간에서 읽는 "}J
        <sub>{body ? "b3" : "s3"}</sub>
      </strong>
      <svg
        role="img"
        viewBox="0 0 310 204"
        aria-label={`평면 5R 팔. ${text}. ${body ? "joint 3의 위치는 그대로이고 끝점 좌표계의 자세를 바꿉니다." : "공간 좌표계는 고정하고 joint 3의 위치를 바꿉니다."}`}
        fill="currentColor"
        textAnchor="middle"
        fontSize="16"
      >
        {step !== "home" && (
          <path
            d="M42 146H262"
            stroke="var(--fr-muted)"
            strokeDasharray="4 5"
            strokeWidth="2"
          />
        )}
        <polyline
          points={svgPoints(nodes)}
          stroke="var(--fr-faint)"
          strokeWidth="8"
          strokeLinejoin="round"
          fill="none"
        />
        {angles.map((value, i) => {
          const relevant = body ? i >= 3 : i <= 1
          const tone = i === 2 ? axis : relevant ? active : "var(--fr-muted)"
          const [x, y] = nodes[i]!
          return (
            <g key={i}>
              <circle
                {...svgCircle(nodes[i]!, 12)}
                fill="var(--fr-surface)"
                stroke={tone}
                strokeWidth={value || i === 2 ? 4 : 1.5}
              />
              <text
                x={svgNum(x)}
                y={svgNum(y + 5)}
                fill={tone}
                fontWeight="bold"
              >
                {i + 1}
              </text>
            </g>
          )
        })}
        {[angle, angle + Math.PI / 2].map((a, i) => {
          const mark = arrow(
            origin,
            [origin[0] + 23 * Math.cos(a), origin[1] - 23 * Math.sin(a)],
            6
          )!
          return (
            <g key={i}>
              <line {...mark.line} stroke="currentColor" strokeWidth="2" />
              <polygon points={mark.head} />
            </g>
          )
        })}
        <circle {...svgCircle(nodes[5]!, 4)} />
        <text
          x={body ? svgNum(origin[0] + 29) : 26}
          y={body ? svgNum(origin[1] - 11) : 195}
        >
          {body ? "{b}" : "{s}"}
        </text>
      </svg>
      <b>{text}</b>
      <div>
        {body
          ? "joint 3은 그대로 두고, 4와 5로 끝점의 위치와 방향을 바꿉니다."
          : "공간 좌표계를 고정하고, 2와 1로 joint 3의 축을 옮깁니다."}
      </div>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          margin: auto;
          max-width: 22rem;
        }
        strong {
          display: block;
          text-align: center;
        }
        b {
          display: block;
          color: var(--fr-normal);
          text-align: center;
          margin-bottom: 0.4rem;
          font-variant-numeric: tabular-nums;
        }
      `}</style>
    </div>
  )
}

export function AxisDependency() {
  const [step, setStep] = useState<Step>("two")
  return (
    <RebuiltFigure
      label="5R 팔의 세 번째 자코비안 열"
      title="joint 3의 축을 읽을 때 어떤 각도가 필요할까요?"
      source={{
        name: "Modern Robotics 2017년 5월 공개본 186쪽 그림 5.9",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=204",
      }}
      note="교재의 두 계산 순서를 같은 길이의 링크 다섯 개로 다시 그렸습니다. 각도는 수업에서 정했습니다. 앞쪽 축을 쓰는 식 (5.11)과 뒤쪽 축을 쓰는 식 (5.18)을 비교하세요."
    >
      <div className="steps">
        <Choices<Step>
          label="바꾼 각도"
          value={step}
          onChange={setStep}
          options={[
            { value: "home", label: "홈 자세" },
            { value: "one", label: "한 축" },
            { value: "two", label: "두 축" },
          ]}
        />
      </div>
      <div>
        주황색 3이 비교할 축입니다. 파란색은 각도를 바꿀 수 있는 joint입니다.
        점선은 홈 자세입니다.
      </div>
      <div className="panels">
        <Chain body={false} step={step} />
        <Chain body step={step} />
      </div>
      <style jsx>{`
        .panels {
          display: grid;
          gap: 1.2rem;
          align-items: start;
          margin-top: 1rem;
        }
        .steps :global(.choice) {
          flex: 1 1 auto;
          min-height: 2.75rem;
          padding: 0.3rem;
        }
        @container (min-width: 530px) {
          .panels {
            grid-template-columns: 1fr 1fr;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
