"use client"
import { useMemo } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { AxisPlot } from "./linear-basics"
import { axisXml, measureAxes } from "./mj-linear-basics-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { LessonData } from "./lesson-data"
import { formatValue as fmt } from "./sample-data"

export default function AxisLab({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, axisXml)
  const frames = useMemo(() => (sim ? measureAxes(mj, sim) : []), [mj, sim])
  const { step, setStep, controls } = usePlayback(
    Math.max(0, frames.length - 1),
    0.3
  )
  const q = frames[step]
  if (!q) return null
  return (
    <>
      {controls}
      <AxisPlot q={q} />
      <div role="status" className="mj-readout">
        {q.degrees}° · 추정 위치 ({fmt(q.x, 2)}, {fmt(q.y, 2)}) m
      </div>
      <LessonData
        title="축 방향에 따른 추정 위치"
        description="행을 골라 두 센서가 나란해질 때 위치가 어떻게 달라지는지 비교하세요."
        columns={[
          { label: "각도", unit: "°", digits: 0 },
          { label: "동쪽", unit: "m" },
          { label: "북쪽", unit: "m" },
        ]}
        rows={frames.map((f) => [f.degrees, f.x, f.y])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
