"use client"

import { useId, useState } from "react"
import { riccatiFlow } from "@workspace/kinematics/riccati"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

// Equal units on the axes keep the angle of the tangent meaningful.
const point = (s: number, y: number) => [32 + 88 * s, 196 - 88 * y] as const
const format = (value: number) => value.toFixed(3).replace("-", "−")
const initialValues = [0, 1, 2] as const

export function RiccatiFlow() {
  const group = useId()
  const [a, setA] = useState<0 | 1 | 2>(0)
  const [s, setS] = useState(1)
  const { y, slope, du, u } = riccatiFlow(a, s)
  const curve = Array.from({ length: 121 }, (_, i) => {
    const t = i / 40
    return point(t, riccatiFlow(a, t).y)
  })
  const reach = 0.55 / Math.hypot(1, slope)
  const tangent = (t: number) => point(t, y + slope * (t - s))

  return (
    <figure aria-label="Riccati 방정식의 해와 접선">
      <figcaption>처음 값에 따라 기울기가 어떻게 달라질까요?</figcaption>
      <div className="controls">
        <fieldset>
          <legend>초기값 y(0) = a</legend>
          {initialValues.map((value) => (
            <label key={value}>
              <input
                type="radio"
                name={group}
                value={value}
                checked={a === value}
                onChange={() => setA(value)}
              />
              {value}
            </label>
          ))}
        </fieldset>
        <label className="position">
          위치 s = {s.toFixed(1)}
          <input
            aria-label="위치 s"
            type="range"
            min="0"
            max="3"
            step="0.1"
            value={s}
            onChange={(event) => setS(event.currentTarget.valueAsNumber)}
          />
        </label>
      </div>
      <div className="plot">
        <div>
          <div className="key">
            <span className="solution">해 y(s)</span>
            <span className="tangent">접선</span>
            <span>y = 1</span>
          </div>
          <svg
            viewBox="0 -8 320 230"
            role="img"
            aria-label={`초기값 ${a}에서 출발한 해입니다. s가 ${s.toFixed(1)}일 때 y는 ${format(y)}, 접선의 기울기는 ${format(slope)}입니다.`}
          >
            {[0, 1, 2, 3].map((tick) => (
              <g key={tick}>
                <line {...svgLine(point(tick, 0), point(tick, 2))} />
                <text x={point(tick, 0)[0]} y="216" textAnchor="middle">
                  {tick}
                </text>
              </g>
            ))}
            {[0, 0.5, 1, 1.5, 2].map((tick) => (
              <g key={tick}>
                <line
                  {...svgLine(point(0, tick), point(3, tick))}
                  className={tick === 1 ? "equilibrium" : undefined}
                />
                <text x="24" y={point(0, tick)[1] + 5} textAnchor="end">
                  {tick}
                </text>
              </g>
            ))}
            <text x="28" y="6">
              y
            </text>
            <text x="309" y="201">
              s
            </text>
            <line className="guide" {...svgLine(point(s, 0), point(s, y))} />
            <polyline className="solution" points={svgPoints(curve)} />
            <line
              className="tangent"
              {...svgLine(
                tangent(Math.max(0, s - reach)),
                tangent(Math.min(3, s + reach))
              )}
            />
            <circle className="solution" {...svgCircle(point(s, y), 5)} />
          </svg>
        </div>
        <div className="values" aria-live="polite" aria-atomic="true">
          <dl>
            <div className="solution">
              <dt>해 y(s)</dt>
              <dd>{format(y)}</dd>
            </div>
            <div className="tangent">
              <dt>기울기 y′(s)</dt>
              <dd>{format(slope)}</dd>
            </div>
            <div>
              <dt>분자 u′(s)</dt>
              <dd>{format(du)}</dd>
            </div>
            <div>
              <dt>분모 u(s)</dt>
              <dd>{format(u)}</dd>
            </div>
          </dl>
          <p>
            {a === 1
              ? "y가 1이면 기울기가 0입니다. 해와 접선이 모두 가로 점선과 겹칩니다."
              : a === 0
                ? "기울기가 양수여서 y가 커집니다. 1에 가까워질수록 접선이 완만해집니다."
                : "기울기가 음수여서 y가 작아집니다. 1에 가까워질수록 접선이 완만해집니다."}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          setA(0)
          setS(1)
        }}
      >
        기본값으로
      </button>
      <style jsx>{`
        figure {
          --curve: #076960;
          --tangent: #ac4515;
          --rule: color-mix(in srgb, currentColor 18%, transparent);
          border: 1px solid var(--rule);
          border-radius: 14px;
          margin: 1.25rem 0;
          padding: clamp(10px, 2vw, 18px);
          font-size: 0.9375rem;
          font-variant-numeric: tabular-nums;
          line-height: 1.5;
          word-break: keep-all;
        }
        :global(.dark) figure,
        :global([data-theme="dark"]) figure {
          --curve: #60ddcb;
          --tangent: #ffb187;
        }
        figcaption {
          font-size: 1.05rem;
          font-weight: 700;
        }
        .controls,
        .plot {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 16rem), 1fr)
          );
          margin: 12px 0;
          gap: 12px;
          align-items: center;
        }
        fieldset {
          min-width: 0;
          padding: 0;
          margin: 0;
          border: 0;
        }
        legend,
        .position {
          padding: 0;
          font-weight: 600;
        }
        label {
          display: inline-flex;
          min-height: 44px;
          min-width: 3.5rem;
          gap: 6px;
          align-items: center;
          cursor: pointer;
        }
        input {
          accent-color: var(--curve);
          cursor: pointer;
          margin: 0;
        }
        .position {
          flex-direction: column;
          align-items: stretch;
          gap: 0;
        }
        input[type="range"] {
          width: 100%;
          height: 44px;
        }
        .key {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 4px 14px;
        }
        .solution {
          color: var(--curve);
        }
        .tangent {
          color: var(--tangent);
        }
        span::before {
          display: inline-block;
          content: "";
          width: 1.2rem;
          vertical-align: middle;
          margin-right: 5px;
          border-top: 3px dotted;
        }
        span.solution::before {
          border-top-style: solid;
        }
        span.tangent::before {
          border-top-style: dashed;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 25rem;
          height: auto;
          margin: 8px auto 0;
          fill: currentColor;
        }
        text {
          font-size: 16px;
        }
        line {
          stroke: var(--rule);
        }
        .equilibrium,
        .guide {
          stroke: currentColor;
          stroke-opacity: 0.65;
          stroke-dasharray: 2 4;
          stroke-width: 2;
        }
        .guide {
          stroke-width: 1.25;
        }
        polyline,
        line.tangent {
          fill: none;
          stroke: currentColor;
          stroke-width: 3;
        }
        line.tangent {
          stroke-dasharray: 8 5;
        }
        .values {
          padding: 12px;
          border-radius: 10px;
          background: color-mix(in srgb, var(--curve) 8%, transparent);
        }
        dl {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
          margin: 0;
          text-align: center;
        }
        dt {
          font-weight: 400;
        }
        dd {
          margin: 0;
          font-size: 1.1rem;
          font-weight: 700;
        }
        p {
          margin: 10px 0 0;
          padding-top: 10px;
          border-top: 1px solid var(--rule);
        }
        button {
          border-radius: 8px;
          border: 1px solid var(--rule);
          min-height: 44px;
          padding: 4px 12px;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
      `}</style>
    </figure>
  )
}
