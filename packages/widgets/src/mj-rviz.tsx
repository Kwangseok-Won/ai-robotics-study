"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { scanAngles } from "@workspace/kinematics/rviz-gazebo"
import { LessonData } from "./lesson-data"
import { wallScan, xml } from "./mj-rviz-model"
import { useMjModel } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const columns = [
  { label: "방향", unit: "°", digits: 0 },
  ...["MuJoCo 거리", "계산한 거리", "월드 x", "월드 y", "월드 z"].map(
    (label) => ({ label, unit: "m", digits: 4 })
  ),
]
const top = ([x, y]: readonly [number, number, number]) =>
  [40 + 64 * x, 154 - 64 * (y - 1)] as const

export default function Laser({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, xml)
  const [baseX, setBaseX] = useState(1)
  const [step, setStep] = useState(scanAngles.indexOf(0))
  const scan = useMemo(() => sim && wallScan(mj, sim, baseX), [mj, sim, baseX])
  if (!scan) return null
  const { origin, readings, rows } = scan
  const { expected, range, hit } = readings[step]!
  const distance = formatValue(range, 4)
  return (
    <>
      <svg
        className="mj-plot"
        viewBox="0 0 350 316"
        role="img"
        aria-label={`위에서 본 다섯 광선. 센서 x 좌표는 ${formatValue(origin[0], 2)} m이고 ${expected.angleDeg}° 방향에서 벽까지 거리는 ${distance} m입니다.`}
      >
        <rect
          x="40"
          y="26"
          width="256"
          height="256"
          fill="var(--study-panel)"
        />
        <g fill={ink} fontSize="14" textAnchor="middle">
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <path
                d={`M${40 + i * 64} 26v256 M40 ${26 + i * 64}h256`}
                stroke="var(--study-grid)"
              />
              <text x={40 + i * 64} y="303">
                {i}
              </text>
              <text x="23" y={31 + i * 64}>
                {3 - i}
              </text>
            </g>
          ))}
          <text x="26" y="14">
            y (m)
          </text>
          <text x="326" y="303">
            x (m)
          </text>
          <text x="279" y="16">
            벽 x = 4 m
          </text>
        </g>
        <rect x="296" y="22" width="6.4" height="264" fill={ink} />
        <g transform={`translate(${svgNum(40 + 64 * baseX)} 154)`}>
          <rect
            x="-19.2"
            y="-14.4"
            width="38.4"
            height="28.8"
            rx="3"
            fill={ink}
          />
          <path
            d="M-5 0h10 M0 -5v10"
            stroke="var(--study-bg)"
            strokeWidth="2"
          />
        </g>
        {readings.map((ray, i) => (
          <g key={i} stroke={i === step ? blue : "var(--study-line)"}>
            <line
              {...svgLine(top(origin), top(ray.hit))}
              strokeWidth={i === step ? 3 : 1.5}
            />
            <circle {...svgCircle(top(ray.hit), 3)} fill="var(--study-bg)" />
          </g>
        ))}
        <circle
          {...svgCircle(top(origin), 5)}
          fill="var(--study-orange)"
          stroke={ink}
        />
        <circle
          {...svgCircle(top(hit), 5)}
          fill={blue}
          stroke="var(--study-bg)"
        />
        <circle
          {...svgCircle(top(expected.world), 8)}
          fill="none"
          stroke={orange}
          strokeWidth="2"
        />
      </svg>
      <div className="mj-sliders">
        <label>
          로봇 중심 x <b>{formatValue(baseX, 2)} m</b>
          <input
            type="range"
            aria-label="로봇 중심 x"
            aria-valuetext={baseX + " m"}
            min={0.5}
            max={3}
            step={0.05}
            value={baseX}
            onChange={(event) => setBaseX(event.currentTarget.valueAsNumber)}
          />
        </label>
      </div>
      <div className="mj-row" role="group" aria-label="광선 방향">
        {scanAngles.map((angle, i) => (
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
      <div className="mj-readout" aria-live="polite">
        <div>
          센서 x = {formatValue(origin[0], 2)} m · 방향 {expected.angleDeg}°
        </div>
        <div style={{ color: blue }}>● MuJoCo 거리 {distance} m</div>
        <div style={{ color: orange }}>
          ○ 계산한 거리 {formatValue(expected.range, 4)} m
        </div>
        <div>MuJoCo 교점의 월드 좌표 (x, y, z)</div>
        <div>({hit.map((v) => formatValue(v, 4)).join(", ")}) m</div>
      </div>
      <LessonData
        title="어느 방향에서 벽까지의 거리가 가장 짧을까요?"
        description="로봇의 위치를 고정하고 다섯 방향으로 측정합니다. 표에서 방향을 고르면 위 그림에 해당 광선이 파란색으로 표시됩니다."
        chart="points"
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
        highlight="min"
      />
    </>
  )
}
