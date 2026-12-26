"use client"

import { useMemo } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { PointPlot } from "./math-basics"
import { measurePoints, sensorXml } from "./mj-math-basics-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { LessonData } from "./lesson-data"
import { formatValue as fmt } from "./sample-data"

export default function SensorLab({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, sensorXml)
  const frames = useMemo(() => (sim ? measurePoints(mj, sim) : []), [mj, sim])
  const { step, setStep, controls } = usePlayback(
    Math.max(0, frames.length - 1),
    0.1
  )
  const p = frames[step]
  if (!p) return null
  return (
    <>
      {controls}
      <div className="mj-row">
        {[0, 90, 180, 270].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={p.degrees === value}
            onClick={() => setStep(value / 5)}
          >
            {value}°
          </button>
        ))}
      </div>
      <PointPlot {...p} />
      <div role="status" className="mj-readout">
        {p.degrees}° · 월드 좌표 ({fmt(p.x, 2)}, {fmt(p.y, 2)}) m
      </div>
      <LessonData
        title="센서의 각도별 물체 좌표"
        description="MuJoCo가 두 기준점의 위치를 5° 간격으로 계산했습니다. 행을 선택해 화살표를 확인하세요."
        columns={[
          { label: "방향", unit: "°", digits: 0 },
          { label: "동쪽 좌표", unit: "m" },
          { label: "북쪽 좌표", unit: "m" },
        ]}
        rows={frames.map((r) => [r.degrees, r.x, r.y])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
