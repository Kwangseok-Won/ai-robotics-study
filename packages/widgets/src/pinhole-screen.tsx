"use client"

import { useState } from "react"
import { pinholeScreen, pinholeSpacingMm } from "@workspace/kinematics"
import { svgNum } from "./svg-number"

const pxPerMm = 6.5
const center = 172
const foilY = 44

export function PinholeScreen() {
  const [distance, setDistance] = useState(50)
  const [three, setThree] = useState(false)
  const { diameterMm, centersMm, overlap } = pinholeScreen(distance, three)
  const diameter = diameterMm.toFixed(2)
  const status = three
    ? overlap
      ? "이웃한 상이 겹칩니다."
      : "세 상이 떨어져 있습니다."
    : "종이에 둥근 상 하나가 생깁니다."
  // The horizontal scale stays fixed in both views. Compress the vertical
  // distance only in the side view so the rays can be distinguished.
  const screenY = foilY + 0.8 * distance
  const radius = svgNum((diameterMm * pxPerMm) / 2)
  const incoming = svgNum((radius * 32) / (screenY - foilY))
  const centers = centersMm.map((mm) => center + mm * pxPerMm)

  return (
    <figure aria-label="종이에 맺히는 태양상 실습" className="projection">
      <figcaption>종이를 멀리 놓으면 상이 얼마나 커질까요?</figcaption>
      <label className="slider">
        두 종이 사이 거리
        <input
          type="range"
          min={25}
          max={150}
          step={25}
          value={distance}
          aria-label="두 종이 사이 거리"
          aria-valuetext={distance + " cm"}
          onChange={(event) => setDistance(event.target.valueAsNumber)}
        />
        <strong>{distance} cm</strong>
      </label>
      <label>
        <input
          type="checkbox"
          checked={three}
          onChange={(event) => setThree(event.target.checked)}
        />
        구멍 세 개로 보기 (간격 {pinholeSpacingMm} mm)
      </label>
      <div className="result" aria-live="polite" aria-atomic="true">
        <strong>상 하나의 지름 {diameter} mm</strong>
        <span>{status}</span>
      </div>
      <svg
        viewBox="0 0 344 350"
        role="img"
        aria-label={`포일 구멍 ${centers.length}개를 통과해 ${distance} cm 뒤 종이에 생기는 상의 지름은 각각 ${diameter} mm입니다. ${status}`}
      >
        <text x="4" y="20" className="title">
          빛의 경로
        </text>
        <text x="340" y="20" textAnchor="end">
          햇빛 ↓
        </text>
        <line x1="46" x2="298" y1={foilY} y2={foilY} className="sheet" />
        <text x="338" y={foilY + 4} textAnchor="end">
          포일
        </text>
        <line x1="46" x2="298" y1={screenY} y2={screenY} className="sheet" />
        <text x="338" y={screenY + 4} textAnchor="end">
          종이
        </text>
        <path
          d={`M16 ${foilY}h14m-7 0V${screenY}m-7 0h14`}
          stroke="currentColor"
          fill="none"
          opacity=".55"
        />
        {centers.map((x) => (
          <g key={x}>
            <path
              d={`M${svgNum(x - incoming)} 12L${x} ${foilY}L${svgNum(x + incoming)} 12Z M${x} ${foilY}L${svgNum(x - radius)} ${screenY}H${svgNum(x + radius)}Z`}
              fill="var(--study-yellow)"
              opacity=".28"
            />
            <line
              x1={svgNum(x - incoming)}
              y1={12}
              x2={svgNum(x + radius)}
              y2={screenY}
              className="ray"
            />
            <line
              x1={svgNum(x + incoming)}
              y1={12}
              x2={svgNum(x - radius)}
              y2={screenY}
              className="ray"
            />
            <circle
              cx={x}
              cy={foilY}
              r="3.3"
              fill="var(--study-yellow-soft)"
              stroke="currentColor"
            />
            <line
              x1={svgNum(x - radius)}
              x2={svgNum(x + radius)}
              y1={screenY}
              y2={screenY}
              stroke="var(--study-yellow)"
              strokeWidth="5"
            />
          </g>
        ))}
        <text x="4" y="196" className="title">
          종이에 맺힌 상
        </text>
        <text x="340" y="196" textAnchor="end">
          눈금 단위 mm
        </text>
        <rect
          x="2"
          y="206"
          width="340"
          height="143"
          rx="10"
          fill="var(--study-panel)"
        />
        {centers.map((x) => (
          <circle
            key={x}
            cx={x}
            cy="261"
            r={radius}
            fill="var(--study-yellow)"
            fillOpacity=".77"
            stroke="var(--study-orange)"
            strokeWidth="1.5"
          />
        ))}
        <path d="M42 315H302" stroke="var(--study-border)" />
        {Array.from({ length: 41 }, (_, i) => (
          <line
            key={i}
            x1={42 + i * pxPerMm}
            x2={42 + i * pxPerMm}
            y1={315}
            y2={i % 5 === 0 ? 324 : 319}
            stroke="var(--study-border)"
          />
        ))}
        {[0, 10, 20, 30, 40].map((mm) => (
          <text
            key={mm}
            x={42 + mm * pxPerMm}
            y={340}
            textAnchor="middle"
            fill="var(--study-ink)"
          >
            {mm}
          </text>
        ))}
      </svg>
      <p>
        위 그림은 빛의 경로가 보이도록 세로 거리를 줄였습니다. 아래 그림의
        눈금은 고정되어 있습니다.
      </p>
      <button
        type="button"
        onClick={() => {
          setDistance(50)
          setThree(false)
        }}
      >
        처음으로
      </button>
      <style jsx>{`
        .projection {
          --accent: var(--study-cyan);
          --light: var(--study-orange);
          --border-color: color-mix(in srgb, currentColor 20%, transparent);
          border: 1px solid var(--border-color);
          padding: clamp(12px, 2vw, 20px);
          border-radius: 14px;
          max-width: 36rem;
          margin: 1.5rem auto;
          font-size: 0.94rem;
          line-height: 1.55;
          font-variant-numeric: tabular-nums;
        }
        figcaption {
          font-weight: 700;
          font-size: 1.04rem;
          margin-bottom: 10px;
        }
        label,
        .result {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        label {
          cursor: pointer;
          min-height: 42px;
        }
        .slider strong {
          min-width: 3.7rem;
          text-align: right;
        }
        input {
          accent-color: var(--accent);
          cursor: pointer;
          margin: 0;
        }
        input[type="range"] {
          flex: 1;
          min-width: 0;
        }
        .result {
          flex-wrap: wrap;
          gap: 2px 12px;
          background: color-mix(in srgb, var(--accent) 9%, transparent);
          padding: 9px 12px;
          border-radius: 10px;
          margin: 9px 0 12px;
        }
        .result strong {
          color: var(--accent);
        }
        svg {
          display: block;
          width: 100%;
          height: auto;
          max-width: 27rem;
          margin: 0 auto;
          fill: currentColor;
          font-size: 13px;
        }
        .title {
          font-weight: 700;
        }
        .sheet {
          stroke: currentColor;
          stroke-width: 5;
          stroke-linecap: round;
          opacity: 0.7;
        }
        .ray {
          stroke: var(--light);
          stroke-width: 1.45;
        }
        p {
          font-size: 0.87rem;
          margin: 12px 0;
        }
        button {
          cursor: pointer;
          color: inherit;
          font: inherit;
          background: transparent;
          border: 1px solid var(--border-color);
          border-radius: 7px;
          padding: 6px 12px;
          min-height: 40px;
        }
        input:focus-visible,
        button:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }
        button:hover {
          border-color: var(--accent);
        }
      `}</style>
    </figure>
  )
}
