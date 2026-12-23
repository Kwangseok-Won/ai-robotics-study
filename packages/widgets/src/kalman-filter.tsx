"use client"

import { useState } from "react"
import {
  kalmanDefault,
  kalmanUpdate,
  markerRange,
  normalDensity,
} from "@workspace/kinematics"
import { svgNum, svgPoints } from "./svg-number"

const sliders = [
  { key: "u", label: "이동 거리 u", min: 0, max: 4, step: 1 },
  { key: "z", label: "측정값 z", min: 1, max: 4, step: 0.25 },
  { key: "qStd", label: "이동 오차 표준편차", min: 0, max: 1.2, step: 0.2 },
  { key: "rStd", label: "측정 오차 표준편차", min: 0.25, max: 1.5, step: 0.25 },
] as const

function fmt(n: number, digits = 3) {
  return (Math.abs(n) < 0.5 * 10 ** -digits ? 0 : n).toFixed(digits)
}

const grid = Array.from({ length: 11 }, (_, i) => i)
const samples = Array.from({ length: 201 }, (_, i) => i / 20)
const px = (x: number) => svgNum(48 + 39 * x)

export function KalmanFilter() {
  const [marker, setMarker] = useState(false)
  const [input, setInput] = useState(kalmanDefault)
  const { mu, P, R, H, points, kf, ekf, ukf } = kalmanUpdate(input)
  const { z } = input
  const results = marker
    ? [
        { name: "EKF", color: "var(--amber)", ...ekf },
        { name: "UKF", color: "var(--green)", ...ukf },
      ]
    : [{ name: "KF", color: "var(--green)", ...kf }]
  const rows = [
    { name: "예측", color: "var(--blue)", mean: mu, variance: P },
    ...results,
  ]
  const top = marker ? 6 : Math.ceil(2 * normalDensity(0, 0, kf.variance)) / 2
  const py = (value: number) => svgNum(204 - (168 * value) / top)
  const curve = (fn: (x: number) => number) =>
    svgPoints(samples.map((x) => [px(x), py(fn(x))]))
  const densities = [
    { mean: mu, variance: P, color: "var(--blue)", dash: "8 4" },
    { mean: z, variance: R, color: "var(--amber)", dash: "2 5" },
    {
      mean: kf.mean,
      variance: kf.variance,
      color: "var(--green)",
      dash: "none",
    },
  ]
  return (
    <section className="kalman not-prose" aria-label="칼만 필터 실습">
      <div className="top">
        <strong>거리 센서 선택</strong>
        <button
          type="button"
          className="reset"
          onClick={() => {
            setInput(kalmanDefault)
            setMarker(false)
          }}
        >
          처음으로
        </button>
      </div>
      <div className="modes" role="group" aria-label="측정 대상">
        <button
          type="button"
          aria-pressed={!marker}
          onClick={() => setMarker(false)}
        >
          왼쪽 벽 · KF
        </button>
        <button
          type="button"
          aria-pressed={marker}
          onClick={() => setMarker(true)}
        >
          높은 랜드마크 · EKF와 UKF
        </button>
      </div>
      <div className="controls">
        {sliders.map(({ key, label, min, max, step }) => (
          <label key={key}>
            <span>
              {label}
              <b>{fmt(input[key], 2)} m</b>
            </span>
            <input
              type="range"
              aria-label={label}
              aria-valuetext={input[key] + " m"}
              min={min}
              max={max}
              step={step}
              value={input[key]}
              onChange={(e) =>
                setInput({ ...input, [key]: e.currentTarget.valueAsNumber })
              }
            />
          </label>
        ))}
      </div>
      <div className="readouts" aria-live="polite" aria-atomic="true">
        {rows.map(({ name, mean, color }) => (
          <span key={name}>
            {name} 위치<b style={{ color }}>{fmt(mean)} m</b>
          </span>
        ))}
      </div>
      <div className="legend">
        {marker ? (
          <>
            <span className="blue">실제 거리 함수</span>
            <span className="amber dashed">EKF 접선</span>
            <span className="green dots">UKF 세 점</span>
          </>
        ) : (
          <>
            <span className="blue dashed">이동 후 예측</span>
            <span className="amber dotted">센서만 사용</span>
            <span className="green">KF 보정</span>
          </>
        )}
      </div>
      <svg
        role="img"
        aria-label={
          marker
            ? "위치에 따른 랜드마크 거리입니다. 예측 위치에서 접선의 기울기는 " +
              fmt(H) +
              "이고 세 점의 거리는 왼쪽부터 " +
              [points[1], points[0], points[2]]
                .map((p) => fmt(p!.y))
                .join(", ") +
              " m입니다."
            : "왼쪽 벽까지의 거리로 추정한 위치의 분포입니다. 보정 전 표준편차는 " +
              fmt(Math.sqrt(P)) +
              " m, 보정 후에는 " +
              fmt(Math.sqrt(kf.variance)) +
              " m입니다."
        }
        viewBox={marker ? "0 0 460 342" : "0 0 460 310"}
      >
        <text x="8" y="19" fontWeight="600">
          {marker ? "랜드마크까지의 거리 (m)" : "위치의 확률밀도 (1/m)"}
        </text>
        <text x="443" y="19" textAnchor="end">
          {marker ? "측정값 " + fmt(z, 2) + " m" : "왼쪽 벽 기준"}
        </text>
        {grid.map((x) => (
          <g key={x}>
            <line className="guide" x1={px(x)} x2={px(x)} y1="36" y2="204" />
            <text x={px(x)} y="223" textAnchor="middle">
              {x}
            </text>
          </g>
        ))}
        {(marker ? [0, 2, 4, 6] : [0, top / 2, top]).map((y) => (
          <g key={y}>
            <line className="guide" x1="48" x2="438" y1={py(y)} y2={py(y)} />
            <text x="40" y={svgNum(py(y) + 5)} textAnchor="end">
              {y}
            </text>
          </g>
        ))}
        <line x1="48" x2="438" y1="204" y2="204" stroke="currentColor" />
        {marker ? (
          <g>
            <line
              x1="48"
              x2="438"
              y1={py(z)}
              y2={py(z)}
              stroke="currentColor"
              strokeWidth="1.7"
              strokeDasharray="3 4"
            />
            <text
              x="454"
              y={svgNum(py(z) + 5)}
              textAnchor="end"
              fontStyle="italic"
            >
              z
            </text>
            <polyline
              points={curve(markerRange)}
              fill="none"
              stroke="var(--blue)"
              strokeWidth="3.5"
            />
            <line
              x1={px(mu - 1.6)}
              x2={px(mu + 1.6)}
              y1={py(ekf.predicted - 1.6 * H)}
              y2={py(ekf.predicted + 1.6 * H)}
              stroke="var(--amber)"
              strokeWidth="3.5"
              strokeDasharray="7 3"
            />
            {points.map(({ x, y }, i) => (
              <g key={i}>
                <line
                  x1={px(x)}
                  x2={px(x)}
                  y1={py(y)}
                  y2="204"
                  stroke="var(--green)"
                  strokeDasharray="4 3"
                  strokeWidth="1.7"
                />
                <circle
                  cx={px(x)}
                  cy={py(y)}
                  r="5"
                  stroke="var(--paper)"
                  strokeWidth="1.5"
                  fill="var(--green)"
                />
              </g>
            ))}
          </g>
        ) : (
          densities.map(({ mean, variance, color, dash }, i) => (
            <polyline
              key={i}
              points={curve((x) => normalDensity(x, mean, variance))}
              fill="none"
              stroke={color}
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeDasharray={dash}
              strokeWidth={i === 2 ? 3.8 : 2.8}
            />
          ))
        )}
        <text x="8" y="248" fontWeight="600">
          평균 ± 표준편차
        </text>
        <text x="443" y="248" textAnchor="end">
          위치 x (m)
        </text>
        {rows.map(({ name, mean, variance, color }, i) => {
          const y = 269 + i * 29
          const sd = Math.sqrt(variance)
          return (
            <g key={name}>
              <text x="40" y={y + 5} textAnchor="end">
                {name}
              </text>
              <line x1="48" x2="438" y1={y} y2={y} className="guide" />
              <line
                x1={px(mean - sd)}
                x2={px(mean + sd)}
                y1={y}
                y2={y}
                stroke={color}
                strokeWidth="7"
                strokeLinecap="round"
                strokeOpacity="0.6"
              />
              <circle
                cx={px(mean)}
                cy={y}
                r="6"
                stroke="var(--paper)"
                strokeWidth="1.5"
                fill={color}
              />
            </g>
          )
        })}
      </svg>
      <p className="explanation">
        {marker
          ? mu === 5
            ? "랜드마크 바로 아래에서는 좌우의 예상 거리가 같습니다. 두 방법 모두 위치를 보정하지 못합니다."
            : "랜드마크 " +
              (mu < 5 ? "왼쪽" : "오른쪽") +
              "에서는 오른쪽으로 갈수록 랜드마크까지 거리가 " +
              (mu < 5 ? "줄어듭니다." : "늘어납니다.") +
              " 가로 점선은 측정값 z입니다."
          : "예측 분산 " +
            fmt(P, 2) +
            " m²와 측정 오차 분산 " +
            fmt(R, 4) +
            " m²를 사용합니다. 보정 전후의 곡선 폭을 비교해 보세요."}
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">계산값</th>
            {results.map((r) => (
              <th key={r.name} scope="col">
                {r.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(
            [
              ["예상 거리 (m)", "predicted"],
              ["차이의 분산 S (m²)", "S"],
              ["공분산 C (m²)", "C"],
              ["Kalman gain K", "gain"],
              ["보정 위치 (m)", "mean"],
              ["보정 분산 (m²)", "variance"],
            ] as const
          ).map(([name, key]) => (
            <tr key={key}>
              <th scope="row">{name}</th>
              {results.map((r) => (
                <td key={r.name}>{fmt(r[key], 5)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {marker && (
        <details>
          <summary>세 점에서 예상한 거리</summary>
          <table>
            <thead>
              <tr>
                <th scope="col">위치 (m)</th>
                <th scope="col">거리 (m)</th>
                <th scope="col">평균 가중치</th>
              </tr>
            </thead>
            <tbody>
              {[1, 0, 2].map((i) => (
                <tr key={i}>
                  <td>{fmt(points[i]!.x)}</td>
                  <td>{fmt(points[i]!.y)}</td>
                  <td>{i === 0 ? "0" : "0.5"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
      <style jsx>{`
        .kalman {
          --paper: #fff;
          --ink: #182d42;
          --blue: #2056a9;
          --green: #007464;
          --amber: #a54a05;
          --border: #c5d3df;
          --tint: #f1f6fa;
          container-type: inline-size;
          color: var(--ink);
          background: var(--paper);
          border: 1px solid var(--border);
          padding: clamp(10px, 2vw, 20px);
          border-radius: 14px;
          margin: 1.25rem 0;
          font-size: 0.94rem;
          line-height: 1.5;
          font-variant-numeric: tabular-nums;
        }
        :global(.dark) .kalman,
        :global([data-theme="dark"]) .kalman {
          --paper: #121e2e;
          --ink: #e1eaf4;
          --green: #66dfc7;
          --amber: #ffb870;
          --blue: #8dbfff;
          --tint: #1c3045;
          --border: #455a72;
        }
        .top,
        .controls span {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 4px;
          flex-wrap: wrap;
        }
        button {
          cursor: pointer;
          background: var(--paper);
          color: var(--ink);
          border: 1px solid var(--border);
          border-radius: 8px;
          font: inherit;
          padding: 8px 4px;
        }
        .reset {
          padding: 6px 10px;
        }
        .modes {
          display: grid;
          grid-template-columns: 2fr 3fr;
          gap: 6px;
          margin: 10px 0 16px;
          font-size: 0.91rem;
        }
        button[aria-pressed="true"] {
          color: var(--paper);
          background: var(--green);
          border-color: var(--green);
          font-weight: 700;
        }
        button:hover {
          border-color: var(--green);
        }
        .controls {
          display: grid;
          gap: 5px 20px;
        }
        input {
          width: 100%;
          display: block;
          height: 28px;
          cursor: pointer;
          margin: 0;
          accent-color: var(--green);
        }
        .controls b {
          color: var(--green);
        }
        .readouts {
          display: flex;
          gap: 6px;
          margin: 12px 0;
          text-align: center;
        }
        .readouts span {
          background: var(--tint);
          border-radius: 8px;
          flex: 1;
          padding: 8px 0;
          font-size: 0.83rem;
        }
        .readouts b {
          display: block;
          font-size: 1.04rem;
        }
        .legend {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          justify-content: center;
          gap: 5px 12px;
          font-size: 0.82rem;
          margin: 16px 0 9px;
        }
        .blue {
          color: var(--blue);
        }
        .green {
          color: var(--green);
        }
        .amber {
          color: var(--amber);
        }
        .legend span {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .legend span:before {
          content: "";
          width: 17px;
          border-top: 3px solid;
        }
        .legend .dashed:before {
          border-top-style: dashed;
        }
        .legend .dotted:before {
          border-top-style: dotted;
        }
        .legend .dots:before {
          width: 8px;
          height: 8px;
          border: 0;
          border-radius: 50%;
          background: currentColor;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 35rem;
          margin: 0 auto;
          font-size: 15px;
        }
        text {
          fill: currentColor;
        }
        .guide {
          stroke: var(--border);
        }
        .explanation {
          margin: 12px 0;
          font-size: 0.91rem;
        }
        table {
          display: table;
          width: 100%;
          margin: 0;
          border-collapse: collapse;
          font-size: 0.87rem;
        }
        tr {
          background: transparent;
        }
        td,
        th {
          padding: 5px 6px;
          text-align: right;
          border: 0;
          border-bottom: 1px solid var(--border);
        }
        thead th {
          background: var(--tint);
        }
        tbody th {
          font-weight: 400;
        }
        th:first-child,
        td:first-child {
          text-align: left;
        }
        details {
          padding: 0;
          margin: 12px 0 0;
        }
        summary {
          font-weight: 600;
          cursor: pointer;
          color: var(--green);
          margin-bottom: 6px;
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
