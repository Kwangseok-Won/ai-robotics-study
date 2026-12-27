"use client"
import { useMemo } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { MotionComparison } from "./mj-motion-comparison"
import { railRun, railSweep, railXml } from "./mj-rotating-frames-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { LessonData } from "./lesson-data"
import { svgNum, svgPoints } from "./svg-number"

const x = (v: number) => svgNum(157 + 112 * v)
const y = (a: number) => svgNum(99 - 28 * a)

export default function RailSensors({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, railXml)
  const frames = useMemo(() => (sim ? railSweep(mj, sim) : []), [mj, sim])
  const runs = useMemo(
    () =>
      sim && {
        driven: railRun(mj, sim, true),
        free: railRun(mj, sim, false),
      },
    [mj, sim]
  )
  const { step, setStep, controls } = usePlayback(
    Math.max(0, frames.length - 1),
    0.35
  )
  const frame = frames[step]
  if (!frame || !runs) return null
  const { speed, vx, vy, ax, ay } = frame
  const label = `속도 (${vx.toFixed(3)}, ${vy.toFixed(2)}) m/s · 가속도 가로 ${ax.toFixed(2)} m/s² · 세로 ${ay.toFixed(2)} m/s²`
  return (
    <>
      {controls}
      <svg
        className="mj-plot"
        viewBox="0 0 310 210"
        fill="var(--study-ink)"
        fontSize="13"
        textAnchor="middle"
        role="img"
        aria-label={label}
      >
        <text x="155" y="19">
          가로 (파랑) · 세로 (주황) 가속도 (m/s²)
        </text>
        {[-2, 0, 2].map((a) => (
          <g key={a}>
            <text x="21" y={y(a) + 4}>
              {a}
            </text>
            <line
              x1={x(-1)}
              x2={x(1)}
              y1={y(a)}
              y2={y(a)}
              stroke="var(--study-grid)"
            />
          </g>
        ))}
        <line
          x1={x(speed)}
          x2={x(speed)}
          y1="31"
          y2="163"
          stroke="var(--study-muted)"
          strokeDasharray="4 3"
        />
        {(["ax", "ay"] as const).map((k) => (
          <g
            key={k}
            stroke={k === "ax" ? "var(--study-blue)" : "var(--study-orange)"}
          >
            <polyline
              points={svgPoints(frames.map((f) => [x(f.speed), y(f[k])]))}
              fill="none"
              strokeWidth="2"
            />
            <circle
              cx={x(speed)}
              cy={y(frame[k])}
              r={k === "ax" ? 6 : 3}
              strokeWidth="2"
              fill="var(--study-bg)"
            />
          </g>
        ))}
        {[-1, 0, 1].map((u) => (
          <text key={u} x={x(u)} y={180}>
            {u}
          </text>
        ))}
        <text x="157" y="201">
          상대 속도 (m/s)
        </text>
      </svg>
      <div className="mj-readout" role="status">
        {label}
      </div>
      <LessonData
        title="슬라이더에서 잰 속도와 가속도"
        description="상대 속도를 바꿀 때 가속도의 가로 성분과 세로 성분을 비교하세요."
        columns={[
          { label: "상대 속도", unit: "m/s", digits: 3 },
          { label: "가로 속도", unit: "m/s", digits: 3 },
          { label: "세로 속도", unit: "m/s", digits: 2 },
          { label: "가로 가속도", unit: "m/s²", digits: 2 },
          { label: "세로 가속도", unit: "m/s²", digits: 2 },
        ]}
        rows={frames.map((f) => [f.speed, f.vx, f.vy, f.ax, f.ay])}
        step={step}
        onSeek={setStep}
      />
      <MotionComparison
        title="시간에 따른 슬라이더의 움직임"
        question="모터가 안쪽으로 당기는 힘을 끄면 어떻게 될까요?"
        runs={[
          ["속도 유지", runs.driven],
          ["자유 이동", runs.free],
        ]}
        describe={(f) =>
          `반지름 ${f.radius.toFixed(2)} m · 상대 속도 ${f.speed.toFixed(2)} m/s · 모터 힘 ${f.force.toFixed(2)} N`
        }
      />
    </>
  )
}
