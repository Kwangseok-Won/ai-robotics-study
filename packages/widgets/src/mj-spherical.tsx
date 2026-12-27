"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import type { Vec2, Vec3 } from "@workspace/kinematics"
import { LessonData } from "./lesson-data"
import { SlideRelease } from "./mj-slide-release"
import { useMjModel } from "./mj-shared"
import { polarSweep, xml, type Reading } from "./mj-spherical-model"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum } from "./svg-number"

const columns = [
  { label: "극각", unit: "°", digits: 0 },
  { label: "속력", unit: "m/s", digits: 4 },
  { label: "수평 반지름", unit: "m", digits: 4 },
  ...["x", "y", "z"].map((label) => ({ label, unit: "m", digits: 4 })),
  ...["x 속도", "y 속도", "z 속도"].map((label) => ({
    label,
    unit: "m/s",
    digits: 4,
  })),
]
const blue = "var(--study-blue)"
const green = "var(--study-green)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const coords = (v: Vec3) =>
  "(" + v.map((n) => formatValue(n, 4)).join(", ") + ")"

// The same scale in both projections lets the learner compare the two r segments.
const top: Vec2 = [95, 127]
const side: Vec2 = [232, 127]
const scale = 15
function Diagram({
  point,
  rho,
  onAxis,
}: {
  point: Reading
  rho: number
  onAxis: boolean
}) {
  const { tip, velocity, speed, radius } = point
  const [x, y, z] = tip
  const [vx, vy] = velocity
  const xy: Vec2 = [top[0] + scale * x, top[1] - scale * y]
  const rz: Vec2 = [side[0] + scale * radius, side[1] - scale * z]
  const foot: Vec2 = [rz[0], side[1]]
  const arrow: Vec2 = [xy[0] + scale * vx, xy[1] - scale * vy]
  const direction = (Math.atan2(-vy, vx) * 180) / Math.PI
  const arm = svgNum(scale * rho)

  return (
    <svg
      className="mj-plot"
      viewBox="0 0 340 252"
      role="img"
      aria-label={`위에서 본 모습과 팔을 지나는 세로 단면. End-effector 위치 ${coords(tip)} m, 속도 ${coords(velocity)} m/s.`}
    >
      <g fill={ink} fontSize="14" textAnchor="middle">
        <text x="95" y="18">
          위에서 본 모습
        </text>
        <text x="274" y="18">
          세로 단면
        </text>
        <text x="95" y="36">
          +y
        </text>
        <text x="195" y="132">
          +x
        </text>
        <text x="232" y="36">
          +z
        </text>
        <text x="324" y="132">
          r
        </text>
      </g>
      <g stroke="var(--study-grid)" fill="none">
        {[1, 2, 3, 4, 5].map((r) => (
          <circle key={r} {...svgCircle(top, scale * r)} />
        ))}
        <path
          d="M7 127 H183 M95 41 V213 M232 41 V213 M218 127 H317"
          stroke="var(--study-line)"
        />
        <path d="M209 8 V217" />
      </g>
      <g fill="none" strokeWidth="1.6" strokeDasharray="4 3">
        <circle {...svgCircle(top, radius * scale)} stroke={green} />
        {rho > 0 && (
          <path
            d={`M232 ${svgNum(127 - arm)} a${arm} ${arm} 0 0 1 0 ${svgNum(2 * arm)}`}
            stroke={ink}
          />
        )}
        <line {...svgLine(foot, rz)} stroke={orange} />
      </g>
      <g strokeWidth="5" strokeLinecap="round">
        <line {...svgLine(side, rz)} stroke={ink} />
        <line {...svgLine(side, foot)} stroke={blue} />
        <line {...svgLine(top, xy)} stroke={blue} />
      </g>
      <g fill={ink}>
        <circle {...svgCircle(top, 4)} />
        <circle {...svgCircle(side, 4)} />
      </g>
      <g fill={orange} stroke="var(--study-bg)" strokeWidth="1.5">
        <circle {...svgCircle(xy, 5)} />
        <circle {...svgCircle(rz, 5)} />
      </g>
      {!onAxis && (
        <g fill={green}>
          <line {...svgLine(xy, arrow)} stroke={green} strokeWidth="3" />
          <path
            d="M0 0 L-8 -4 V4 Z"
            transform={`translate(${svgNum(arrow[0])} ${svgNum(arrow[1])}) rotate(${svgNum(direction)}) scale(${svgNum(Math.min(1, (scale * speed) / 10))})`}
          />
        </g>
      )}
      <g fontSize="14">
        <text x="12" y="240" fill={blue}>
          수평 반지름 r
        </text>
        <text x="133" y="240" fill={orange}>
          End-effector
        </text>
        <text x="252" y="240" fill={green}>
          접선 속도
        </text>
      </g>
    </svg>
  )
}

export default function Spherical({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, xml)
  const [rho, setRho] = useState(4)
  const [theta, setTheta] = useState(60)
  const [phi, setPhi] = useState(30)
  const sweep = useMemo(
    () => sim && polarSweep(mj, sim, rho, theta),
    [mj, sim, rho, theta]
  )
  if (!sweep) return null
  const point = sweep.readings[phi]!
  const onAxis = rho === 0 || phi === 0 || phi === 180

  return (
    <>
      <strong>같은 팔 길이에서 팔 끝이 가장 빠른 자세를 찾아보세요.</strong>
      <div>
        방위각 θ를 바꾸는 첫 회전 joint만 초당 30°씩 돌립니다. 극각 φ와 원점
        거리 ρ를 고정한 순간의 속도를 잽니다.
      </div>
      <Diagram point={point} rho={rho} onAxis={onAxis} />
      <div className="mj-readout" aria-live="polite">
        <div>월드 좌표 {coords(point.tip)} m</div>
        <div>속도 {coords(point.velocity)} m/s</div>
        <div>수평 반지름 r = {formatValue(point.radius, 4)} m</div>
        <div>
          속력 <strong>{formatValue(point.speed, 4)} m/s</strong>
        </div>
        {onAxis
          ? "팔 끝이 회전축 위에 있습니다. 방위각을 바꿔도 팔 끝이 움직이지 않습니다."
          : "두 그림에서 파란 선의 길이는 같습니다. 왼쪽 초록색 화살표는 그 길이에 비례하는 접선 속도를 나타냅니다."}
      </div>
      <div className="mj-row">
        {[0, 30, 90, 150, 180].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={phi === value}
            onClick={() => setPhi(value)}
          >
            φ = {value}°
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setRho(4)
            setTheta(60)
            setPhi(30)
          }}
        >
          기본값
        </button>
      </div>
      <div className="mj-sliders">
        <label>
          원점 거리 ρ <b>{rho.toFixed(1)} m</b>
          <input
            type="range"
            min={0}
            max={5}
            step={0.1}
            value={rho}
            aria-label="원점 거리 ρ"
            aria-valuetext={rho + " m"}
            onChange={(e) => setRho(e.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          방위각 θ <b>{theta}°</b>
          <input
            type="range"
            min={-180}
            max={180}
            value={theta}
            aria-label="방위각 θ"
            aria-valuetext={theta + "°"}
            onChange={(e) => setTheta(e.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          극각 φ <b>{phi}°</b>
          <input
            type="range"
            min={0}
            max={180}
            value={phi}
            aria-label="극각 φ"
            aria-valuetext={phi + "°"}
            onChange={(e) => setPhi(e.currentTarget.valueAsNumber)}
          />
        </label>
      </div>
      <LessonData
        title="극각이 달라도 팔 끝의 속력이 같을 수 있을까요?"
        description="극각을 1°씩 바꾼 결과입니다. 30°와 150°에서 수평 반지름과 속력을 비교하고 전체 표에서 높이 z를 확인하세요."
        columns={columns}
        rows={sweep.rows}
        step={phi}
        onSeek={setPhi}
      />
      <SlideRelease mj={mj} rail="inclined" />
    </>
  )
}
