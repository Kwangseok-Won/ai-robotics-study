"use client"

import { lazy, useState } from "react"
import { gate95, innovationDistance } from "@workspace/kinematics/mahalanobis"

import { ModelToggle } from "./model-toggle"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

const Surface = lazy(() => import("./mahalanobis-surface"))
const ticks = [-3, -2, -1, 0, 1, 2, 3]
const origin = [196, 168] as const
const radius = Math.sqrt(gate95)

export function MahalanobisLab() {
  const [x, setX] = useState(0.4)
  const [y, setY] = useState(0.2)
  const [rho, setRho] = useState(0.8)
  const [scale, setScale] = useState(1)
  const [white, setWhite] = useState(false)
  const { sx, sy, u, v, squared, distance, euclidean, inside } =
    innovationDistance(x, y, rho, scale)
  const a = white ? u : x
  const b = white ? v : y
  // Fit both default observations in ±3.6. Zoom out in whole multiples of
  // that range so even extreme inputs stay inside the three grid steps.
  const whiteRange =
    3.6 * Math.max(1, Math.ceil(Math.max(Math.abs(u), Math.abs(v)) / 3.6))
  const tick = white ? whiteRange / 3 : Math.max(0.4, sx)
  const unit = 48 / tick
  const project = (h: number, k: number) =>
    [origin[0] + unit * h, origin[1] - unit * k] as const
  const point = project(a, b)
  const contour = Array.from({ length: 160 }, (_, i) => {
    const angle = (2 * Math.PI * i) / 160
    const p = radius * Math.cos(angle)
    const q = radius * Math.sin(angle)
    // Map the circle back to sensor coordinates with the same lower factor L.
    return white
      ? project(p, q)
      : project(sx * p, sy * (rho * p + Math.sqrt(1 - rho * rho) * q))
  })
  const controls = [
    ["x 차이", x, setX, -0.8, 0.8, 0.1, " m"],
    ["y 차이", y, setY, -0.8, 0.8, 0.1, " m"],
    ["상관계수", rho, setRho, -0.8, 0.8, 0.4, ""],
    ["표준편차 배율", scale, setScale, 0.5, 2, 0.5, "배"],
  ] as const

  return (
    <section className="mahal not-prose" aria-label="마할라노비스 거리 실습">
      <div className="bar">
        {([0.2, -0.2] as const).map((dy, i) => (
          <button
            key={dy}
            type="button"
            aria-pressed={x === 0.4 && y === dy}
            onClick={() => {
              setX(0.4)
              setY(dy)
            }}
          >
            관측 {i === 0 ? "A" : "B"}
          </button>
        ))}
        <button
          type="button"
          className="reset"
          onClick={() => {
            setX(0.4)
            setY(0.2)
            setRho(0.8)
            setScale(1)
            setWhite(false)
          }}
        >
          초기화
        </button>
      </div>
      <div className="lab">
        <div className="plot">
          <svg
            viewBox="0 0 392 364"
            role="img"
            aria-label={`${white ? "백색화한 좌표" : "예측과의 차이"} (${a.toFixed(3)}, ${b.toFixed(3)})가 파란색 95% ${white ? "원" : "타원"} ${inside ? "안" : "밖"}에 있습니다.`}
          >
            {ticks.map((i) => (
              <g
                key={i}
                stroke={i === 0 ? "var(--study-line)" : "var(--study-grid)"}
              >
                <line x1={196 + 48 * i} x2={196 + 48 * i} y1="24" y2="312" />
                <line x1="52" x2="340" y1={168 + 48 * i} y2={168 + 48 * i} />
              </g>
            ))}
            <g fill="var(--study-muted)" fontSize="17" textAnchor="middle">
              {[-2, 0, 2].map((i) => (
                <g key={i}>
                  <text x={196 + 48 * i} y="338">
                    {Number((i * tick).toFixed(1))}
                  </text>
                  <text textAnchor="end" x="45" y={174 - 48 * i}>
                    {Number((i * tick).toFixed(1))}
                  </text>
                </g>
              ))}
              <text x="387" textAnchor="end" y="358">
                {white ? "u" : "x (m)"}
              </text>
              <text x="5" textAnchor="start" y="18">
                {white ? "v" : "y (m)"}
              </text>
            </g>
            <polygon
              points={svgPoints(contour)}
              stroke="var(--study-blue)"
              strokeWidth="3"
              fill="var(--study-blue)"
              fillOpacity="0.17"
            />
            <line
              {...svgLine(origin, point)}
              stroke="var(--study-orange)"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
            <circle {...svgCircle(origin, 4)} fill="var(--study-ink)" />
            <circle
              {...svgCircle(point, 8)}
              stroke="var(--study-bg)"
              strokeWidth="2"
              fill="var(--study-orange)"
            />
            <g fontSize="17" fill="var(--study-muted)">
              <line
                x1="156"
                y1="12"
                x2="181"
                y2="12"
                stroke="var(--study-blue)"
                strokeWidth="3"
              />
              <text x="188" y="18">
                95% 경계
              </text>
              <circle cx="294" cy="12" r="6" fill="var(--study-orange)" />
              <text x="307" y="18">
                관측 차이
              </text>
            </g>
          </svg>
          <div className="bar">
            <button
              type="button"
              aria-pressed={!white}
              onClick={() => setWhite(false)}
            >
              측정 공간
            </button>
            <button
              type="button"
              aria-pressed={white}
              onClick={() => setWhite(true)}
            >
              백색화 후
            </button>
          </div>
        </div>
        <div className="controls">
          {controls.map(([name, value, set, min, max, step, suffix]) => (
            <label key={name}>
              {name}{" "}
              <b>
                {value.toFixed(1)}
                {suffix}
              </b>
              <input
                type="range"
                aria-label={name}
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => set(e.currentTarget.valueAsNumber)}
              />
            </label>
          ))}
          <div>
            σx = {sx.toFixed(2)} m · σy = {sy.toFixed(2)} m
          </div>
          <div>
            (u, v) = ({u.toFixed(3)}, {v.toFixed(3)})
          </div>
        </div>
      </div>
      <div className="readout" aria-live="polite" aria-atomic="true">
        <span>직선거리 {euclidean.toFixed(4)} m</span>{" "}
        <span>마할라노비스 거리 d = {distance.toFixed(4)}</span>
        <strong className={inside ? "keep" : "exclude"}>
          d² = {squared.toFixed(4)} {inside ? "≤" : ">"} {gate95.toFixed(4)} ·{" "}
          {inside ? "후보 유지" : "후보 제외"}
        </strong>
      </div>
      <ModelToggle>
        <Surface x={x} y={y} rho={rho} scale={scale} />
      </ModelToggle>
      <style jsx>{`
        .mahal {
          margin: 1.25rem 0;
          padding: clamp(0.5rem, 2vw, 1rem);
          background: var(--study-panel);
          color: var(--study-ink);
          border: 1px solid var(--study-border);
          border-radius: 1rem;
          font-size: 0.95rem;
          font-variant-numeric: tabular-nums;
          line-height: 1.55;
          word-break: keep-all;
        }
        .lab {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 16rem), 1fr)
          );
          gap: 1rem;
          margin: 0.875rem 0;
          align-items: center;
        }
        .bar {
          display: flex;
          gap: 0.4rem;
          flex-wrap: wrap;
        }
        button {
          cursor: pointer;
          font: inherit;
          font-weight: 600;
          line-height: 1.3;
          color: var(--study-blue);
          border: 1px solid var(--study-border);
          border-radius: 0.6rem;
          padding: 0.6rem;
          background: var(--study-bg);
        }
        button:hover {
          background: var(--study-blue-soft);
        }
        button[aria-pressed="true"] {
          background: var(--study-blue);
          border-color: var(--study-blue);
          color: var(--study-on-accent);
        }
        button.reset {
          margin-left: auto;
        }
        .plot {
          background: var(--study-bg);
          border-radius: 0.75rem;
          padding: 0.5rem 0 0.75rem;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 25rem;
          margin: auto;
        }
        .plot .bar {
          justify-content: center;
        }
        .controls {
          padding: 0 0.375rem;
        }
        label {
          display: block;
          font-weight: 600;
          margin-bottom: 0.65rem;
        }
        b {
          float: right;
          color: var(--study-blue);
        }
        input {
          width: 100%;
          display: block;
          margin: 0;
          min-height: 2rem;
          accent-color: var(--study-blue);
          cursor: pointer;
        }
        .readout {
          background: var(--study-bg);
          padding: 0.75rem;
          border-radius: 0.75rem;
        }
        span {
          display: inline-block;
          margin-right: 0.75rem;
        }
        strong {
          display: block;
          font-size: 1.05rem;
          margin-top: 0.25rem;
        }
        .keep {
          color: var(--study-cyan);
        }
        .exclude {
          color: var(--study-orange);
        }
      `}</style>
    </section>
  )
}
