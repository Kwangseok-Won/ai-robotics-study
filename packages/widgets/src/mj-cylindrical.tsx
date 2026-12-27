"use client"

import type { MainModule } from "@mujoco/mujoco"
import type { Vec2, Vec3 } from "@workspace/kinematics"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import { radiusSweep, xml, type Reading } from "./mj-cylindrical-model"
import { SlideRelease } from "./mj-slide-release"
import { useMjModel } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum } from "./svg-number"

const columns = [
  { label: "반지름", unit: "m", digits: 1 },
  { label: "속력", unit: "m/s", digits: 4 },
  ...["x", "y", "z"].map((label) => ({ label, unit: "m", digits: 4 })),
  ...["x 속도", "y 속도", "z 속도"].map((label) => ({
    label,
    unit: "m/s",
    digits: 4,
  })),
]

const blue = "var(--study-blue)"
const teal = "var(--study-green)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const coords = (v: Vec3) =>
  "(" + v.map((n) => formatValue(n, 4)).join(", ") + ")"
const center: Vec2 = [125, 145]
const plan = ([x, y]: Vec3): Vec2 => [125 + 24 * x, 145 - 24 * y]

function Diagram({ point, rail }: { point: Reading; rail: Vec3 }) {
  const { tip, radius, velocity, speed } = point
  const p = plan(tip)
  const z = svgNum(145 - 48 * tip[2])
  const [vx, vy] = velocity
  const end: Vec2 = [p[0] + 24 * vx, p[1] - 24 * vy]
  const angle = (Math.atan2(-vy, vx) * 180) / Math.PI
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 340 284"
      role="img"
      aria-label={`위에서 본 회전 레일과 높이 눈금. End-effector 위치 ${coords(tip)} m, 속도 ${coords(velocity)} m/s.`}
    >
      <g fill={ink} fontSize="14">
        <text x="12" y="22">
          위에서 본 모습
        </text>
        <text x="125" y="28" textAnchor="middle">
          +y
        </text>
        <text x="241" y="150">
          +x
        </text>
        <text x="271" y="22">
          z (m)
        </text>
      </g>
      <g stroke="var(--study-grid)" fill="none">
        {[1, 2, 3, 4].map((r) => (
          <circle key={r} {...svgCircle(center, r * 24)} />
        ))}
        <path d="M14 145 H236 M125 34 V256" stroke="var(--study-line)" />
        <path d="M265 10 V255" />
      </g>
      <circle
        {...svgCircle(center, radius * 24)}
        stroke={teal}
        fill="none"
        strokeWidth="1.6"
        strokeDasharray="4 4"
      />
      <line
        {...svgLine(center, plan(rail))}
        stroke={blue}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle {...svgCircle(center, 6)} fill={ink} />
      <path
        d="M286 49 V241"
        stroke="var(--study-grid)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      {[-2, -1, 0, 1, 2].map((value) => (
        <g key={value} transform={`translate(286 ${145 - 48 * value})`}>
          <path d="M-8 0 H8" stroke="var(--study-line)" strokeWidth="1.5" />
          <text x="14" y="5" fill={ink} fontSize="14">
            {value}
          </text>
        </g>
      ))}
      <line x1="286" x2="286" y1="145" y2={z} stroke={orange} strokeWidth="4" />
      <g fill={orange} stroke="var(--study-bg)" strokeWidth="1.5">
        <circle cx="286" cy={z} r="6" />
        <circle {...svgCircle(p, 6)} />
      </g>
      {radius > 0 && (
        <g fill={teal}>
          <line {...svgLine(p, end)} stroke={teal} strokeWidth="3" />
          <path
            d="M0 0 L-9 -5 V5 Z"
            transform={`translate(${svgNum(end[0])} ${svgNum(end[1])}) rotate(${svgNum(angle)}) scale(${svgNum(Math.min(1, (24 * speed) / 12))})`}
          />
        </g>
      )}
      <g fontSize="14">
        <text x="14" y="276" fill={blue}>
          레일
        </text>
        <text x="91" y="276" fill={orange}>
          End-effector
        </text>
        <text x="232" y="276" fill={teal}>
          접선 속도
        </text>
      </g>
    </svg>
  )
}

export default function Cylindrical({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, xml)
  const [step, setStep] = useState(20)
  const [angle, setAngle] = useState(60)
  const [height, setHeight] = useState(1.5)
  const sweep = useMemo(
    () => sim && radiusSweep(mj, sim, angle, height),
    [mj, sim, angle, height]
  )
  if (!sweep) return null
  const point = sweep.readings[step]!
  const { radius, tip, speed, velocity } = point
  return (
    <>
      <strong>레일을 초당 30°씩 돌리면 팔 끝은 얼마나 빠를까요?</strong>
      <div>
        각 자세에서 두 직동 joint의 속도는 0으로 둡니다. 회전 joint만 움직이는
        순간의 속도를 잽니다.
      </div>
      <Diagram point={point} rail={sweep.readings[40]!.tip} />
      <div className="mj-readout" aria-live="polite">
        <div>월드 좌표 {coords(tip)} m</div>
        <div>속도 {coords(velocity)} m/s</div>
        <div>
          속력 <strong>{formatValue(speed, 4)} m/s</strong>
        </div>
        <div>
          {radius === 0
            ? "팔 끝이 회전축 위에 있습니다. 레일이 돌아도 팔 끝의 위치는 그대로입니다."
            : "초록색 화살표는 점선 원의 접선을 따라갑니다. 화살표 길이는 속력에 비례합니다."}
        </div>
      </div>
      <div className="mj-row">
        {[0, 2, 4].map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={radius === r}
            onClick={() => setStep(r * 10)}
          >
            r = {r} m
          </button>
        ))}
        <button
          type="button"
          onClick={() => setAngle(angle > 150 ? angle - 330 : angle + 30)}
        >
          30° 더 돌리기
        </button>
        <button
          type="button"
          onClick={() => {
            setStep(20)
            setAngle(60)
            setHeight(1.5)
          }}
        >
          기본값
        </button>
      </div>
      <div className="mj-sliders">
        <label>
          반지름 r <b>{radius.toFixed(1)} m</b>
          <input
            type="range"
            min={0}
            max={4}
            step={0.1}
            value={radius}
            aria-label="반지름 r"
            aria-valuetext={radius + " m"}
            onChange={(e) =>
              setStep(Math.round(e.currentTarget.valueAsNumber * 10))
            }
          />
        </label>
        <label>
          회전각 θ <b>{angle}°</b>
          <input
            type="range"
            min={-180}
            max={180}
            value={angle}
            aria-label="회전각 θ"
            aria-valuetext={angle + "°"}
            onChange={(e) => setAngle(e.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          높이 z <b>{height.toFixed(1)} m</b>
          <input
            type="range"
            min={-2}
            max={2}
            step={0.1}
            value={height}
            aria-label="높이 z"
            aria-valuetext={height + " m"}
            onChange={(e) => setHeight(e.currentTarget.valueAsNumber)}
          />
        </label>
      </div>
      <LessonData
        title="반지름이 두 배가 되면 속력은 어떻게 될까요?"
        description="회전각과 높이를 유지한 채 반지름을 0.1 m씩 바꿔 봅니다. 전체 표에서 위치와 속도의 각 성분을 비교하세요."
        columns={columns}
        rows={sweep.rows}
        step={step}
        onSeek={setStep}
      />
      <SlideRelease mj={mj} rail="horizontal" />
    </>
  )
}
