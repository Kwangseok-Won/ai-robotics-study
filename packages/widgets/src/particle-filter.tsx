"use client"

import { useState } from "react"
import {
  type CorridorInput,
  corridorDefault,
  corridorStart,
  corridorUpdate,
} from "@workspace/kinematics"
import { svgNum } from "./svg-number"

const px = (x: number) => 28 + 40 * x
const ticks = Array.from({ length: 11 }, (_, i) => i)
const colors = [
  "#64748b",
  "#087f84",
  "#1d61bf",
  "#884da7",
  "#ba504b",
  "#b25c09",
  "#427733",
  "#635abb",
]
const controls = [
  { key: "u", label: "이동 거리 u", min: 0, max: 2, step: 0.5 },
  { key: "z", label: "랜드마크까지 잰 거리 z", min: 0, max: 5, step: 0.25 },
  {
    key: "sigma",
    label: "센서 오차의 표준편차 σ",
    min: 0.25,
    max: 1.5,
    step: 0.25,
  },
  { key: "r", label: "첫 점의 간격 비율 r", min: 0.05, max: 0.95, step: 0.05 },
] as const

export function ParticleFilter() {
  const [input, setInput] = useState<CorridorInput>(corridorDefault)
  const { x, range, weights, mean, ess, distinct, edges, draws, counts } =
    corridorUpdate(input)
  const best = Math.max(...weights)
  const peaks = x.filter((_, i) => weights[i] === best).join(" m, ") + " m"
  return (
    <section className="particle not-prose" aria-label="파티클 필터 실습">
      <div className="top">
        <label className="wall">
          <input
            type="checkbox"
            checked={input.wall}
            onChange={(event) =>
              setInput({ ...input, wall: event.currentTarget.checked })
            }
          />
          왼쪽 벽까지 잰 거리 3 m도 사용
        </label>
        <button type="button" onClick={() => setInput(corridorDefault)}>
          처음으로
        </button>
      </div>
      <div className="controls">
        {controls.map(({ key, label, min, max, step }) => (
          <label key={key}>
            <span>
              {label}{" "}
              <b>
                {input[key].toFixed(2)}
                {key !== "r" && " m"}
              </b>
            </span>
            <input
              type="range"
              aria-label={label}
              aria-valuetext={
                key === "r" ? input[key].toFixed(2) : input[key] + " m"
              }
              min={min}
              max={max}
              step={step}
              value={input[key]}
              onChange={(event) =>
                setInput({ ...input, [key]: event.currentTarget.valueAsNumber })
              }
            />
          </label>
        ))}
      </div>
      <div className="stats" aria-live="polite" aria-atomic="true">
        <span>
          가중 평균<b>{mean.toFixed(2)} m</b>
        </span>
        <span>
          유효 표본 수<b>{ess.toFixed(2)} / 8</b>
        </span>
        <span>
          뽑힌 위치<b>{distinct}곳</b>
        </span>
        <span className="selection">
          뽑힌 번호는 {draws.map(({ index }) => index + 1).join(", ")}입니다.
        </span>
      </div>
      <svg
        viewBox="0 0 456 333"
        role="img"
        aria-label={`원래 위치에서 ${input.u} m 전진합니다. 가중치가 가장 큰 위치는 ${peaks}입니다. 다시 뽑은 개수는 파티클 번호 순서로 ${counts.join(", ")}개입니다.`}
      >
        <text x="8" y="20" className="heading">
          1. 이동 전후의 위치
        </text>
        <text x="448" y="20" textAnchor="end" className="muted">
          랜드마크 위치 5 m
        </text>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={px(t)} x2={px(t)} y1="32" y2="89" className="guide" />
            <text x={px(t)} y="106" textAnchor="middle">
              {t}
            </text>
          </g>
        ))}
        <text x="443" y="106">
          m
        </text>
        <line x1="28" y1="89" x2="428" y2="89" className="axis" />
        <path
          d="M228 81 V32 l17 6 -17 6"
          fill="var(--marker)"
          stroke="var(--marker)"
          strokeWidth="2"
        />
        {input.wall && (
          <path
            d="M28 34 V87 M28 51 H148 V59"
            stroke="var(--accent)"
            strokeWidth="2.5"
            fill="none"
            strokeDasharray="5 2"
          />
        )}
        {x.map((position, i) => (
          <g key={i}>
            <line
              x1={px(corridorStart[i]!)}
              y1="40"
              x2={px(position)}
              y2="73"
              stroke={colors[i]}
              strokeWidth="1.7"
            />
            <circle
              cx={px(corridorStart[i]!)}
              cy="40"
              r="4"
              fill="var(--paper)"
              stroke={colors[i]}
              strokeWidth="2"
            />
            <circle cx={px(position)} cy="73" r="12" fill={colors[i]} />
            <text x={px(position)} y="78" textAnchor="middle" className="id">
              {i + 1}
            </text>
          </g>
        ))}
        <text x="8" y="136" className="heading">
          2. 관측을 반영한 가중치
        </text>
        <text x="448" y="136" textAnchor="end" className="muted">
          단위 %
        </text>
        <line x1="12" x2="444" y1="218" y2="218" className="axis" />
        {weights.map((w, i) => {
          const height = svgNum(60 * w)
          const center = px(x[i]!)
          return (
            <g key={i}>
              <rect
                x={center - 12}
                y={svgNum(218 - height)}
                width="24"
                height={height}
                rx="2"
                fill={colors[i]}
              />
              <text x={center} y={svgNum(211 - height)} textAnchor="middle">
                {w < 0.0005 ? "<0.1" : (w * 100).toFixed(1)}
              </text>
              <text x={center} y="235" textAnchor="middle" className="muted">
                {x[i]}
              </text>
            </g>
          )
        })}
        <text x="443" y="235">
          m
        </text>
        <text x="8" y="265" className="heading">
          3. 다시 뽑은 파티클 번호
        </text>
        <text x="448" y="265" textAnchor="end" className="muted">
          첫 점 {Number((input.r / 8).toFixed(5))}
        </text>
        {weights.map((_, i) => (
          <rect
            key={i}
            x={svgNum(px(10 * edges[i]!))}
            y="276"
            width={svgNum(400 * (edges[i + 1]! - edges[i]!))}
            height="15"
            fill={colors[i]}
          />
        ))}
        <text x="10" y="289">
          0
        </text>
        <text x="437" y="289">
          1
        </text>
        {draws.map(({ threshold, index }, j) => (
          <g key={j} transform={`translate(${svgNum(px(10 * threshold))},0)`}>
            <line y1="292" y2="303" stroke="currentColor" />
            <circle cy="284" r="4" fill="white" stroke="#1e293b" />
            <circle cy="315" r="12" fill={colors[index]} />
            <text y="320" textAnchor="middle" className="id">
              {index + 1}
            </text>
          </g>
        ))}
      </svg>
      <p>
        가중치가 가장 큰 위치는 <strong>{peaks}</strong>입니다. 아래 띠에서 흰
        점이 들어간 구간의 번호를 하나씩 읽습니다.
      </p>
      <details>
        <summary>위치별 거리와 가중치, 뽑힌 개수</summary>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>번호</th>
                <th>위치(m)</th>
                <th>랜드마크 거리(m)</th>
                <th>가중치</th>
                <th>개수</th>
              </tr>
            </thead>
            <tbody>
              {x.map((position, i) => (
                <tr key={i}>
                  <th scope="row">{i + 1}</th>
                  <td>{position}</td>
                  <td>{range[i]}</td>
                  <td>
                    {weights[i]! < 0.0001
                      ? weights[i]!.toExponential(3)
                      : weights[i]!.toFixed(5)}
                  </td>
                  <td>{counts[i]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <style jsx>{`
        .particle {
          --accent: #0b6865;
          --muted: #546375;
          --line: #c7d2e0;
          --marker: #804100;
          --paper: #fff;
          --tint: #edf7f6;
          container-type: inline-size;
          margin: 1.5rem 0;
          padding: clamp(10px, 2vw, 20px);
          background: var(--paper);
          color: #15293e;
          border: 1px solid var(--line);
          border-radius: 14px;
          font-size: 0.94rem;
          font-variant-numeric: tabular-nums;
        }
        :global(.dark) .particle,
        :global([data-theme="dark"]) .particle {
          --paper: #111c2a;
          --accent: #73ded0;
          --muted: #b3c3d7;
          --tint: #152f39;
          --line: #455871;
          --marker: #ffc681;
          color: #e7efff;
        }
        .top,
        .controls span {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          flex-wrap: wrap;
        }
        .wall {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          min-height: 38px;
          cursor: pointer;
        }
        input {
          accent-color: var(--accent);
          cursor: pointer;
        }
        input[type="checkbox"] {
          width: 19px;
          height: 19px;
          margin: 0;
        }
        button {
          border: 1px solid var(--line);
          border-radius: 7px;
          padding: 7px 11px;
          font: inherit;
          color: inherit;
          background: transparent;
          cursor: pointer;
          margin-left: auto;
        }
        button:hover,
        summary:hover {
          color: var(--accent);
        }
        .controls {
          display: grid;
          gap: 5px 24px;
          margin: 14px 0 8px;
        }
        .controls b {
          color: var(--accent);
        }
        input[type="range"] {
          display: block;
          width: 100%;
          height: 28px;
          margin: 0;
        }
        .stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 4px;
          text-align: center;
          color: var(--muted);
          font-size: 0.82rem;
          background: var(--tint);
          padding: 10px 3px;
          border-radius: 9px;
        }
        .selection {
          position: absolute;
          clip-path: inset(50%);
          width: 1px;
          height: 1px;
          overflow: hidden;
        }
        .stats b {
          display: block;
          color: var(--accent);
          font-size: 1.06rem;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 36rem;
          margin: 12px auto 6px;
          overflow: visible;
          font-size: 14px;
        }
        text {
          fill: currentColor;
        }
        text.heading {
          font-weight: 700;
          font-size: 17px;
        }
        text.muted {
          fill: var(--muted);
        }
        text.id {
          fill: white;
          font-weight: 600;
        }
        .guide {
          stroke: var(--line);
          stroke-dasharray: 3 3;
        }
        .axis {
          stroke: var(--muted);
        }
        p {
          margin: 10px 0 14px;
          line-height: 1.6;
        }
        details {
          border-top: 1px solid var(--line);
          padding: 10px 0 0;
          margin: 0;
        }
        summary {
          cursor: pointer;
          font-weight: 600;
        }
        .scroll {
          overflow: auto;
        }
        table {
          width: 100%;
          margin: 8px 0 0;
          font-size: 0.85rem;
          border-collapse: collapse;
          white-space: nowrap;
        }
        th,
        td {
          padding: 6px 8px;
          text-align: right;
          border-bottom: 1px solid var(--line);
        }
        @container (min-width: 510px) {
          .controls {
            grid-template-columns: 1fr 1fr;
          }
        }
      `}</style>
    </section>
  )
}
