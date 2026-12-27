"use client"

import { useState } from "react"
import type { Vec2 } from "@workspace/kinematics/camera"
import {
  manipulability,
  manipulabilitySweep,
  tipVelocity,
  unitRates,
} from "@workspace/kinematics/manipulability"
import { LessonData } from "./lesson-data"
import styles from "./mujoco-experiment.module.css"
import { svgCircle, svgLine, svgPoints } from "./svg-number"
import { formatValue } from "./sample-data"

const presets = [-90, 0, 1, 10, 45, 90, 135, 180]
const columns = [
  { label: "θ₂", unit: "°", digits: 0 },
  { label: "det J", digits: 4 },
  { label: "|det J|", digits: 4 },
  { label: "σ_max", digits: 4 },
  { label: "σ_min", digits: 4 },
]
const pair = ([x, y]: Vec2) => `(${formatValue(x)}, ${formatValue(y)})`
const armPoint = ([x, y]: Vec2): Vec2 => [28 + x * 96, 148 - y * 96]
const origin: Vec2 = [110, 110]
const inputPoint = ([u, v]: Vec2): Vec2 => [110 + 80 * u, 110 - 80 * v]
const outputPoint = ([x, y]: Vec2): Vec2 => [110 + 40 * x, 110 - 40 * y]
// At this scale the chords deviate from the projected circle by <0.013 px.
// Mapping points directly also works for a degenerate ellipse at rank one.
const unitCircle = Array.from({ length: 180 }, (_, i) => unitRates(2 * i))

function Axes({ x, y }: { x: string; y: string }) {
  return (
    <g stroke="var(--study-border)" fill="var(--study-ink)" fontSize="19">
      <path d="M 16 110 H 204 M 110 16 V 204" />
      <text x="216" y="99" textAnchor="end" stroke="none">
        {x}
      </text>
      <text x="122" y="21" stroke="none">
        {y}
      </text>
    </g>
  )
}

export function ManipulabilityLab() {
  const [theta, setTheta] = useState(90)
  const [phi, setPhi] = useState(0)
  const { elbow, tip, jacobian, determinant, major, minor } =
    manipulability(theta)
  const rates = unitRates(phi)
  const velocity = tipVelocity(jacobian, rates)
  const projection = (q: Vec2) => outputPoint(tipVelocity(jacobian, q))
  const singular = minor === 0
  const condition = singular ? "∞" : formatValue(major / minor, 2)
  return (
    <section
      className={`${styles.root} not-prose`}
      aria-label="평면 2R 팔의 속도 타원"
    >
      <strong>팔을 펴면 어느 방향으로 움직일 수 있을까요?</strong>
      <label>
        joint 2 각도 θ₂ <b>{theta}°</b>
        <input
          type="range"
          aria-label="joint 2 각도 θ₂"
          min="-180"
          max="180"
          step="1"
          value={theta}
          aria-valuetext={theta + "°"}
          onChange={(event) => setTheta(event.currentTarget.valueAsNumber)}
        />
      </label>
      <div className="mj-row presets">
        {presets.map((degree) => (
          <button
            type="button"
            key={degree}
            aria-pressed={theta === degree}
            onClick={() => setTheta(degree)}
          >
            {degree}°
          </button>
        ))}
      </div>
      <div className="panels">
        <div className="panel">
          <b>팔 자세 · θ₁ = 30°</b>
          <svg
            viewBox="0 0 220 202"
            role="img"
            aria-label={`joint 2의 각도가 ${theta}°일 때 End-effector 위치는 ${pair(tip)} m입니다.`}
          >
            <path
              d="M 12 148 H 206 M 28 10 V 184"
              stroke="var(--study-border)"
            />
            <g fill="var(--study-ink)" fontSize="18">
              <text x="200" y="169">
                x
              </text>
              <text x="10" y="25">
                y
              </text>
            </g>
            <circle
              {...svgCircle(armPoint(elbow), 96 * 0.8)}
              fill="none"
              stroke="var(--study-line)"
              strokeDasharray="4 4"
            />
            <line
              {...svgLine(armPoint([0, 0]), armPoint(elbow))}
              stroke="var(--study-ink)"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <line
              {...svgLine(armPoint(elbow), armPoint(tip))}
              stroke="var(--study-cyan)"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <circle
              {...svgCircle(armPoint([0, 0]), 8)}
              fill="var(--study-bg)"
              stroke="var(--study-ink)"
              strokeWidth="4"
            />
            <circle
              {...svgCircle(armPoint(elbow), 6)}
              fill="var(--study-bg)"
              stroke="var(--study-ink)"
              strokeWidth="4"
            />
            <circle
              {...svgCircle(armPoint(tip), 8)}
              fill="var(--study-orange)"
              stroke="var(--study-bg)"
              strokeWidth="2"
            />
          </svg>
          End-effector (m)
          <b>{pair(tip)}</b>
        </div>
        <dl className="panel">
          <div>
            <dt>행렬식 det J</dt>
            <dd>{formatValue(determinant, 4)}</dd>
          </div>
          <div>
            <dt>넓이 배율 |det J|</dt>
            <dd>{formatValue(Math.abs(determinant), 4)}</dd>
          </div>
          <div>
            <dt>긴 반축 / 짧은 반축</dt>
            <dd>
              {formatValue(major)} / {formatValue(minor)}
            </dd>
          </div>
          <div>
            <dt>조건수</dt>
            <dd>{condition}</dd>
          </div>
        </dl>
      </div>
      <div aria-live="polite">
        {singular
          ? "특이점입니다. 지금은 팔과 수직인 방향의 속도만 낼 수 있습니다."
          : Math.abs(theta) === 90
            ? "속도 타원의 넓이가 최대입니다. 135°와 비교해 보세요."
            : "두 반축의 길이가 가까울수록 타원이 원에 가깝습니다. 조건수는 두 길이의 비입니다."}
      </div>
      <label>
        joint 속도 평면에서의 방향 φ <b>{phi}°</b>
        <input
          type="range"
          aria-label="joint 속도 방향 φ"
          min="0"
          max="360"
          step="1"
          value={phi}
          aria-valuetext={phi + "°"}
          onChange={(event) => setPhi(event.currentTarget.valueAsNumber)}
        />
      </label>
      <div className="mj-row">
        <button
          type="button"
          aria-pressed={phi % 360 === 0}
          onClick={() => setPhi(0)}
        >
          joint 1만 회전
        </button>
        <button
          type="button"
          aria-pressed={phi === 90}
          onClick={() => setPhi(90)}
        >
          joint 2만 회전
        </button>
      </div>
      <div className="panels">
        <div className="panel">
          <b>입력 · rad/s</b>
          <svg
            viewBox="0 0 220 220"
            role="img"
            aria-label={`단위원 위의 두 joint 속도 ${pair(rates)} rad/s`}
          >
            <Axes x="q̇₁" y="q̇₂" />
            <circle
              {...svgCircle(origin, 80)}
              stroke="var(--study-blue)"
              strokeWidth="3"
              fill="var(--study-blue)"
              fillOpacity="0.1"
            />
            <line
              {...svgLine(origin, inputPoint(rates))}
              stroke="var(--study-blue)"
              strokeWidth="4"
            />
            <circle
              {...svgCircle(inputPoint(rates), 8)}
              fill="var(--study-blue)"
              stroke="var(--study-bg)"
              strokeWidth="2"
            />
          </svg>
          <b>{pair(rates)}</b>
        </div>
        <div className="panel">
          <b>출력 · m/s</b>
          <svg
            viewBox="0 0 220 220"
            role="img"
            aria-label={`속도 ${singular ? "선분" : "타원"} 위의 End-effector 속도 ${pair(velocity)} m/s`}
          >
            <Axes x="vₓ" y="vᵧ" />
            {[40, 80].map((r) => (
              <circle
                key={r}
                {...svgCircle(origin, r)}
                stroke="var(--study-line)"
                strokeDasharray="4 4"
                fill="none"
              />
            ))}
            <polygon
              points={svgPoints(unitCircle.map(projection))}
              fill="var(--study-cyan)"
              fillOpacity="0.15"
              stroke="var(--study-cyan)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <line
              {...svgLine(origin, outputPoint(velocity))}
              stroke="var(--study-orange)"
              strokeWidth="4"
            />
            <circle
              {...svgCircle(outputPoint(velocity), 8)}
              fill="var(--study-orange)"
              stroke="var(--study-bg)"
              strokeWidth="2"
            />
          </svg>
          <b>{pair(velocity)}</b>
        </div>
      </div>
      <div>
        φ를 움직여 파란 점이 원을 한 바퀴 돌게 해 보세요. 주황색 점은 같은
        입력으로 얻은 End-effector 속도입니다. 출력의 두 점선은 안쪽부터 속력이
        1, 2 m/s인 원입니다.
      </div>
      <LessonData
        title="팔을 반대쪽으로 굽혀도 타원의 넓이가 같을까요?"
        description="θ₂를 1°씩 바꿨습니다. 그래프는 행렬식의 부호까지 보여 줍니다. 전체 표의 σ_max와 σ_min은 두 반축의 길이입니다."
        columns={columns}
        rows={manipulabilitySweep}
        step={theta + 180}
        onSeek={(index) => setTheta(index - 180)}
      />
      <style jsx>{`
        section {
          word-break: keep-all;
        }
        label {
          display: block;
        }
        input[type="range"] {
          height: 44px;
        }
        .presets {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(3.25rem, 1fr));
        }
        .presets button {
          padding-inline: 0.25rem;
        }
        .panels {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.5rem;
        }
        .panel {
          background: var(--study-bg);
          border-radius: 0.8rem;
          padding: 0.55rem 0.25rem;
          text-align: center;
          font-size: 0.88rem;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .panel b {
          color: var(--study-blue);
        }
        dl {
          gap: 0.5rem;
          margin: 0;
        }
        dt {
          font-weight: 400;
        }
        dd {
          margin: 0;
          font-weight: 700;
          color: var(--study-blue);
        }
        svg {
          display: block;
          width: 100%;
          height: auto;
          max-width: 15rem;
          margin: auto;
        }
      `}</style>
    </section>
  )
}
