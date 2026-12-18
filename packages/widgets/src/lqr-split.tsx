"use client"

import { useId, useState } from "react"
import { jointSplit } from "@workspace/kinematics/lqr-mpc"
import { svgNum } from "./svg-number"

// Use the same scale on both axes so the effort contour stays circular.
const unit = 71
const col = (a: number) => svgNum(190 + unit * a)
const row = (b: number) => svgNum(128 - unit * b)
const angle = (value: number) => value.toFixed(1).replace("-", "−") + "°"

export function LqrSplit() {
  const group = useId()
  const [effortOnly, setEffortOnly] = useState(true)
  const { a, b, effort, cost, center, radiusA, radiusB } =
    jointSplit(effortOnly)
  const contour = effortOnly ? "원" : "타원"

  return (
    <figure className="split" aria-label="두 구간의 최적 입력 비교">
      <figcaption>두 번 움직여 2°를 되돌리려면?</figcaption>
      <fieldset>
        <legend>최소화할 값</legend>
        <div className="choices">
          {[true, false].map((value) => (
            <label key={String(value)}>
              <input
                type="radio"
                name={group}
                checked={effortOnly === value}
                onChange={() => setEffortOnly(value)}
              />
              {value ? "입력 제곱합" : "전체 비용"}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="comparison">
        <svg
          viewBox="0 0 320 320"
          role="img"
          aria-label={`가로축은 지금 입력 a, 세로축은 다음 입력 b입니다. 끝 오차가 0°인 점선 a + b = −2와 ${contour}의 접점은 (${angle(a)}, ${angle(b)})입니다.`}
        >
          {[-2, -1, 0, 1].map((t) => (
            <g key={t}>
              <path
                className={t === 0 ? "axes" : "grid"}
                d={`M${col(t)} 20V282M32 ${row(t)}H307`}
              />
              <text x={col(t)} y="298" textAnchor="middle">
                {t}
              </text>
              <text x="26" y={svgNum(row(t) + 5)} textAnchor="end">
                {t}
              </text>
            </g>
          ))}
          <text x="4" y="15">
            다음 입력 b (°)
          </text>
          <text x="307" y="317" textAnchor="end">
            지금 입력 a (°)
          </text>
          <ellipse
            cx={col(center)}
            cy={row(0)}
            rx={svgNum(unit * radiusA)}
            ry={svgNum(unit * radiusB)}
          />
          <line x1={col(-2)} y1={row(0)} x2={col(0)} y2={row(-2)} />
          <text className="constraint" x="44" y="246">
            a + b = −2
          </text>
          <path
            className="guides"
            d={`M${col(a)} ${row(0)}V${row(b)}H${col(0)}`}
          />
          <circle cx={col(a)} cy={row(b)} r="6" />
        </svg>
        <div className="result" aria-live="polite" aria-atomic="true">
          <dl>
            <div>
              <dt>지금 입력 a</dt>
              <dd>{angle(a)}</dd>
            </div>
            <div>
              <dt>다음 입력 b</dt>
              <dd>{angle(b)}</dd>
            </div>
            <div>
              <dt>입력 제곱합</dt>
              <dd>
                {effort.toFixed(2)} {effortOnly && <small>최소</small>}
              </dd>
            </div>
            <div>
              <dt>전체 비용</dt>
              <dd>
                {cost.toFixed(2)} {!effortOnly && <small>최소</small>}
              </dd>
            </div>
          </dl>
          <p>
            {effortOnly
              ? "원과 점선의 접점에서는 두 입력이 같습니다."
              : "타원과 점선의 접점에서는 첫 구간에 더 많이 움직여 중간 오차를 줄입니다."}
          </p>
        </div>
      </div>
      <style jsx>{`
        .split {
          --ink: #076960;
          --line: #a94317;
          --stroke: color-mix(in srgb, currentColor 18%, transparent);
          border: 1px solid var(--stroke);
          border-radius: 14px;
          padding: clamp(10px, 2vw, 18px);
          margin: 1.25rem 0;
          line-height: 1.55;
          font-size: 0.94rem;
          font-variant-numeric: tabular-nums;
        }
        :global(.dark) .split,
        :global([data-theme="dark"]) .split {
          --ink: #60ddcb;
          --line: #ffb187;
        }
        figcaption {
          font-size: 1.06rem;
          font-weight: 700;
        }
        fieldset {
          border: 0;
          min-width: 0;
          margin: 10px 0;
          padding: 0;
        }
        legend {
          font-weight: 600;
          padding: 0;
        }
        .choices,
        label {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .choices {
          flex-wrap: wrap;
          gap: 0 18px;
        }
        label {
          cursor: pointer;
          min-height: 44px;
        }
        input {
          margin: 0;
          accent-color: var(--ink);
        }
        .comparison {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 16rem), 1fr)
          );
          align-items: center;
          gap: 16px;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 22rem;
          height: auto;
          margin: auto;
        }
        text {
          font-size: 15px;
          fill: currentColor;
        }
        .grid {
          stroke: var(--stroke);
        }
        .axes,
        .guides {
          fill: none;
          stroke: currentColor;
          stroke-opacity: 0.55;
        }
        .guides {
          stroke-dasharray: 2 3;
          stroke-width: 1.5;
        }
        ellipse {
          stroke: var(--ink);
          stroke-width: 2;
          fill: color-mix(in srgb, var(--ink) 9%, transparent);
        }
        line {
          stroke: var(--line);
          stroke-dasharray: 7 4;
          stroke-width: 2.5;
        }
        .constraint {
          fill: var(--line);
          font-weight: 700;
        }
        circle {
          fill: var(--ink);
          stroke: currentColor;
          stroke-width: 1.5;
        }
        .result {
          border-radius: 10px;
          background: color-mix(in srgb, var(--ink) 8%, transparent);
          padding: 12px;
        }
        dl {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          text-align: center;
          gap: 12px 4px;
          margin: 0;
        }
        dt {
          font-weight: 400;
        }
        dd {
          margin: 0;
          font-weight: 700;
          font-size: 1.1rem;
          color: var(--ink);
        }
        small {
          font-size: 0.8rem;
        }
        p {
          border-top: 1px solid var(--stroke);
          padding-top: 10px;
          margin: 10px 0 0;
          word-break: keep-all;
          text-wrap: balance;
        }
      `}</style>
    </figure>
  )
}
