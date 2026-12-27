"use client"

import { useState } from "react"
import {
  jointGainStudy,
  maxGainUpdates,
  type GainStart,
} from "@workspace/kinematics/lqr-mpc"
import { svgNum, svgPoints } from "./svg-number"

const choices = [
  ["positive", "양의 해"],
  ["negative", "음의 해"],
  ["fast", "K₀ = 2"],
  ["slow", "K₀ = 0.25"],
] as const

// Keep both axes fixed even when the error grows.
const y = (angle: number) => svgNum(180 - 18 * angle)
const curve = (angles: number[]) =>
  svgPoints(
    angles.map((angle, i) => [34 + (260 * i) / (angles.length - 1), y(angle)])
  )
const fmt = (value: number) => (Number.isFinite(value) ? value.toFixed(6) : "∞")

export function JointGainLab() {
  const [start, setStart] = useState<GainStart>("positive")
  const [step, setStep] = useState(0)
  const trial = start === "fast" || start === "slow"
  const { gain, speed, angles, errorCost, inputCost, total } = jointGainStudy(
    start,
    step
  )
  const end = angles.at(-1)!
  const stable = Number.isFinite(total)
  const reference = jointGainStudy("positive")

  return (
    <section aria-label="joint 이득과 비용 비교">
      <strong>4°에서 출발하는 joint</strong>
      <div className="choices" role="group" aria-label="해 또는 시작 이득 선택">
        {choices.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={start === id}
            onClick={() => {
              setStart(id)
              setStep(0)
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="update">
        <button
          type="button"
          disabled={!trial || step === maxGainUpdates}
          onClick={() => setStep(step + 1)}
        >
          한 번 개선
        </button>
        <button type="button" disabled={step === 0} onClick={() => setStep(0)}>
          처음으로
        </button>
        <span>
          {trial
            ? `개선 ${step} / ${maxGainUpdates}`
            : "K₀를 고르면 개선할 수 있습니다."}
        </span>
      </div>
      <div className="readings" aria-live="polite" aria-atomic="true">
        <strong>이득 K = {fmt(gain)} /s</strong>
        <span>첫 속도 {fmt(speed)} °/s</span>
        <span>1초 뒤 오차 {fmt(end)}°</span>
        <strong>전체 비용 {fmt(total)}</strong>
      </div>
      <svg
        viewBox="0 0 324 210"
        role="img"
        aria-label={`시간에 따른 오차. 4°에서 1초 뒤 ${fmt(end)}°로 ${stable ? "감소" : "증가"}합니다.`}
      >
        <g fill="currentColor" fontSize="13">
          {[0, 2, 4, 6, 8].map((a) => (
            <g key={a}>
              <line
                x1="34"
                x2="294"
                y1={y(a)}
                y2={y(a)}
                stroke="currentColor"
                opacity={a ? 0.18 : 0.55}
              />
              <text x="25" y={y(a) + 4} textAnchor="end">
                {a}°
              </text>
            </g>
          ))}
          <text x="34" y="17">
            오차
          </text>
          <text x="34" y="201" textAnchor="middle">
            0초
          </text>
          <text x="164" y="201" textAnchor="middle">
            0.5초
          </text>
          <text x="294" y="201" textAnchor="middle">
            1초
          </text>
        </g>
        <polyline
          points={curve(angles)}
          fill="none"
          stroke="var(--gain-blue)"
          strokeWidth="3.5"
        />
        <polyline
          points={curve(reference.angles)}
          fill="none"
          stroke="currentColor"
          strokeDasharray="5 5"
          strokeWidth="1.6"
        />
        <circle cx="294" cy={y(end)} r="4.5" fill="var(--gain-blue)" />
      </svg>
      <div className="key">실선: 선택한 이득 · 점선: 양의 해</div>
      {stable ? (
        <div className="costs">
          <strong>무한 구간 비용</strong>
          <div className="scale" aria-hidden="true">
            <span style={{ width: `${(100 * errorCost) / 36}%` }} />
            <span style={{ width: `${(100 * inputCost) / 36}%` }} />
          </div>
          <div className="legend">
            <span>오차 {fmt(errorCost)}</span>
            <span>입력 {fmt(inputCost)}</span>
          </div>
          <small>막대의 전체 길이는 비용 36입니다.</small>
        </div>
      ) : (
        <div className="costs">
          <strong>오차가 점점 커집니다.</strong>
          <br />첫 속도가 양수여서 목표에서 더 멀어집니다. 오차 비용과 입력
          비용은 모두 무한대로 발산합니다.
        </div>
      )}
      <style jsx>{`
        section {
          --gain-blue: var(--study-blue);
          --gain-amber: var(--study-orange);
          padding: 1rem;
          border: 1px solid color-mix(in srgb, currentColor 24%, transparent);
          border-radius: 1rem;
          margin: 1.25rem 0;
          font-variant-numeric: tabular-nums;
          font-size: 0.94rem;
          line-height: 1.55;
          word-break: keep-all;
        }
        .choices,
        .readings {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));
          gap: 0.45rem;
          margin: 0.75rem 0;
        }
        button {
          background: transparent;
          color: inherit;
          font: inherit;
          padding: 0.4rem 0.7rem;
          min-height: 44px;
          border: 1px solid color-mix(in srgb, currentColor 38%, transparent);
          border-radius: 0.6rem;
          cursor: pointer;
        }
        button[aria-pressed="true"] {
          color: var(--study-on-accent);
          background: var(--study-blue);
          font-weight: 700;
        }
        button:disabled {
          opacity: 0.58;
          cursor: default;
        }
        button:focus-visible {
          outline: 2px solid currentColor;
          outline-offset: 2px;
        }
        .update,
        .legend {
          display: flex;
          flex-wrap: wrap;
          gap: 0.55rem;
          align-items: center;
        }
        .update span,
        .key {
          font-size: 0.86rem;
        }
        .readings {
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 13rem), 1fr)
          );
          background: color-mix(in srgb, var(--gain-blue) 9%, transparent);
          padding: 0.75rem;
          border-radius: 0.6rem;
          gap: 0.25rem 0.75rem;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 29rem;
          margin: auto;
        }
        .key {
          text-align: center;
        }
        .costs {
          margin-top: 1rem;
        }
        .scale {
          display: flex;
          height: 1rem;
          overflow: hidden;
          background: color-mix(in srgb, currentColor 10%, transparent);
          border-radius: 0.3rem;
          margin: 0.5rem 0;
        }
        .legend span::before {
          content: "";
          display: inline-block;
          width: 0.75rem;
          height: 0.75rem;
          border-radius: 0.15rem;
          margin-right: 0.3rem;
        }
        .scale span:first-child,
        .legend span:first-child::before {
          background: var(--gain-blue);
        }
        .scale span:last-child,
        .legend span:last-child::before {
          background: var(--gain-amber);
        }
      `}</style>
    </section>
  )
}
