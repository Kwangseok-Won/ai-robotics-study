"use client"

import { useId, useState } from "react"
import {
  jointInputWeights,
  jointLqrHorizon,
  maxJointHorizon,
} from "@workspace/kinematics/lqr-mpc"
import { svgNum } from "./svg-number"

type Weight = (typeof jointInputWeights)[number]
const fmt = (value: number) => value.toFixed(3)

export function LqrHorizon() {
  const group = useId()
  const [r, setR] = useState<Weight>(2)
  const [n, setN] = useState(2)
  const [matched, setMatched] = useState(false)
  const { terminal, gains, states, inputs, values, infiniteGain } =
    jointLqrHorizon(r, n, matched)
  const baseline = 144
  const scale = 210
  const referenceY = svgNum(baseline - infiniteGain * scale)

  return (
    <figure aria-label="LQR 이득과 예측 길이 실습" className="horizon">
      <figcaption>4°의 오차를 몇 구간에 걸쳐 줄일까요?</figcaption>
      <fieldset>
        <legend>입력 가중치 R</legend>
        <div className="weights">
          {jointInputWeights.map((weight) => (
            <label key={weight}>
              <input
                type="radio"
                name={group}
                value={weight}
                checked={r === weight}
                onChange={() => setR(weight)}
              />
              {weight}
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        구간 수 N
        <input
          type="range"
          min={1}
          max={maxJointHorizon}
          step={1}
          value={n}
          onChange={(event) => setN(event.target.valueAsNumber)}
        />
        <strong>{n}</strong>
      </label>
      <label>
        <input
          type="checkbox"
          checked={matched}
          onChange={(event) => setMatched(event.target.checked)}
        />
        끝 비용에 남은 최소 비용 반영
      </label>
      <div className="readout" aria-live="polite" aria-atomic="true">
        <div>
          끝 가중치 p = {fmt(terminal)} · 첫 이득 K₀ = {fmt(gains[0]!)}
        </div>
        <strong>
          첫 입력 {fmt(inputs[0]!)}° → 남은 오차 {fmt(states[1]!)}°
        </strong>
      </div>
      <div className="chart">
        <div className="key">
          점선은 무한 구간 이득 {fmt(infiniteGain)}입니다.
        </div>
        <svg
          viewBox="0 0 332 174"
          role="img"
          aria-label={`입력 시점별 이득. ${gains.map((gain, k) => `k = ${k}에서 ${fmt(gain)}`).join(", ")}. 무한 구간 이득은 ${fmt(infiniteGain)}입니다.`}
        >
          {[0, 0.25, 0.5].map((level) => (
            <g key={level}>
              <text x={33} y={baseline - level * scale + 4} textAnchor="end">
                {level}
              </text>
              <line
                x1={40}
                x2={330}
                y1={baseline - level * scale}
                y2={baseline - level * scale}
                className="grid"
              />
            </g>
          ))}
          {gains.map((gain, k) => {
            const x = svgNum(40 + ((k + 0.5) * 290) / n)
            const height = svgNum(gain * scale)
            const y = svgNum(baseline - height)
            // Leave room between the number and the dashed infinite-horizon gain.
            const labelY = y - referenceY < 24 ? referenceY - 9 : y - 9
            return (
              <g key={k} textAnchor="middle">
                <rect
                  x={svgNum(x - 15)}
                  y={y}
                  width="30"
                  height={height}
                  rx="3"
                />
                <line
                  className="cap"
                  x1={svgNum(x - 15)}
                  x2={svgNum(x + 15)}
                  y1={y}
                  y2={y}
                />
                <text x={x} y={svgNum(labelY)}>
                  {fmt(gain)}
                </text>
                <text x={x} y="164">
                  k={k}
                </text>
              </g>
            )
          })}
          <line
            className="reference"
            x1={40}
            x2={330}
            y1={referenceY}
            y2={referenceY}
          />
        </svg>
      </div>
      <p>
        {matched
          ? "끝에 남은 비용까지 셉니다. 모든 구간에서 같은 비율로 오차를 줄입니다."
          : "끝 상태의 오차를 비용에 넣지 않아 마지막 입력은 0입니다."}
      </p>
      <details>
        <summary>계산 표 보기</summary>
        <table>
          <caption>구간별 오차와 입력</caption>
          <thead>
            <tr>
              <th scope="col">k</th>
              <th scope="col">Pₖ</th>
              <th scope="col">Kₖ</th>
              <th scope="col">오차(°)</th>
              <th scope="col">입력(°)</th>
            </tr>
          </thead>
          <tbody>
            {states.map((state, k) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td>{fmt(values[k]!)}</td>
                <td>{k === n ? "없음" : fmt(gains[k]!)}</td>
                <td>{fmt(state)}</td>
                <td>{k === n ? "없음" : fmt(inputs[k]!)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          맨 아래는 종료 시점입니다. P와 K는 아래에서 위로, 오차와 입력은 위에서
          아래로 읽으십시오.
        </p>
      </details>
      <button
        type="button"
        onClick={() => {
          setN(2)
          setR(2)
          setMatched(false)
        }}
      >
        기본값으로
      </button>
      <style jsx>{`
        .horizon {
          --ink: #076960;
          --ref: #97401c;
          --stroke: color-mix(in srgb, currentColor 20%, transparent);
          border: 1px solid var(--stroke);
          border-radius: 14px;
          padding: clamp(10px, 2vw, 20px);
          margin: 1.25rem 0;
          font-size: 0.94rem;
          line-height: 1.55;
          font-variant-numeric: tabular-nums;
        }
        :global(.dark) .horizon,
        :global([data-theme="dark"]) .horizon {
          --ink: #60ddcb;
          --ref: #ffb783;
        }
        figcaption {
          font-weight: 700;
          font-size: 1.06rem;
        }
        fieldset {
          padding: 0;
          border: 0;
          margin: 14px 0 0;
          min-width: 0;
        }
        legend {
          padding: 0;
          font-weight: 600;
        }
        .weights,
        label {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        label {
          min-height: 40px;
          cursor: pointer;
        }
        .weights label {
          min-width: 3.6rem;
        }
        input {
          accent-color: var(--ink);
          margin: 0;
        }
        input[type="range"] {
          flex: 1;
          min-width: 0;
          cursor: pointer;
        }
        .readout {
          margin: 10px 0 16px;
          border-radius: 8px;
          padding: 10px;
          background: color-mix(in srgb, var(--ink) 9%, transparent);
        }
        .readout strong {
          color: var(--ink);
        }
        .chart {
          max-width: 29rem;
          margin: auto;
        }
        .key {
          color: var(--ref);
          text-align: center;
          font-weight: 600;
          font-size: 0.88rem;
        }
        svg {
          display: block;
          width: 100%;
          height: auto;
        }
        text {
          fill: currentColor;
          font-size: 13px;
        }
        .grid {
          stroke: var(--stroke);
        }
        .reference {
          stroke: var(--ref);
          stroke-width: 1.6;
          stroke-dasharray: 5 4;
        }
        rect {
          fill: color-mix(in srgb, var(--ink) 76%, transparent);
        }
        .cap {
          stroke: var(--ink);
          stroke-width: 2;
        }
        p {
          font-size: 0.9rem;
          margin: 10px 0;
        }
        summary {
          cursor: pointer;
          font-weight: 600;
        }
        details {
          margin: 0;
        }
        .horizon table {
          display: table;
          width: 100%;
          font-size: 0.87rem;
          border-collapse: collapse;
          margin: 8px 0;
        }
        caption {
          text-align: left;
        }
        th,
        td {
          padding: 5px 1px;
          text-align: right;
          border: 0;
          border-bottom: 1px solid var(--stroke);
        }
        button {
          cursor: pointer;
          color: inherit;
          font: inherit;
          padding: 6px 12px;
          min-height: 40px;
          margin-top: 12px;
          border: 1px solid var(--stroke);
          border-radius: 7px;
          background: transparent;
        }
        button:hover {
          border-color: currentColor;
        }
        input:focus-visible,
        button:focus-visible,
        summary:focus-visible {
          outline: 2px solid var(--ink);
          outline-offset: 2px;
        }
      `}</style>
    </figure>
  )
}
