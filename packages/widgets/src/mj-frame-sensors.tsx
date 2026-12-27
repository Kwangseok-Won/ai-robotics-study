"use client"
import { useMemo } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import { useMjModel, usePlayback, type Sim } from "./mj-shared"
import { svgPoints, svgNum } from "./svg-number"

// Each frame is an independent velocity or posture query. No time integration.
export const velocityXml = `<mujoco><worldbody>
 <body pos="2 -1 0">
  <joint type="hinge" axis="0 0 1"/>
  <geom type="capsule" fromto="-2 1 0 2 1.4 0" size="0.05"/>
  <site name="S" pos="-2 1 0"/>
  <site name="B" pos="2 1.4 0"/>
 </body></worldbody>
 <sensor><framelinvel objtype="site" objname="S"/><framelinvel objtype="site" objname="B"/></sensor>
</mujoco>`
export const boardXml = `<mujoco><worldbody>
 <body pos="0 0 4">
  <joint type="hinge" axis="1 0 0"/>
  <geom type="box" size="2 2 0.02" pos="0 2 0"/>
  <site name="left" pos="-2 4 0"/>
  <site name="right" pos="2 4 0"/>
 </body></worldbody>
 <sensor><framepos objtype="site" objname="left"/><framepos objtype="site" objname="right"/></sensor>
</mujoco>`

export function measureFrames(
  mj: MainModule,
  { data, model }: Sim,
  board: boolean
) {
  mj.mj_resetData(model, data)
  return Array.from({ length: board ? 13 : 17 }, (_, i) => {
    const input = board ? i / 20 : i / 4 - 2
    if (board) data.qpos[0] = Math.asin(input)
    else data.qvel[0] = input
    mj.mj_forward(model, data)
    const d = data.sensordata
    if (board) {
      const depth = d[5]!
      const width = 160 * (d[3]! / depth - d[0]! / d[2]!)
      return [input, depth, width] as const
    }
    return [input, d[1]!, d[4]!] as const
  })
}

export function FrameSensors({
  mj,
  board,
}: {
  mj: MainModule
  board: boolean
}) {
  const sim = useMjModel(mj, board ? boardXml : velocityXml)
  const rows = useMemo(
    () => (sim ? measureFrames(mj, sim, board) : []),
    [mj, sim, board]
  )
  const { step, controls, setStep } = usePlayback(
    Math.max(0, rows.length - 1),
    0.45
  )
  const row = rows[step]
  if (!row) return null
  const [input, a, b] = row
  const title = board ? "판의 기울기와 사진 속 폭" : "두 점의 월드 y 방향 속도"
  const label = board
    ? `sin θ = ${input.toFixed(2)} · 깊이 ${a.toFixed(2)} m · 먼 변 ${b.toFixed(1)} px`
    : `각속도 ${input.toFixed(2)} rad/s · S ${a.toFixed(2)} m/s · B ${b.toFixed(2)} m/s`
  const x = (i: number) => 42 + (224 * i) / (rows.length - 1)
  const y = (n: number) => (board ? 40 + 2 * (160 - n) : 100 - 15 * n)
  return (
    <>
      {controls}
      <svg
        className="mj-plot"
        viewBox="0 0 302 202"
        role="img"
        aria-label={title + " · " + label}
        fontSize="13"
        fill="var(--study-ink)"
        textAnchor="middle"
      >
        <text x="151" y="19">
          {board ? "사진 속 먼 변 (px)" : "S (파랑) · B (주황) · 속도 (m/s)"}
        </text>
        {(board ? [160, 130, 100] : [4, 0, -4]).map((n) => (
          <g key={n}>
            <text x="21" y={y(n) + 4}>
              {n}
            </text>
            <path d={`M42 ${y(n)}h224`} stroke="var(--study-grid)" />
          </g>
        ))}
        <path
          d={`M${svgNum(x(step))} 31V169`}
          stroke="var(--study-muted)"
          strokeDasharray="3 3"
        />
        {([1, 2] as const).map((j) =>
          board && j === 1 ? null : (
            <g
              key={j}
              stroke={j === 1 ? "var(--study-blue)" : "var(--study-orange)"}
            >
              <polyline
                points={svgPoints(rows.map((r, i) => [x(i), y(r[j])]))}
                strokeWidth={2}
                fill="none"
              />
              <circle
                cx={svgNum(x(step))}
                cy={svgNum(y(row[j]))}
                r={4}
                fill="var(--study-bg)"
                strokeWidth={2}
              />
            </g>
          )
        )}
        <text x="42" y="189">
          {board ? "0" : "−2"}
        </text>
        <text x="151" y="189">
          {board ? "sin θ" : "각속도 (rad/s)"}
        </text>
        <text x="266" y="189">
          {board ? "0.6" : "2"}
        </text>
      </svg>
      <div className="mj-readout" role="status">
        {label}
      </div>
      <LessonData
        title={title}
        description={
          board
            ? "기울일수록 깊이와 폭이 어떻게 달라지는지 살펴보세요."
            : "회전 방향이 바뀌면 두 속도의 부호가 함께 바뀝니다."
        }
        columns={
          board
            ? [
                { label: "sin θ", unit: "", digits: 2 },
                { label: "깊이", unit: "m", digits: 2 },
                { label: "폭", unit: "px", digits: 1 },
              ]
            : [
                { label: "각속도", unit: "rad/s", digits: 2 },
                { label: "S 속도", unit: "m/s", digits: 2 },
                { label: "B 속도", unit: "m/s", digits: 2 },
              ]
        }
        rows={rows.map((row) => [...row])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
