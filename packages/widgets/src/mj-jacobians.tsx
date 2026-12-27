"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import { useMjModel, type Sim } from "./mj-shared"
import { urdfXml } from "./mj-urdf-model"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Pair = readonly [number, number]
const trials = [
  { label: "J1만", u: 1, v: 0 },
  { label: "J2만", u: 0, v: 1 },
  { label: "반대로", u: 1, v: -1 },
]

// mj_jacBody gives world-aligned point and angular velocities. Its
// translational rows apply to the tip origin, not the world origin.
export function jacobianTrials(mj: MainModule, { model, data }: Sim) {
  const joint = (name: string) =>
    mj.mj_name2id(model, mj.mjtObj.mjOBJ_JOINT.value, name)
  const first = joint("J1")
  const second = joint("J2")
  const id = mj.mj_name2id(model, mj.mjtObj.mjOBJ_BODY.value, "tip")
  if (Math.min(first, second, id) < 0) throw new Error("Missing arm frame")

  mj.mj_resetData(model, data)
  data.qpos[model.jnt_qposadr[second]!] = Math.PI / 2
  mj.mj_forward(model, data)
  const x = data.xpos[3 * id]!
  const y = data.xpos[3 * id + 1]!
  const p = new mj.DoubleBuffer(3 * model.nv)
  const r = new mj.DoubleBuffer(3 * model.nv)
  try {
    mj.mj_jacBody(model, data, p, r, id)
    const linear: Float64Array = p.GetView()
    const angular: Float64Array = r.GetView()
    return trials.map(({ label, u, v }) => {
      const dot = (matrix: Float64Array, row: number) => {
        const offset = row * model.nv
        return (
          matrix[offset + model.jnt_dofadr[first]!]! * u +
          matrix[offset + model.jnt_dofadr[second]!]! * v
        )
      }
      const dx = dot(linear, 0)
      const dy = dot(linear, 1)
      const omega = dot(angular, 2)
      return {
        label,
        u,
        v,
        omega,
        tip: [x, y] as const,
        velocity: [dx, dy] as const,
        // v_s = p_dot - omega cross p, evaluated in the plane.
        spatial: [dx + omega * y, dy - omega * x] as const,
      }
    })
  } finally {
    r.delete()
    p.delete()
  }
}

const base: Pair = [58, 176]
const plot = (x: number, y: number): Pair => [
  base[0] + 120 * x,
  base[1] - 120 * y,
]
const describe = ([x, y]: Pair) => `(${formatValue(x)}, ${formatValue(y)}) m/s`

function Arrow({
  from,
  value,
  color,
}: {
  from: Pair
  value: Pair
  color: string
}) {
  const [dx, dy] = value
  if (Math.hypot(dx, dy) < 1e-10)
    return (
      <circle
        {...svgCircle(from, 11)}
        fill="none"
        stroke={color}
        strokeWidth="3"
      />
    )
  const end: Pair = [from[0] + 48 * dx, from[1] - 48 * dy]
  const angle = (Math.atan2(-dy, dx) * 180) / Math.PI
  return (
    <g>
      <line {...svgLine(from, end)} stroke={color} strokeWidth="3.5" />
      <path
        d="M0 0l-11 -5v10z"
        fill={color}
        transform={`translate(${svgNum(end[0])} ${svgNum(end[1])}) rotate(${svgNum(angle)})`}
      />
    </g>
  )
}

export function MjJacobians({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, urdfXml)
  const rows = useMemo(() => (sim ? jacobianTrials(mj, sim) : []), [mj, sim])
  const [step, setStep] = useState(0)
  const row = rows[step]
  if (!row) return null
  const tip = plot(...row.tip)
  const elbow = plot(1, 0)
  const speed = `끝점 속도 ${describe(row.velocity)}`
  const spatial = `공간 트위스트의 선속도 성분 ${describe(row.spatial)}`
  return (
    <>
      <div className="mj-row">
        {rows.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={step === i}
            onClick={() => setStep(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <p>
        J1과 J2의 각속도는 각각 {row.u} rad/s와 {row.v} rad/s입니다. 팔의 자세는
        고정하고 이 순간의 속도를 비교합니다.
      </p>
      <svg
        className="mj-plot"
        viewBox="0 0 300 248"
        role="img"
        aria-label={`${speed}. ${spatial}.`}
        fill="var(--study-ink)"
        fontSize="14"
      >
        <path
          d="M58 20V232 M24 176H280 M58 80H254 M178 80V176"
          fill="none"
          stroke="var(--study-grid)"
        />
        <text x="54" y="15">
          y
        </text>
        <text x="285" y="180">
          x
        </text>
        <text x="14" y="181">
          원점
        </text>
        <text x="169" y="201">
          J2
        </text>
        <text x="191" y="84">
          tip
        </text>
        <polyline
          points={svgPoints([base, elbow, tip])}
          fill="none"
          stroke="var(--study-blue)"
          strokeWidth="6"
        />
        <circle {...svgCircle(base, 6)} fill="var(--study-blue)" />
        <circle {...svgCircle(elbow, 6)} fill="var(--study-blue)" />
        <circle {...svgCircle(tip, 6)} fill="var(--study-orange)" />
        <Arrow from={tip} value={row.velocity} color="var(--study-orange)" />
        <Arrow from={base} value={row.spatial} color="var(--study-violet)" />
        <path
          d="M218 215v5h48v-5"
          fill="none"
          stroke="var(--study-ink)"
          strokeWidth="2"
        />
        <text x="242" y="240" textAnchor="middle">
          1 m/s
        </text>
      </svg>
      <div className="mj-readout" role="status">
        <div>주황색 · {speed}</div>
        <div>보라색 · {spatial}</div>
        <div>끝 링크의 각속도 {formatValue(row.omega)} rad/s</div>
      </div>
      <p>
        보라색은 끝 링크를 월드 좌표계 원점까지 연장했을 때 그 점의 속도입니다.
        고리는 속도가 0이라는 뜻입니다.
      </p>
      <LessonData
        title="각속도 조합에 따른 두 속도의 차이"
        description="막대는 끝점 속도와 공간 트위스트의 선속도 성분을 뺀 벡터의 길이입니다."
        labels={rows.map((r) => r.label)}
        chart="bars"
        columns={[
          { label: "실험", digits: 0 },
          ...["차이", "끝점 x 속도", "끝점 y 속도", "공간 vx", "공간 vy"].map(
            (label) => ({ label, unit: "m/s" })
          ),
          { label: "끝 링크 각속도", unit: "rad/s" },
        ]}
        rows={rows.map((r, i) => [
          i + 1,
          Math.hypot(
            r.velocity[0] - r.spatial[0],
            r.velocity[1] - r.spatial[1]
          ),
          ...r.velocity,
          ...r.spatial,
          r.omega,
        ])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}

export default MjJacobians
