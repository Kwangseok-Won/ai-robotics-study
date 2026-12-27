"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import { useMjModel, type Sim } from "./mj-shared"
import { urdfXml } from "./mj-urdf-model"
import { formatValue } from "./sample-data"
import { svgLine, svgNum, svgPoints } from "./svg-number"

const angles = [0, 30, 45, 90, 135, 180]
type Pair = readonly [number, number]

export function manipulabilitySweep(mj: MainModule, { model, data }: Sim) {
  const joint = (name: string) =>
    mj.mj_name2id(model, mj.mjtObj.mjOBJ_JOINT.value, name)
  const j1 = joint("J1")
  const j2 = joint("J2")
  const tip = mj.mj_name2id(model, mj.mjtObj.mjOBJ_BODY.value, "tip")
  if (Math.min(j1, j2, tip) < 0) throw new Error("Missing URDF arm frame")
  mj.mj_resetData(model, data)
  const linear = new mj.DoubleBuffer(3 * model.nv)
  const angular = new mj.DoubleBuffer(3 * model.nv)
  try {
    return angles.map((angle) => {
      data.qpos[model.jnt_qposadr[j2]!] = (angle * Math.PI) / 180
      mj.mj_forward(model, data)
      mj.mj_jacBody(model, data, linear, angular, tip)
      const jac: Float64Array = linear.GetView()
      const column = (jointId: number): Pair => {
        const i = model.jnt_dofadr[jointId]!
        return [jac[i]!, jac[model.nv + i]!]
      }
      const a = column(j1)
      const b = column(j2)
      const det = Math.abs(a[0] * b[1] - a[1] * b[0])
      // Round away sine(pi) noise. Column 2 always has length 0.8 in this arm.
      const area = det < 1e-12 ? 0 : det
      return { angle, a, b, area, rank: area === 0 ? 1 : 2 }
    })
  } finally {
    angular.delete()
    linear.delete()
  }
}

const origin: Pair = [184, 196]
const plot = ([x, y]: Pair): Pair => [origin[0] + 66 * x, origin[1] - 66 * y]
const vector = ([x, y]: Pair) => `(${formatValue(x)}, ${formatValue(y)}) m/s`

function Arrow({
  column,
  color,
  width,
}: {
  column: Pair
  color: string
  width: number
}) {
  const end = plot(column)
  const angle = (Math.atan2(-column[1], column[0]) * 180) / Math.PI
  return (
    <g>
      <line {...svgLine(origin, end)} stroke={color} strokeWidth={width} />
      <path
        d="M0 0l-9 -5v10z"
        fill={color}
        transform={`translate(${svgNum(end[0])} ${svgNum(end[1])}) rotate(${svgNum(angle)})`}
      />
    </g>
  )
}

export default function MjManipulability({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, urdfXml)
  const rows = useMemo(
    () => (sim ? manipulabilitySweep(mj, sim) : []),
    [mj, sim]
  )
  const [step, setStep] = useState(angles.indexOf(90))
  const row = rows[step]
  if (!row) return null
  const { a, b, area, rank } = row
  const sum = plot([a[0] + b[0], a[1] + b[1]])
  const status = `평행사변형 넓이 ${formatValue(area, 4)} m²/s² · 랭크 ${rank}`
  return (
    <>
      <div className="mj-row" role="group" aria-label="J2 각도">
        {angles.map((angle, i) => (
          <button
            type="button"
            key={angle}
            aria-pressed={step === i}
            onClick={() => setStep(i)}
          >
            {angle}°
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 264 266"
        role="img"
        aria-label={`끝점 속도를 나타내는 두 열벡터. J2 각도 ${row.angle}°. ${status}`}
        fill="var(--study-ink)"
        fontSize="14"
      >
        <path
          d="M52 32V250 M118 32V250 M28 64H238 M28 130H238"
          fill="none"
          stroke="var(--study-grid)"
        />
        <path
          d="M184 16V258 M22 196H238"
          fill="none"
          stroke="var(--study-muted)"
        />
        <text x="192" y="22">
          y 속도
        </text>
        <text x="208" y="215">
          x 속도
        </text>
        <text x="194" y="135">
          1
        </text>
        <text x="194" y="69">
          2
        </text>
        <text x="109" y="215">
          −1
        </text>
        <text x="16" y="22">
          단위 m/s
        </text>
        <polygon
          points={svgPoints([origin, plot(a), sum, plot(b)])}
          fill="var(--study-cyan)"
          fillOpacity="0.22"
          stroke="var(--study-cyan)"
          strokeDasharray="4 3"
          strokeWidth="2"
        />
        <Arrow column={a} color="var(--study-blue)" width={6} />
        <Arrow column={b} color="var(--study-orange)" width={3} />
        <circle cx="184" cy="196" r="4" fill="var(--study-ink)" />
      </svg>
      <div className="mj-readout" role="status">
        <div>{status}</div>
        <div>파란색 · J1만 돌릴 때 {vector(a)}</div>
        <div>주황색 · J2만 돌릴 때 {vector(b)}</div>
      </div>
      <p>
        J1의 각도는 0°입니다. 각 화살표는 해당 joint만 1 rad/s로 돌릴 때의 끝점
        속도입니다. 두 화살표가 나란하면 반대 방향을 가리켜도 넓이는 0입니다.
      </p>
      <LessonData
        title="J2 각도에 따른 속도 평행사변형의 넓이"
        description="각 자세에서 MuJoCo가 구한 끝점 자코비안의 x행과 y행을 사용합니다."
        columns={[
          { label: "J2 각도", unit: "°", digits: 0 },
          { label: "넓이", unit: "m²/s²", digits: 4 },
          { label: "랭크", digits: 0 },
          ...["J1 x", "J1 y", "J2 x", "J2 y"].map((label) => ({
            label,
            unit: "m/s",
            digits: 4,
          })),
        ]}
        rows={rows.map((r) => [r.angle, r.area, r.rank, ...r.a, ...r.b])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
