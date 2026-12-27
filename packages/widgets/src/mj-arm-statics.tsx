"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import { useMjModel, type Sim } from "./mj-shared"
import { urdfXml } from "./mj-urdf-model"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const trials = [
  { label: "두 성분", b: 90, fx: 2, fy: 3, m: 0 },
  { label: "모멘트 추가", b: 90, fx: 2, fy: 3, m: 1 },
  { label: "위로만", b: 90, fx: 0, fy: 3, m: 0 },
  { label: "곧게 펴기", b: 0, fx: 2, fy: 0, m: 0 },
]

// Gravity is perpendicular to this arm's plane. With both joints at rest
// there is no bias torque, so motors exactly oppose the reaction load.
export function staticsTrials(mj: MainModule, { model, data }: Sim) {
  const joint = (name: string) =>
    mj.mj_name2id(model, mj.mjtObj.mjOBJ_JOINT.value, name)
  const first = joint("J1")
  const second = joint("J2")
  const tip = mj.mj_name2id(model, mj.mjtObj.mjOBJ_BODY.value, "tip")
  if (Math.min(first, second, tip) < 0)
    throw new Error("Missing URDF arm frame")
  const loads = new mj.DoubleBuffer(model.nv)
  try {
    return trials.map((trial) => {
      const { b, fx, fy, m } = trial
      mj.mj_resetData(model, data)
      data.qpos[model.jnt_qposadr[second]!] = (b * Math.PI) / 180
      mj.mj_forward(model, data)
      // The wrench acts at the tip link origin, not at the inertial frame.
      const x = data.xpos[3 * tip]!
      const y = data.xpos[3 * tip + 1]!
      const point = [x, y, data.xpos[3 * tip + 2]!]
      // mj_applyFT adds to its output, so clear the previous trial.
      const torque: Float64Array = loads.GetView()
      torque.fill(0)
      mj.mj_applyFT(model, data, [-fx, -fy, 0], [0, 0, -m], point, tip, loads)
      return {
        ...trial,
        x,
        y,
        tau1: -torque[model.jnt_dofadr[first]!]!,
        tau2: -torque[model.jnt_dofadr[second]!]!,
      }
    })
  } finally {
    loads.delete()
  }
}

export default function MjArmStatics({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, urdfXml)
  const rows = useMemo(() => (sim ? staticsTrials(mj, sim) : []), [mj, sim])
  const [step, setStep] = useState(0)
  const row = rows[step]
  if (!row) return null
  const { b, fx, fy, m, x, y, tau1, tau2 } = row
  const tip = [36 + 110 * x, 174 - 110 * y] as const
  const end = [tip[0] + 18 * fx, tip[1] - 18 * fy] as const
  const angle = (-Math.atan2(fy, fx) * 180) / Math.PI
  const wrench = `힘 (${fx}, ${fy}) N · 모멘트 ${m} N·m`
  return (
    <>
      <div className="mj-row">
        {rows.map((item, i) => (
          <button
            type="button"
            key={item.label}
            aria-pressed={i === step}
            onClick={() => setStep(i)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 300 212"
        role="img"
        aria-label={`J2 각도 ${b}°. 펜이 턱에 가하는 ${wrench}`}
        fontSize="14"
        fill="var(--study-ink)"
      >
        <path
          d="M36 28V174H286 M36 86H234 M146 86V174"
          fill="none"
          stroke="var(--study-grid)"
        />
        <text x="24" y="22">
          y
        </text>
        <text x="283" y="195">
          x
        </text>
        <polyline
          points={svgPoints([[36, 174], [146, 174], tip])}
          fill="none"
          stroke="var(--study-blue)"
          strokeWidth="6"
        />
        <circle cx="36" cy="174" r="6" fill="var(--study-blue)" />
        <circle cx="146" cy="174" r="6" fill="var(--study-blue)" />
        <text x="28" y="199">
          J1
        </text>
        <text x="119" y="199">
          J2 · {b}°
        </text>
        <circle {...svgCircle(tip, 6)} fill="var(--study-orange)" />
        <line
          {...svgLine(tip, end)}
          stroke="var(--study-orange)"
          strokeWidth="3.5"
        />
        <path
          d="M0 0l-11 -5v10z"
          fill="var(--study-orange)"
          transform={`translate(${svgNum(end[0])} ${svgNum(end[1])}) rotate(${svgNum(angle)})`}
        />
        <text x={svgNum(tip[0] + 9)} y={svgNum(tip[1] + 20)}>
          펜
        </text>
        {m !== 0 && (
          <g transform={`translate(${svgNum(tip[0])} ${svgNum(tip[1])})`}>
            <path
              d="M0 -24A24 24 0 0 0 -24 0"
              fill="none"
              stroke="var(--study-violet)"
              strokeWidth="3"
            />
            <path d="M-24 5l-5 -10h10z" fill="var(--study-violet)" />
            <text x="-30" y="-22" textAnchor="end">
              +1 N·m
            </text>
          </g>
        )}
        <path
          d="M232 19v5h36v-5"
          fill="none"
          stroke="var(--study-ink)"
          strokeWidth="2"
        />
        <text x="250" y="42" textAnchor="middle">
          2 N
        </text>
      </svg>
      <div className="mj-readout" role="status">
        <div>펜이 턱에 가하는 {wrench}</div>
        <div>
          유지 토크 · J1 {formatValue(tau1, 2)} N·m · J2 {formatValue(tau2, 2)}{" "}
          N·m
        </div>
      </div>
      <p>
        주황색은 펜이 턱을 미는 힘입니다. MuJoCo는 턱이 펜에 되돌려 주는 힘과
        모멘트를 joint 토크로 바꿉니다. 모터가 그 반대 토크를 냅니다.
      </p>
      <LessonData
        title="펜이 턱에 가하는 힘과 자세를 바꿔 가며 유지 토크 비교하기"
        description="막대는 J1의 유지 토크입니다. J2의 토크는 표에서 함께 읽습니다."
        chart="bars"
        labels={rows.map((r) => r.label)}
        columns={[
          { label: "실험", digits: 0 },
          { label: "J1 토크", unit: "N·m", digits: 2 },
          { label: "J2 토크", unit: "N·m", digits: 2 },
          { label: "J2 각도", unit: "°", digits: 0 },
          { label: "x 방향 힘", unit: "N" },
          { label: "y 방향 힘", unit: "N" },
          { label: "모멘트", unit: "N·m" },
        ]}
        rows={rows.map((r, i) => [i + 1, r.tau1, r.tau2, r.b, r.fx, r.fy, r.m])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
