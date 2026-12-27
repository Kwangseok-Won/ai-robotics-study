"use client"

import type { MainModule } from "@mujoco/mujoco"
import type { Vec2 } from "@workspace/kinematics"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import { occupancySweep, velocitySweep, velocityXml } from "./mj-math-model"
import { scannerXml } from "./mj-sensors-model"
import { useMjModel } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgLine, svgNum, svgPoints } from "./svg-number"

const ink = "var(--study-ink)"
const blue = "var(--study-blue)"
const rust = "var(--study-orange)"
const velocityColumns = [
  { label: "joint 2", unit: "°", digits: 0 },
  { label: "det J", digits: 4 },
  { label: "0.8 sin θ₂", digits: 4 },
  ...["1열 x", "1열 y", "2열 x", "2열 y"].map((label) => ({
    label,
    unit: "m/s",
    digits: 4,
  })),
]
const origin: Vec2 = [216, 227]
const plot = ([x, y]: Vec2): Vec2 => [origin[0] + 75 * x, origin[1] - 75 * y]
const vector = ([x, y]: Vec2) => `(${formatValue(x, 4)}, ${formatValue(y, 4)})`

// Neither basis velocity vanishes: the link lengths are unequal.
function Arrow({ tip, color }: { tip: Vec2; color: string }) {
  const [x, y] = tip
  const angle = (Math.atan2(y - origin[1], x - origin[0]) * 180) / Math.PI
  return (
    <g>
      <line {...svgLine(origin, tip)} stroke={color} strokeWidth="3" />
      <path
        d="M0 0 L-10 -5 V5 Z"
        fill={color}
        transform={`translate(${svgNum(x)} ${svgNum(y)}) rotate(${svgNum(angle)})`}
      />
    </g>
  )
}

function BasisVelocities({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, velocityXml)
  const [angle, setAngle] = useState(90)
  const sweep = useMemo(() => sim && velocitySweep(mj, sim), [mj, sim])
  if (!sweep) return null
  const step = angle + 180
  const { a, b, det, expected } = sweep.readings[step]!
  const sum = plot([a[0] + b[0], a[1] + b[1]])
  return (
    <>
      <strong>joint를 하나씩 돌려 두 열을 구합니다.</strong>
      <div>
        joint 1을 30°에 둡니다. 각 joint에 차례로 1 rad/s를 주고 같은 자세에서
        End-effector의 속도를 잽니다.
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 340 312"
        role="img"
        aria-label={`월드 좌표계에서 잰 두 속도 ${vector(a)}, ${vector(b)} m/s. 평행사변형의 넓이는 ${formatValue(Math.abs(det), 4)}입니다.`}
      >
        <g stroke="var(--study-grid)">
          {[-2, -1, 1].map((x) => (
            <line key={x} {...svgLine(plot([x, -0.9]), plot([x, 2.6]))} />
          ))}
          {[1, 2].map((y) => (
            <line key={y} {...svgLine(plot([-2.5, y]), plot([1.45, y]))} />
          ))}
        </g>
        <path d="M25 227 H327 M216 20 V294" stroke="var(--study-line)" />
        <g fill={ink} fontSize="14">
          <text x="16" y="22">
            속도 (m/s)
          </text>
          <text x="224" y="20">
            y
          </text>
          <text x="322" y="218">
            x
          </text>
          {[-2, -1, 0, 1].map((x) => (
            <text key={x} x={plot([x, 0])[0]} y="307" textAnchor="middle">
              {x}
            </text>
          ))}
          {[0, 1, 2].map((y) => (
            <text key={y} x="10" y={plot([0, y])[1] + 5} textAnchor="middle">
              {y}
            </text>
          ))}
        </g>
        <polygon
          points={svgPoints([origin, plot(a), sum, plot(b)])}
          fill="var(--study-green-soft)"
          fillOpacity=".5"
        />
        <polyline
          points={svgPoints([plot(a), sum, plot(b)])}
          fill="none"
          stroke="var(--study-green)"
          strokeDasharray="5 4"
          strokeWidth="2"
        />
        <Arrow tip={plot(a)} color={blue} />
        <Arrow tip={plot(b)} color={rust} />
        <circle cx={origin[0]} cy={origin[1]} r="4" fill={ink} />
      </svg>
      <div className="mj-readout" aria-live="polite">
        <div style={{ color: blue }}>1열 · {vector(a)} m/s</div>
        <div style={{ color: rust }}>2열 · {vector(b)} m/s</div>
        <div>
          MuJoCo 측정값으로 구한 det J = <strong>{formatValue(det, 4)}</strong>
        </div>
        <div>공식 0.8 sin θ₂ = {formatValue(expected, 4)}</div>
        {angle % 180 === 0
          ? "두 화살표가 한 직선 위에 놓여 넓이가 0입니다."
          : `평행사변형의 넓이는 ${formatValue(Math.abs(det), 4)}입니다. 1열에서 2열로 짧게 돌면 ${det > 0 ? "반시계" : "시계"} 방향입니다.`}
      </div>
      <div className="mj-row">
        {[-90, 0, 90, 180].map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={angle === value}
            onClick={() => setAngle(value)}
          >
            {value}°
          </button>
        ))}
      </div>
      <div className="mj-sliders">
        <label>
          joint 2 각도 <b>{angle}°</b>
          <input
            type="range"
            min={-180}
            max={180}
            step={1}
            value={angle}
            aria-label="joint 2 각도"
            aria-valuetext={angle + "°"}
            onChange={(e) => setAngle(e.currentTarget.valueAsNumber)}
          />
        </label>
      </div>
      <LessonData
        title="두 열이 나란해지는 각도를 찾을 수 있나요?"
        description="그래프가 가로축에 닿는 각도를 고르세요. 전체 표에서 두 열의 x와 y 성분을 확인할 수 있습니다."
        columns={velocityColumns}
        rows={sweep.rows}
        step={step}
        onSeek={(i) => setAngle(i - 180)}
      />
    </>
  )
}

const occupancyColumns = [
  { label: "관측", unit: "회", digits: 0 },
  { label: "점유 확률", digits: 6 },
  { label: "로그 오즈", digits: 6 },
]

function Occupancy({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, scannerXml)
  const [box, setBox] = useState(true)
  const [count, setCount] = useState(1)
  const sweep = useMemo(
    () => sim && occupancySweep(mj, sim, box),
    [mj, sim, box]
  )
  if (!sweep) return null
  const { distance, near, rows } = sweep
  const probability = rows[count]![1]!
  const logOdds = rows[count]![2]!
  const hitX = svgNum(26 + distance * 96)
  return (
    <>
      <strong>거리 센서로 한 칸이 비었는지 살펴봅니다.</strong>
      <svg
        className="mj-plot"
        viewBox="0 0 340 200"
        role="img"
        aria-label={`광선이 ${near ? "상자" : "벽"}에 닿습니다. 거리 ${distance.toFixed(1)} m. ${count}회 관측했을 때 점유 확률은 ${probability.toFixed(6)}입니다.`}
      >
        <path d="M314 31 V107" stroke={ink} strokeWidth="6" />
        <rect
          x="170"
          y="22"
          width="48"
          height="96"
          fill={box ? "var(--study-orange-soft)" : "var(--study-panel)"}
          stroke={box ? rust : ink}
          strokeWidth="2"
          strokeDasharray={box ? undefined : "4 4"}
        />
        <line x1="26" x2={hitX} y1="70" y2="70" stroke={blue} strokeWidth="3" />
        <circle cx="26" cy="70" r="8" fill={ink} />
        <circle cx={hitX} cy="70" r="5" fill={blue} />
        <g fill={ink} fontSize="14" textAnchor="middle">
          <text x="28" y="50">
            센서
          </text>
          <text x="194" y="49">
            {box ? "상자" : "빈칸"}
          </text>
          <text x="314" y="22">
            벽
          </text>
          <text x="98" y="94" fill={blue}>
            {distance.toFixed(1)} m
          </text>
          <text x="194" y="136">
            1.5 m부터 2 m까지
          </text>
        </g>
        <rect
          x="20"
          y="153"
          width="300"
          height="15"
          rx="3"
          fill="var(--study-grid)"
        />
        <rect
          x="20"
          y="153"
          width={svgNum(300 * probability)}
          height="15"
          fill={blue}
        />
        <path d="M170 149 V172" stroke={ink} strokeWidth="1.5" />
        <g fill={ink} fontSize="14">
          <text x="20" y="190">
            0
          </text>
          <text x="170" y="190" textAnchor="middle">
            점유 확률 {(100 * probability).toFixed(2)}%
          </text>
          <text x="320" y="190" textAnchor="end">
            1
          </text>
        </g>
      </svg>
      <div className="mj-row">
        {[true, false].map((value) => (
          <button
            type="button"
            key={String(value)}
            aria-pressed={value === box}
            onClick={() => setBox(value)}
          >
            {value ? "상자 있음" : "상자 없음"}
          </button>
        ))}
      </div>
      <div className="mj-sliders">
        <label>
          관측 횟수 <b>{count}회</b>
          <input
            type="range"
            aria-label="관측 횟수"
            aria-valuetext={count + "회"}
            min="0"
            max={rows.length - 1}
            step="1"
            value={count}
            onChange={(e) => setCount(e.currentTarget.valueAsNumber)}
          />
        </label>
      </div>
      <div className="mj-readout" aria-live="polite">
        <div>
          MuJoCo 측정 거리 {distance.toFixed(1)} m ·{" "}
          {near ? "가까움" : "멀리 있음"}
        </div>
        <div>한 번의 관측에 적용할 우도비 {near ? "7/3" : "3/7"}</div>
        <div>
          로그 오즈 {formatValue(logOdds, 6)} · 점유 확률{" "}
          <strong>{probability.toFixed(6)}</strong>
        </div>
      </div>
      <div>
        MuJoCo의 거리 값은 한 번만 읽습니다. 같은 값을 복사해도 독립적인 관측이
        늘지 않습니다. 여기서는 칸의 상태가 주어졌을 때 오차가 서로 독립인
        센서가 매번 같은 판정을 내렸다고 가정합니다.
      </div>
      <LessonData
        title="같은 판정을 여러 번 받으면 점유 확률은 어떻게 달라질까요?"
        description="0회에서 사전 확률은 0.5입니다. 상자를 놓거나 치운 뒤 같은 횟수에서 두 확률을 비교하세요."
        columns={occupancyColumns}
        rows={rows}
        step={count}
        onSeek={setCount}
        chart="points"
        highlight={near ? "max" : "min"}
      />
    </>
  )
}

export default function MathExperiment({
  mj,
  lesson,
}: {
  mj: MainModule
  lesson: string
}) {
  return lesson === "determinant-gradient" ? (
    <BasisVelocities mj={mj} />
  ) : (
    <Occupancy mj={mj} />
  )
}
