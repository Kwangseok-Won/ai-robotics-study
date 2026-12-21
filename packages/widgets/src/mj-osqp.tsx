"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import { hingeXml, last as stepsPerSecond } from "./mj-hinge-model"
import { finalStep, type Plan, trackPlan } from "./mj-osqp-model"
import { ServoPlot } from "./mj-servo-plot"
import { useMjModel, usePlayback } from "./mj-shared"
import { ServoComparison } from "./servo-comparison"
import { servoRows } from "./servo-data"

export default function OsqpServo({ mj }: { mj: MainModule }) {
  const [plan, setPlan] = useState<Plan>("qp")
  const sim = useMjModel(mj, hingeXml("lqr-mpc"))
  const { step, controls, setStep } = usePlayback(finalStep, 1 / stepsPerSecond)
  const plot = useMemo(() => {
    if (!sim) return null
    const frames = trackPlan(mj, sim, plan)
    return { frames, rows: servoRows(frames, (frame) => frame.ideal) }
  }, [mj, sim, plan])
  if (!plot) return null
  const { time, angle, ideal, speed, command } = plot.frames[step]!
  return (
    <>
      <div className="mj-row" role="group" aria-label="속도 명령 선택">
        {(["qp", "clip"] as const).map((key) => (
          <button
            key={key}
            type="button"
            data-plan={key}
            aria-pressed={plan === key}
            onClick={() => {
              setStep(step)
              setPlan(key)
            }}
          >
            {key === "qp" ? "QP 계획" : "한도만 적용"}
          </button>
        ))}
      </div>
      <ServoPlot rows={plot.rows} step={step} />
      {controls}
      <div className="mj-row">
        {[1, 2].map((t) => (
          <button
            key={t}
            type="button"
            data-jump={t}
            onClick={() => setStep(t * stepsPerSecond)}
          >
            {t}초로 이동
          </button>
        ))}
      </div>
      <div className="mj-readout">
        <div className="mj-row">
          <strong>
            {time.toFixed(2)}초 · MuJoCo {angle.toFixed(3)}°
          </strong>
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
