"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import {
  arcSpeeds,
  controlSpeeds,
  firstColumn,
  hingeRun,
  rotationSamples,
  hingeXml,
  last,
} from "./mj-hinge-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { PredictiveSampling } from "./mj-predictive-sampling"
import { LessonData } from "./lesson-data"
import { ServoComparison } from "./servo-comparison"
import { servoRows } from "./servo-data"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

type Frame = ReturnType<typeof hingeRun>[number]
type Point = [number, number]
const blue = "var(--study-blue)"
const orange = "var(--study-orange)"

function AnglePlot({
  frames,
  step,
  tilted,
}: {
  frames: Frame[]
  step: number
  tilted: boolean
}) {
  const points = frames.map(({ point: [x, y] }): Point => [
    160 + 96 * x,
    116 - 96 * y,
  ])
  const tip = points[step]!
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 320 232"
      role="img"
      aria-label="위에서 본 회전 경로와 현재 위치"
    >
      <ellipse
        cx="160"
        cy="116"
        rx="96"
        ry={tilted ? 48 : 96}
        fill="none"
        stroke="var(--study-grid)"
      />
      <path d="M45 116H275 M160 6V226" stroke="var(--study-line)" />
      <g fill="var(--study-muted)" fontSize="14">
        <text x="280" y="120">
          +x
        </text>
        <text x="167" y="15">
          +y
        </text>
      </g>
      <polyline
        points={svgPoints(points)}
        stroke="var(--study-muted)"
        strokeWidth="3"
        strokeDasharray="4 4"
        fill="none"
      />
      <polyline
        points={svgPoints(points.slice(0, step + 1))}
        stroke="var(--study-green)"
        strokeWidth="4"
        fill="none"
      />
      <line {...svgLine([160, 116], tip)} stroke={blue} strokeWidth="6" />
      <circle cx="160" cy="116" r="8" fill="var(--study-ink)" />
      <circle {...svgCircle(tip, 6)} fill={blue} />
      <circle
        {...svgCircle(points[last]!, 10)}
        fill="none"
        stroke={orange}
        strokeWidth="3"
      />
    </svg>
  )
}

function ControlPlot({
  frames,
  step,
  speed,
}: {
  frames: Frame[]
  step: number
  speed: number
}) {
  const points = frames.map(({ time, angle }): Point => [
    40 + 250 * time,
    174 - 35 * angle,
  ])
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 320 204"
      role="img"
      aria-label="시간에 따른 joint 오차. 주황색 점선은 이상적인 속도 제어, 파란 실선은 MuJoCo입니다."
    >
      <g fill="var(--study-muted)" fontSize="14">
        <text x="40" y="20">
          오차 (°)
        </text>
        {[0, 1, 2, 3, 4].map((n) => (
          <g key={n}>
            <text x="19" y={179 - 35 * n}>
              {n}
            </text>
            <line
              x1="40"
              x2="290"
              y1={174 - 35 * n}
              y2={174 - 35 * n}
              stroke="var(--study-grid)"
            />
          </g>
        ))}
        <text x="40" y="193" textAnchor="middle">
          0
        </text>
        <text x="165" y="193" textAnchor="middle">
          0.5
        </text>
        <text x="290" y="193" textAnchor="middle">
          1초
        </text>
      </g>
      <line
        {...svgLine(points[0]!, [290, 174 - 35 * (4 + speed)])}
        stroke={orange}
        strokeDasharray="5 4"
        strokeWidth="3"
      />
      <polyline
        points={svgPoints(points.slice(0, step + 1))}
        stroke={blue}
        strokeWidth="3"
        fill="none"
      />
      <circle {...svgCircle(points[step]!, 5)} fill={blue} />
    </svg>
  )
}

function coordinates(values: number[]) {
  return (
    "(" +
    values.map((v) => (Math.abs(v) < 0.00005 ? 0 : v).toFixed(4)).join(", ") +
    ") m"
  )
}

const time = { label: "시간", unit: "초", digits: 2 }
const jointAngle = { label: "joint 각도", unit: "°", digits: 1 }
const xAxis = { label: "끝점 x", unit: "m", digits: 4 }
const yAxis = { label: "끝점 y", unit: "m", digits: 4 }
const rotationViews = {
  tilted: {
    title: "점이 회전할 때 높이는 어떻게 달라질까요?",
    description:
      "위에서 본 그림에 보이지 않는 높이 z를 그립니다. 전체 표에서는 같은 시각의 x와 y도 확인할 수 있습니다.",
    columns: [
      time,
      { label: "높이 z", unit: "m", digits: 4 },
      jointAngle,
      xAxis,
      yAxis,
    ],
  },
  planar: {
    title: "끝점이 같은 두 경로는 중간에도 겹칠까요?",
    description:
      "월드 좌표 x를 비교합니다. 0.50초를 고르고 회전 방향을 바꿔 같은 시각의 값을 다시 확인하세요.",
    columns: [time, xAxis, jointAngle, yAxis],
  },
}
export default function Hinge({
  mj,
  lesson,
}: {
  mj: MainModule
  lesson: string
}) {
  const control = lesson === "lqr-mpc"
  const tilted = lesson === "matrix-exponential"
  const [choice, setChoice] = useState(0)
  const [sampling, setSampling] = useState(false)
  const [spin, setSpin] = useState(30)
  const speed = tilted ? spin : (control ? controlSpeeds : arcSpeeds)[choice]!
  const sim = useMjModel(mj, hingeXml(lesson))
  const { step, reset, controls, setStep } = usePlayback(last, 1 / last)
  const frames = useMemo(
    () => sim && hingeRun(mj, sim, lesson, speed),
    [mj, sim, lesson, speed]
  )
  const rows = useMemo(
    () =>
      frames && control
        ? servoRows(frames, (frame) => 4 + speed * frame.time)
        : null,
    [control, frames, speed]
  )
  const rotation = useMemo(
    () => (frames && !control ? rotationSamples(frames, tilted) : null),
    [frames, control, tilted]
  )
  if (!frames) return null
  if (control && sampling && sim) {
    return (
      <>
        <div className="mj-row">
          <button type="button" onClick={() => setSampling(false)}>
            속도 비교로 돌아가기
          </button>
        </div>
        <PredictiveSampling mj={mj} sim={sim} />
      </>
    )
  }
  const frame = frames[step]!
  return (
    <>
      {tilted ? (
        <div className="mj-sliders">
          <label>
            초기 각속도 {spin}°/s
            <input
              type="range"
              min="-360"
              max="360"
              step="15"
              value={spin}
              aria-label="초기 각속도"
              onChange={(e) => {
                reset()
                setSpin(e.currentTarget.valueAsNumber)
              }}
            />
          </label>
        </div>
      ) : (
        <div className="mj-row">
          {(control
            ? ["LQR", "MPC (p = 2)", "MPC (p = 0)"]
            : ["+20° 회전", "−340° 회전"]
          ).map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={choice === i}
              className={choice === i ? "mj-key" : undefined}
              onClick={() => {
                reset()
                setChoice(i)
              }}
            >
              {label}
            </button>
          ))}
          {control && (
            <button
              type="button"
              onClick={() => {
                reset()
                setSampling(true)
              }}
            >
              Predictive Sampling
            </button>
          )}
        </div>
      )}
      {control ? (
        <ControlPlot frames={frames} step={step} speed={speed} />
      ) : (
        <AnglePlot frames={frames} step={step} tilted={tilted} />
      )}
      {controls}
      <div className="mj-readout">
        <strong>
          {frame.time.toFixed(2)}초 · {control ? "오차" : "joint 각도"}{" "}
          {(Math.abs(frame.angle) < 1e-8 ? 0 : frame.angle).toFixed(
            control ? 3 : 1
          )}
          °
        </strong>
        {rows ? (
          <>
            <div>
              속도 명령 {speed.toFixed(3)}°/s · 현재 {frame.speed.toFixed(3)}°/s
            </div>
            <div>이상적인 오차 {rows[step]!.ideal.toFixed(3)}°</div>
          </>
        ) : (
          <>
            <div>끝점 {coordinates(frame.point)}</div>
            {tilted && (
              <div>
                식 (3.51) {coordinates(firstColumn(speed * frame.time))}
              </div>
            )}
          </>
        )}
      </div>
      {rotation && (
        <LessonData
          {...(tilted ? rotationViews.tilted : rotationViews.planar)}
          rows={rotation}
          step={step}
          onSeek={setStep}
          highlight="absolute"
        />
      )}
      {rows && <ServoComparison rows={rows} step={step} onSeek={setStep} />}
    </>
  )
}
