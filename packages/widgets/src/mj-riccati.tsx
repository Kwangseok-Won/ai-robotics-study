"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import { hingeXml } from "./mj-hinge-model"
import { finalStep, riccatiRun, samplePeriod } from "./mj-riccati-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { ServoComparison } from "./servo-comparison"
import { servoRows } from "./servo-data"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

const blue = "#1159a9"
const orange = "#b14e09"
const weights = ["0", "√2", "2√2"]

function point(time: number, angle: number) {
  return [34 + 134 * time, 186 - 36 * angle] as const
}

export default function RiccatiServo({ mj }: { mj: MainModule }) {
  const [initial, setInitial] = useState<0 | 1 | 2>(0)
  const sim = useMjModel(mj, hingeXml("lqr-mpc"))
  const { step, reset, controls, setStep } = usePlayback(
    finalStep,
    samplePeriod
  )
  const plot = useMemo(() => {
    if (!sim) return null
    const frames = riccatiRun(mj, sim, initial)
    return {
      frames,
      rows: servoRows(frames, (frame) => frame.ideal),
      actual: svgPoints(frames.map((f) => point(f.time, f.angle))),
      ideal: svgPoints(frames.map((f) => point(f.time, f.ideal))),
    }
  }, [mj, sim, initial])
  if (!plot) return null
  const { time, angle, ideal, speed, gain, command } = plot.frames[step]!
  return (
    <>
      <div className="mj-row" role="group" aria-label="끝 비용의 가중치">
        {([0, 1, 2] as const).map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={n === initial}
            onClick={() => {
              reset()
              setInitial(n)
            }}
          >
            p = {weights[n]}
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 320 216"
        role="img"
        aria-label="2초 동안의 joint 오차입니다. 파란 실선은 MuJoCo, 주황색 점선은 이상적인 속도 제어입니다."
      >
        <g fill="#445464" fontSize="14">
          <text x="10" y="22">
            오차 (°)
          </text>
          <path d="M83 17H107" stroke={blue} strokeWidth="3" />
          <text x="112" y="22">
            MuJoCo
          </text>
          <path
            d="M184 17H210"
            stroke={orange}
            strokeWidth="3"
            strokeDasharray="5 4"
          />
          <text x="215" y="22">
            이상적 모델
          </text>
          {[0, 1, 2, 3, 4].map((n) => (
            <g key={n}>
              <text x="12" y={191 - 36 * n}>
                {n}
              </text>
              <line {...svgLine(point(0, n), point(2, n))} stroke="#d1dce6" />
              <text x={34 + 67 * n} y="206" textAnchor="middle">
                {n / 2}초
              </text>
            </g>
          ))}
        </g>
        <line {...svgLine(point(time, 0), point(time, 4))} stroke="#698097" />
        <polyline
          points={plot.ideal}
          stroke={orange}
          strokeWidth="2.5"
          strokeDasharray="5 4"
          fill="none"
        />
        <polyline
          points={plot.actual}
          stroke={blue}
          strokeWidth="2.5"
          fill="none"
        />
        <circle
          {...svgCircle(point(time, ideal), 6)}
          stroke={orange}
          fill="white"
          strokeWidth="2"
        />
        <circle {...svgCircle(point(time, angle), 4)} fill={blue} />
      </svg>
      {controls}
      <div className="mj-readout">
        <strong>
          {time.toFixed(2)}초 · 이득 K = {gain.toFixed(3)}
        </strong>
        <div className="mj-row">
          <span>MuJoCo {angle.toFixed(3)}°</span>
          <span>이상적 모델 {ideal.toFixed(3)}°</span>
        </div>
        <div className="mj-row">
          <span>
            {command === null
              ? "추가 명령 없음"
              : `속도 명령 ${command.toFixed(3)}°/s`}
          </span>
          <span>현재 속도 {speed.toFixed(3)}°/s</span>
        </div>
      </div>
      <ServoComparison rows={plot.rows} step={step} onSeek={setStep} />
    </>
  )
}
