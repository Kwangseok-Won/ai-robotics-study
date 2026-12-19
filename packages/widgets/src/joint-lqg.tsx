"use client"

import { useState } from "react"
import {
  jointEstimateControl,
  jointLqgWeights,
  jointSensorStds,
} from "@workspace/kinematics/lqr-mpc"
import { svgNum } from "./svg-number"

const x = (degrees: number) => svgNum(67 + 31 * degrees)

export function JointLqg() {
  const [reading, setReading] = useState(3)
  const [sigma, setSigma] = useState(0.5)
  const [weight, setWeight] = useState(2)
  const step = jointEstimateControl(reading, sigma, weight)
  const tracks = [
    ["예측", step.prior, "currentColor"],
    ["측정", reading, "var(--sensor)"],
    ["보정", step.mean, "var(--estimate)"],
    ["1초 뒤", step.next, "var(--motion)"],
  ] as const

  return (
    <figure aria-label="칼만 필터와 LQR로 joint 제어하기">
      <figcaption>센서가 읽은 각도에서 다음 명령까지</figcaption>
      <label>
        측정값 y <strong>{reading}°</strong>
        <input
          type="range"
          min={2}
          max={6}
          step={1}
          value={reading}
          aria-valuetext={`${reading}°`}
          onChange={(e) => setReading(Number(e.target.value))}
        />
      </label>
      <div className="options" role="group" aria-label="센서 오차 표준편차">
        <span>센서 표준편차 σ</span>
        {jointSensorStds.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={sigma === s}
            onClick={() => setSigma(s)}
          >
            {s}°
          </button>
        ))}
      </div>
      <div className="options" role="group" aria-label="입력 가중치">
        <span>입력 가중치 R</span>
        {jointLqgWeights.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={weight === r}
            onClick={() => setWeight(r)}
          >
            {r}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 322 176"
        role="img"
        aria-label={tracks
          .map(([label, value]) => `${label} ${value.toFixed(3)}°`)
          .join(", ")}
      >
        {[0, 1, 2, 3, 4, 5, 6].map((n) => (
          <g key={n}>
            <text x={x(n)} y="16" textAnchor="middle" fill="currentColor">
              {n}°
            </text>
            <line
              x1={x(n)}
              x2={x(n)}
              y1="24"
              y2="168"
              stroke="currentColor"
              opacity={n === 0 ? 0.55 : 0.15}
            />
          </g>
        ))}
        {tracks.map(([label, value, color], i) => (
          <g key={label} transform={`translate(0 ${40 + 38 * i})`}>
            <text x="1" y="5" fill="currentColor">
              {label}
            </text>
            <line
              x1={x(0)}
              x2={x(value)}
              y1="0"
              y2="0"
              stroke={color}
              strokeWidth="3"
            />
            <circle cx={x(value)} cy="0" r="5" fill={color} />
            <text x="320" y="5" textAnchor="end" fill={color}>
              {value.toFixed(3)}°
            </text>
          </g>
        ))}
        <path
          d={`M${x(step.mean)} 116 V154 H${x(step.next)}`}
          fill="none"
          stroke="var(--motion)"
          strokeDasharray="4 3"
          strokeWidth="2"
        />
      </svg>
      <div className="gains">
        <div>
          Kalman gain <b>L = {step.kalmanGain.toFixed(2)}</b>
        </div>
        <div>
          제어 이득 <b>K = {step.controlGain.toFixed(2)}</b>
        </div>
      </div>
      <div aria-live="polite" aria-atomic="true" className="commands">
        <div>
          보정 후 분산 <span>{step.variance.toFixed(2)} (°)²</span>
        </div>
        <div>
          측정값을 쓴 명령 <span>{step.rawInput.toFixed(3)}°</span>
        </div>
        <div>
          <strong>추정값을 쓴 명령</strong>{" "}
          <strong>{step.input.toFixed(3)}°</strong>
        </div>
        <div>
          측정값 사용 시 추가 기대 비용{" "}
          <span>{step.excessCost.toFixed(3)}</span>
        </div>
      </div>
      <p>
        점선은 명령에 따른 이동입니다. 그래프 마지막 줄의 각도는 1초 뒤 예상
        오차입니다.
      </p>
      <button
        type="button"
        onClick={() => {
          setReading(3)
          setSigma(0.5)
          setWeight(2)
        }}
      >
        기본값으로
      </button>
      <style jsx>{`
        figure {
          --sensor: #b04c14;
          --estimate: #2455aa;
          --motion: #08715f;
          --rule: color-mix(in srgb, currentColor 22%, transparent);
          margin: 1.25rem auto;
          max-width: 34rem;
          padding: 0.875rem;
          border: 1px solid var(--rule);
          border-radius: 1rem;
          font-size: 0.9375rem;
          font-variant-numeric: tabular-nums;
        }
        :global(.dark) figure,
        :global([data-theme="dark"]) figure {
          --sensor: #ffb684;
          --estimate: #99c1ff;
          --motion: #69e0c0;
        }
        figcaption {
          font-size: 1rem;
          font-weight: 700;
          margin-bottom: 0.75rem;
        }
        label,
        .options,
        .commands div {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          flex-wrap: wrap;
          margin: 0.35rem 0;
        }
        label strong {
          color: var(--sensor);
          min-width: 2ch;
        }
        input {
          flex: 1;
          min-width: 6rem;
          height: 2rem;
          accent-color: var(--sensor);
        }
        .options span {
          flex: 1 0 7rem;
        }
        button {
          color: inherit;
          font: inherit;
          padding: 0.35rem 0.55rem;
          min-width: 2.6rem;
          min-height: 2.6rem;
          border: 1px solid var(--rule);
          border-radius: 0.55rem;
          background: transparent;
          cursor: pointer;
        }
        button[aria-pressed="true"] {
          color: var(--estimate);
          border-color: currentColor;
          background: color-mix(in srgb, currentColor 9%, transparent);
          font-weight: bold;
        }
        svg {
          display: block;
          width: 100%;
          margin: 0.75rem 0;
          font-size: 14px;
        }
        .gains {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.5rem;
          text-align: center;
        }
        .gains div {
          color: var(--estimate);
          padding: 0.5rem;
          background: color-mix(in srgb, currentColor 8%, transparent);
          border-radius: 0.5rem;
        }
        .gains div:last-child,
        .commands strong {
          color: var(--motion);
        }
        .gains b {
          display: block;
          font-size: 1.125rem;
        }
        .commands {
          margin-top: 0.75rem;
        }
        .commands div {
          justify-content: space-between;
        }
        p {
          margin: 0.65rem 0;
          font-size: 0.875rem;
          line-height: 1.5;
        }
      `}</style>
    </figure>
  )
}
