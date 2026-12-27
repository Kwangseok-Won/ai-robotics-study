"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import {
  armFrames,
  armXml,
  type ArmFrame,
  type ArmLesson,
} from "./mj-arm-motion-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { type SampleColumn, formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const views: Record<
  ArmLesson,
  { title: string; note: string; columns: SampleColumn[] }
> = {
  "modern-robotics-course": {
    title: "허리가 90°를 지나칠까요?",
    note: "위에서 본 손끝입니다. 세로 점선은 허리 각도 90°입니다. 회전축의 위치만 PX100에 맞췄고 질량과 관성은 실습용입니다.",
    columns: [
      { label: "허리 각도", unit: "°" },
      { label: "손끝 x", unit: "mm" },
      { label: "손끝 y", unit: "mm" },
      { label: "손끝 속력", unit: "mm/s" },
    ],
  },
  "determinant-gradient": {
    title: "팔이 펴지는 순간에 행렬식은 어떻게 될까요?",
    note: "어깨는 30°를 유지합니다. 팔꿈치 목표는 0°입니다. 시뮬레이션에서 얻은 둘째 각도로 행렬식을 계산합니다.",
    columns: [
      { label: "행렬식", unit: "m²" },
      { label: "팔꿈치 각도", unit: "°" },
      { label: "손끝 x 속도", unit: "m/s" },
      { label: "손끝 y 속도", unit: "m/s" },
    ],
  },
  adjoint: {
    title: "회전이 멈췄다 반대로 돌면 두 속도는 어떻게 될까요?",
    note: "위에서 본 강체입니다. 움직이지 않는 꼭짓점을 중심으로 반시계 방향 30°를 목표로 돕니다. 두 점의 위쪽 속도를 양수로 읽습니다.",
    columns: [
      { label: "S의 y 속도", unit: "m/s" },
      { label: "B의 y 속도", unit: "m/s" },
      { label: "회전각", unit: "°" },
    ],
  },
  "projective-transforms": {
    title: "판을 기울이면 먼 변이 100 px보다 짧아질까요?",
    note: "가까운 변을 축으로 판을 회전시킵니다. 두 센서가 잰 위치를 영상에 투영합니다. 점선은 목표 자세에서 먼 변이 놓일 자리입니다.",
    columns: [
      { label: "먼 변의 폭", unit: "px" },
      { label: "깊이", unit: "m" },
      { label: "기울기", unit: "°" },
    ],
  },
  "great-circle": {
    title: "두 그리퍼의 자세가 얼마나 가까워질까요?",
    note: "A는 x축 90°에 이어 1초부터 y축 90°를 명령합니다. B는 처음부터 합성축 120°를 명령합니다. 두 그리퍼의 좌표계를 같은 방향에서 봅니다.",
    columns: [
      { label: "자세 차이", unit: "°" },
      { label: "A의 x축 회전", unit: "°" },
      { label: "A의 y축 회전", unit: "°" },
      { label: "B의 회전", unit: "°" },
    ],
  },
}

const blue = "var(--study-blue)",
  orange = "var(--study-orange)",
  ink = "var(--study-ink)",
  green = "var(--study-green)"

// Project the columns of the two grippers' rotation matrices onto the
// same orthonormal viewing plane. The ends of the axes move with the body.
function Grippers({ matrix }: { matrix: number[] }) {
  const axes = ["x", "y", "z"]
  return (
    <>
      {[0, 1].map((body) => {
        const center = [80 + 140 * body, 106] as const
        return (
          <g key={body}>
            <text x={center[0]} y="19">
              {body === 0 ? "A · 두 축" : "B · 한 축"}
            </text>
            {[blue, orange, green].map((color, i) => {
              const j = 9 * body + i,
                x = matrix[j]!,
                y = matrix[j + 3]!,
                z = matrix[j + 6]!
              const tip = [
                center[0] + 59 * (0.8 * x - 0.6 * y),
                center[1] + 59 * (0.3 * x + 0.4 * y - Math.sqrt(0.75) * z),
              ] as const
              return (
                <g key={color}>
                  <line
                    {...svgLine(center, tip)}
                    stroke={color}
                    strokeWidth="4"
                  />
                  <circle {...svgCircle(tip, 5)} fill={color} />
                  {body === 0 && (
                    <text x={85 + 65 * i} y="194" fill={color}>
                      {axes[i]}축
                    </text>
                  )}
                </g>
              )
            })}
            <circle {...svgCircle(center, 4)} fill={ink} />
          </g>
        )
      })}
    </>
  )
}

function Pose({
  lesson,
  frames,
  step,
}: {
  lesson: ArmLesson
  frames: ArmFrame[]
  step: number
}) {
  const frame = frames[step]!
  if (lesson === "great-circle") return <Grippers matrix={frame.rotations} />
  if (lesson === "projective-transforms") {
    const width = frame.values[0]!
    const top = 188 - (160 * frame.sites[1]!) / frame.sites[2]!
    const left = [150 - width / 2, top] as const,
      right = [150 + width / 2, top] as const
    return (
      <>
        <polygon
          points={svgPoints([[70, 188], left, right, [230, 188]])}
          fill="var(--study-blue-soft)"
          stroke={blue}
          strokeWidth="2"
        />
        <line {...svgLine(left, right)} stroke={orange} strokeWidth="5" />
        <path
          d="M100 108H200"
          stroke={ink}
          strokeWidth="2"
          strokeDasharray="5 3"
        />
        <text x="41" y={svgNum(top + 5)} fill={orange}>
          먼 변
        </text>
        <text x="150" y="177">
          가까운 변
        </text>
      </>
    )
  }
  if (lesson === "adjoint") {
    const site = (i: number) =>
      [
        150 + 54 * (frame.sites[i]! - 2),
        157 - 54 * (frame.sites[i + 1]! + 1),
      ] as const
    const a = site(0),
      b = site(3)
    return (
      <>
        <path
          d="M150 157L42 103L258 81.4Z"
          fill="none"
          stroke="var(--study-line)"
          strokeDasharray="4 3"
        />
        <polygon
          points={svgPoints([[150, 157], a, b])}
          stroke={blue}
          fill="var(--study-blue-soft)"
          fillOpacity=".6"
          strokeWidth="2"
        />
        <circle cx="150" cy="157" r="5" />
        {[a, b].map(([x, y], i) => (
          <g key={i}>
            <circle {...svgCircle([x, y], 7)} fill={i ? orange : blue} />
            <text x={svgNum(x)} y={svgNum(y - 13)}>
              {i ? "B" : "S"}
            </text>
          </g>
        ))}
      </>
    )
  }
  const px = lesson === "modern-robotics-course"
  const pivot = px ? ([150, 164] as const) : ([30, 182] as const)
  const scale = px ? 810 : 122
  const tip = (f: ArmFrame) =>
    [pivot[0] + scale * f.sites[0]!, pivot[1] - scale * f.sites[1]!] as const
  const elbow = [
    pivot[0] + scale * Math.sqrt(0.75),
    pivot[1] - 0.5 * scale,
  ] as const
  const goal = px
    ? ([150, 164 - scale * 0.148575] as const)
    : ([30 + scale * 1.8 * Math.sqrt(0.75), 182 - scale * 0.9] as const)
  return (
    <>
      <line
        {...svgLine(pivot, goal)}
        stroke="var(--study-line)"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <polyline
        points={svgPoints(frames.slice(0, step + 1).map(tip))}
        stroke={green}
        strokeWidth="3"
        fill="none"
      />
      <polyline
        points={svgPoints(
          px ? [pivot, tip(frame)] : [pivot, elbow, tip(frame)]
        )}
        stroke={blue}
        strokeWidth="7"
        fill="none"
        strokeLinejoin="round"
      />
      <circle {...svgCircle(pivot, 7)} />
      {!px && <circle {...svgCircle(elbow, 6)} />}
      <circle
        {...svgCircle(goal, 10)}
        fill="none"
        stroke={ink}
        strokeWidth="2"
      />
      <circle {...svgCircle(tip(frame), 6)} fill={orange} />
      <text x={px ? 150 : 267} y={svgNum(goal[1] - 16)}>
        목표
      </text>
    </>
  )
}

export default function ArmMotion({
  mj,
  lesson,
}: {
  mj: MainModule
  lesson: string
}) {
  const key = lesson as ArmLesson
  const { title, note, columns } = views[key]
  const sim = useMjModel(mj, armXml(key))
  const [strong, setStrong] = useState(false)
  const frames = useMemo(
    () => (sim ? armFrames(mj, sim, key, strong) : []),
    [mj, sim, key, strong]
  )
  const { step, controls, setStep, reset } = usePlayback(
    Math.max(0, frames.length - 1),
    0.08
  )
  const point = frames[step]
  if (!point) return null
  const reading = columns.map(
    ({ label, unit }, i) =>
      label + " " + formatValue(point.values[i]!, 3) + " " + unit
  )
  return (
    <>
      <strong>{title}</strong>
      <div>{note}</div>
      <div className="mj-row">
        {[false, true].map((value) => (
          <button
            key={String(value)}
            type="button"
            aria-pressed={strong === value}
            onClick={() => {
              reset()
              setStrong(value)
            }}
          >
            {value ? "강한 제동" : "약한 제동"}
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 300 204"
        fontSize="15"
        fontWeight="600"
        fill={ink}
        textAnchor="middle"
        role="img"
        aria-label={title + " " + reading.join(", ")}
      >
        <Pose lesson={key} frames={frames} step={step} />
      </svg>
      <div className="mj-readout">
        <strong>
          {point.time.toFixed(2)}초 · {reading[0]}
        </strong>
        <div>{reading.slice(1).join(" · ")}</div>
      </div>
      {controls}
      <div>
        목표와의 각도 차이에 비례해 가속하고, 속도에 비례해 제동합니다. 같은
        속도에서 강한 제동의 감속 효과는 약한 제동의 네 배입니다. MuJoCo가
        필요한 토크를 구하고 그 토크로 0.002초씩 진행합니다. 접촉과 모터 한계는
        생략합니다.
      </div>
      <LessonData
        title={title}
        description="가로축은 출발 뒤 흐른 시간입니다. 0.04초 간격으로 기록한 2초 동안의 운동을 절반 속도로 재생합니다."
        columns={[{ label: "시간", unit: "초", digits: 2 }, ...columns]}
        rows={frames.map((f) => [f.time, ...f.values])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
