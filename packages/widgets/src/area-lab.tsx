"use client"

import { useState } from "react"
import styles from "./mujoco-experiment.module.css"

// Integer tenths keep the zero determinant and all SVG positions exact.
export function AreaLab() {
  const [height, setHeight] = useState(10)
  const [shear, setShear] = useState(10)
  const h = height / 10
  const k = shear / 10
  const left = 158 + 5 * shear
  const top = 112 - 5 * height
  const orientation = h > 0 ? "반시계 방향" : h < 0 ? "시계 방향" : "선분"
  const fill = h < 0 ? "var(--study-orange)" : "var(--study-cyan)"
  return (
    <div className={styles.root + " not-prose"}>
      <svg
        viewBox="0 0 348 224"
        className="mj-plot"
        role="img"
        aria-label={`넓이가 1인 정사각형이 넓이 ${Math.abs(2 * h)}인 도형으로 바뀝니다. 꼭짓점 순서는 ${orientation}입니다.`}
      >
        <g fontSize="13" fill="var(--study-ink)" textAnchor="middle">
          <text x="45" y="28">
            변환 전
          </text>
          <text x="210" y="28">
            변환 후
          </text>
          <path
            stroke="var(--study-border)"
            d="M8 112H85 M20 47V177 M94 112H340 M158 42V182"
          />
          <rect
            x="20"
            y="62"
            width="50"
            height="50"
            fill="var(--study-blue-soft)"
            stroke="var(--study-blue)"
            strokeWidth="2"
          />
          <polygon
            points={`158,112 258,112 ${left + 100},${top} ${left},${top}`}
            fill={fill}
            fillOpacity=".15"
            stroke={fill}
            strokeWidth="2.5"
          />
          <path
            d="M91 94h26l-6 -5m6 5l-6 5"
            stroke="var(--study-ink)"
            strokeWidth="2"
            fill="none"
          />
          <g fill="var(--study-blue)">
            <circle cx="20" cy="112" r="4" />
            <circle cx="158" cy="112" r="4" />
          </g>
          <g fill="var(--study-blue)" fontWeight="bold">
            <text x="20" y="130">
              O
            </text>
            <text x="70" y="130">
              A
            </text>
            <text x="70" y="55">
              B
            </text>
            <text x="20" y="55">
              C
            </text>
            <text x="158" y={h < 0 ? 102 : 130}>
              O
            </text>
            <text x="258" y={h < 0 ? 102 : 130}>
              A
            </text>
            <text x={left + 100} y={top + (h < 0 ? 17 : -8)}>
              B
            </text>
            <text x={left} y={top + (h < 0 ? 17 : -8)}>
              C
            </text>
          </g>
          <text x="45" y="207">
            넓이 1
          </text>
          <text x="209" y="207" fill={fill} fontWeight="bold">
            넓이 {Math.abs(2 * h)} · {orientation}
          </text>
        </g>
      </svg>
      <div className="mj-sliders">
        <label>
          위아래 이동 h <b>{h.toFixed(1)}</b>
          <input
            type="range"
            aria-label="높이 h"
            min={-10}
            max={10}
            step={1}
            value={height}
            aria-valuetext={h.toFixed(1)}
            onChange={(e) => setHeight(e.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          좌우 이동 k <b>{k.toFixed(1)}</b>
          <input
            type="range"
            aria-label="밀림 k"
            min={-10}
            max={10}
            step={1}
            value={shear}
            aria-valuetext={k.toFixed(1)}
            onChange={(e) => setShear(e.currentTarget.valueAsNumber)}
          />
        </label>
      </div>
      <div className="mj-row">
        {[10, 0, -10].map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={height === v}
            onClick={() => setHeight(v)}
          >
            h = {v / 10}
          </button>
        ))}
      </div>
      <div className="mj-readout" aria-live="polite">
        <strong>
          det A = 2 × ({h.toFixed(1)}) = {(2 * h).toFixed(1)}
        </strong>
        <div>
          {height === 0
            ? "네 꼭짓점이 모두 한 직선 위에 놓입니다."
            : "밑변 2와 높이 " +
              Math.abs(h).toFixed(1) +
              "을 곱하면 넓이가 됩니다."}
        </div>
      </div>
    </div>
  )
}
