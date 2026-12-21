"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import { hingeXml } from "./mj-hinge-model"
import { finalStep, riccatiRun, samplePeriod } from "./mj-riccati-model"
import { ServoPlot } from "./mj-servo-plot"
import { useMjModel, usePlayback } from "./mj-shared"
import { ServoComparison } from "./servo-comparison"
import { servoRows } from "./servo-data"

const weights = ["0", "√2", "2√2"]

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
      <ServoPlot rows={plot.rows} step={step} />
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
