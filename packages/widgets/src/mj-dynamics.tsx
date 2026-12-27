"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import { ElbowMotion } from "./mj-elbow-motion"
import { TruckMotion } from "./mj-truck-motion"
import { useMjModel, usePlayback, type Sim } from "./mj-shared"
import { svgNum } from "./svg-number"

export const truckXml = `<mujoco>
 <option gravity="0 0 -10"/>
 <worldbody><body pos="0 0 .6">
  <joint type="slide" axis="1 0 0"/>
  <joint type="slide" axis="0 0 1"/>
  <joint type="hinge" axis="0 -1 0"/>
  <inertial pos="0 0 0" mass="100" diaginertia="2 2 2"/>
 </body></worldbody>
</mujoco>`
export const elbowXml = `<mujoco>
 <option gravity="0 0 0"/>
 <worldbody><body>
  <joint type="hinge" axis="0 0 1"/>
  <inertial pos=".5 0 0" mass="3" diaginertia=".001 .25 .25"/>
  <body pos="1 0 0">
   <joint type="hinge" axis="0 0 1"/>
   <inertial pos=".5 0 0" mass="3" diaginertia=".001 .25 .25"/>
  </body>
 </body></worldbody>
</mujoco>`

// Query each prescribed acceleration at rest. No time integration or contact solver.
export function dynamicsSweep(
  mj: MainModule,
  { model, data }: Sim,
  arm: boolean
) {
  return Array.from({ length: arm ? 19 : 11 }, (_, i) => {
    mj.mj_resetData(model, data)
    const input = arm ? i * 5 : i / 4
    if (arm) data.qpos[1] = (input * Math.PI) / 180
    data.qacc[0] = arm ? 1 : -input
    data.qacc[1] = arm ? 2 : 0
    mj.mj_inverse(model, data)
    const [x, z, torque] = [
      data.qfrc_inverse[0]!,
      data.qfrc_inverse[1]!,
      data.qfrc_inverse[2] ?? 0,
    ]
    if (!arm) {
      // Sum of normals is z. The horizontal force acts 0.6 m below G.
      const diff = (torque - 0.6 * x) / 0.15
      return [input, (z - diff) / 2, (z + diff) / 2] as const
    }
    data.qfrc_applied[0] = x
    data.qfrc_applied[1] = z
    data.qacc[0] = data.qacc[1] = 0
    mj.mj_forward(model, data)
    return [input, x, z, data.qacc[0]!, data.qacc[1]!] as const
  })
}

function Sweep({ mj, arm }: { mj: MainModule; arm: boolean }) {
  const sim = useMjModel(mj, arm ? elbowXml : truckXml)
  const rows = useMemo(
    () => (sim ? dynamicsSweep(mj, sim, arm) : []),
    [sim, mj, arm]
  )
  const { step, setStep, controls } = usePlayback(
    Math.max(0, rows.length - 1),
    0.45
  )
  const current = rows[step]
  if (!current) return null
  const [input, a, b] = current
  const title = arm
    ? "팔꿈치 각도와 두 모터의 토크"
    : "가속도와 두 받침의 수직항력"
  const label = arm
    ? `각도 ${input}° · 어깨 ${a.toFixed(2)} · 팔꿈치 ${b.toFixed(2)} N·m · 각가속도 (${current[3]!.toFixed(2)}, ${current[4]!.toFixed(2)}) rad/s²`
    : `가속도 ${input} m/s² · A ${svgNum(a)} N · B ${svgNum(b)} N`
  const x = (i: number) => svgNum(46 + (216 * i) / (rows.length - 1))
  const y = (n: number) => svgNum(155 - (115 * n) / (arm ? 14 : 1000))
  return (
    <>
      {controls}
      <svg
        className="mj-plot"
        viewBox="0 0 310 201"
        role="img"
        aria-label={title + " · " + label}
        fill="var(--study-ink)"
        fontSize="13"
        textAnchor="middle"
      >
        <text x="155" y="18">
          {arm ? "어깨 (파랑) · 팔꿈치 (주황) N·m" : "A (파랑) · B (주황) N"}
        </text>
        {(arm ? [0, 7, 14] : [0, 500, 1000]).map((n) => (
          <g key={n}>
            <text x="21" y={y(n)}>
              {n}
            </text>
            <path d={`M46 ${y(n)}h216`} stroke="var(--study-grid)" />
          </g>
        ))}
        <path
          d={`M${x(step)} 32v126`}
          stroke="var(--study-muted)"
          strokeDasharray="3 3"
        />
        {([1, 2] as const).map((j) => (
          <g
            key={j}
            color={j === 1 ? "var(--study-blue)" : "var(--study-orange)"}
          >
            <polyline
              points={rows.map((r, i) => x(i) + "," + y(r[j])).join(" ")}
              stroke="currentColor"
              fill="none"
              strokeWidth="2.6"
            />
            <circle cx={x(step)} cy={y(current[j])} r="4" fill="currentColor" />
          </g>
        ))}
        <text x="46" y="181">
          0
        </text>
        <text x="155" y="181">
          {arm ? "팔꿈치 각도 (°)" : "가속도 (m/s²)"}
        </text>
        <text x="262" y="181">
          {arm ? "90" : "2.5"}
        </text>
      </svg>
      <div className="mj-readout" role="status">
        {label}
      </div>
      <LessonData
        title={title}
        description={
          arm
            ? "계산한 두 토크를 다시 입력했을 때 각가속도를 확인하세요."
            : "왼쪽 받침을 누르는 힘이 0이 되는 순간을 확인하세요."
        }
        columns={
          arm
            ? [
                { label: "각도", unit: "°", digits: 0 },
                { label: "어깨", unit: "N·m", digits: 2 },
                { label: "팔꿈치", unit: "N·m", digits: 2 },
                { label: "첫 각가속도", unit: "rad/s²", digits: 2 },
                { label: "둘째 각가속도", unit: "rad/s²", digits: 2 },
              ]
            : [
                { label: "가속도", unit: "m/s²", digits: 2 },
                { label: "A", unit: "N", digits: 0 },
                { label: "B", unit: "N", digits: 0 },
              ]
        }
        rows={rows.map((row) => [...row])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
export function TruckSweep({ mj }: { mj: MainModule }) {
  const [show, setShow] = useState(false)
  return (
    <>
      <Sweep mj={mj} arm={false} />
      <div className="mj-row">
        <button
          type="button"
          aria-expanded={show}
          onClick={() => setShow(!show)}
        >
          {show ? "탁자 운동 접기" : "탁자가 넘어지는 과정 보기"}
        </button>
      </div>
      {show && <TruckMotion mj={mj} />}
    </>
  )
}
export function ElbowSweep({ mj }: { mj: MainModule }) {
  return (
    <>
      <Sweep mj={mj} arm />
      <ElbowMotion mj={mj} xml={elbowXml} />
    </>
  )
}
