"use client"

import { useMemo, useState } from "react"
import {
  cartLqr,
  type CartStart,
  type CartWeight,
} from "@workspace/kinematics/cart-lqr"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const timeX = (seconds: number) => 44 + 14 * seconds
const plots = [
  { label: "위치 p (m)", column: 0, zero: 88, scale: 100, high: 0.6 },
  { label: "기울기 θ (rad)", column: 2, zero: 178, scale: 530, high: 0.1 },
] as const

function trajectory(r: CartWeight, start: CartStart) {
  const { frames, peak } = cartLqr(r, start)
  const curves = plots.map(({ column, zero, scale }) =>
    svgPoints(
      frames.map(({ time, state }) => [
        timeX(time),
        zero - scale * state[column],
      ])
    )
  )
  return { frames, peak, curves }
}

// Don't display a negative zero near equilibrium.
function fixed(value: number, digits: number) {
  const text = value.toFixed(digits)
  return Number(text) === 0 ? (0).toFixed(digits) : text
}

export function CartLqr() {
  const [start, setStart] = useState<CartStart>("angle")
  const [weight, setWeight] = useState<CartWeight>(0.1)
  const [index, setIndex] = useState(0)
  const designs = useMemo(
    () => ({
      0.1: trajectory(0.1, start),
      0.01: trajectory(0.01, start),
    }),
    [start]
  )
  const other = weight === 0.1 ? 0.01 : 0.1
  const { frames, peak, curves } = designs[weight]
  const { time, state, input, tip } = frames[index]!
  const top = frames[peak]!
  const x = 43 + state[0] * 400
  const end = [x + 95 * tip[0], 104 - 95 * tip[1]] as const
  const seconds = `${time.toFixed(2)}초`

  return (
    <figure className="cart" aria-label="도립진자와 연속시간 LQR 실습">
      <figcaption>
        수레를 얼마나 멀리 보내야 막대를 세울 수 있을까요?
      </figcaption>
      <div className="choices">
        <fieldset>
          <legend>처음 막대의 상태</legend>
          <div className="cart-actions">
            <button
              type="button"
              aria-pressed={start === "angle"}
              onClick={() => setStart("angle")}
            >
              기울기 0.1 rad
            </button>
            <button
              type="button"
              aria-pressed={start === "rate"}
              onClick={() => setStart("rate")}
            >
              각속도 0.1 rad/s
            </button>
          </div>
        </fieldset>
        <fieldset>
          <legend>입력 가중치 R</legend>
          <div className="cart-actions">
            {([0.1, 0.01] as const).map((r) => (
              <button
                type="button"
                key={r}
                aria-pressed={weight === r}
                onClick={() => setWeight(r)}
              >
                {r}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="summary" aria-live="polite">
        <span>
          첫 입력 <b>{fixed(frames[0]!.input, 3)}</b>
        </span>
        <span>
          최대 위치 <b>{fixed(top.state[0], 5)} m</b> ({top.time.toFixed(2)}초)
        </span>
      </div>
      <div className="views">
        <div>
          <svg
            viewBox="0 0 350 153"
            role="img"
            aria-label={`${seconds}, 수레 위치 ${fixed(state[0], 3)} m, 기울기 ${fixed(state[2], 4)} rad`}
          >
            <line x1="8" x2="342" y1="130" y2="130" stroke="currentColor" />
            {[0, 0.2, 0.4, 0.6].map((p) => (
              <g key={p}>
                <line
                  {...svgLine([43 + p * 400, 130], [43 + p * 400, 136])}
                  stroke="currentColor"
                />
                <text x={svgNum(43 + p * 400)} y="150" textAnchor="middle">
                  {p} m
                </text>
              </g>
            ))}
            <line
              x1="43"
              x2="43"
              y1="12"
              y2="129"
              stroke="currentColor"
              strokeDasharray="2 4"
              opacity="0.35"
            />
            <text x="6" y="23">
              목표
            </text>
            <line
              {...svgLine([x, 6], [x, 104])}
              stroke="currentColor"
              strokeDasharray="4 3"
            />
            <rect
              x={svgNum(x - 28)}
              y="102"
              width="56"
              height="17"
              rx="4"
              fill="var(--active)"
            />
            {[-17, 17].map((d) => (
              <circle
                key={d}
                {...svgCircle([x + d, 123], 6)}
                fill="currentColor"
              />
            ))}
            <line
              {...svgLine([x, 104], end)}
              stroke="var(--accent)"
              strokeWidth="4"
            />
            <circle {...svgCircle(end, 6)} fill="var(--accent)" />
            <circle {...svgCircle([x, 104], 4)} fill="currentColor" />
          </svg>
          <div className="readings">
            <span>p {fixed(state[0], 3)} m</span>
            <span>θ {fixed(state[2], 4)} rad</span>
            <span>u {fixed(input, 3)}</span>
          </div>
        </div>
        <div>
          <div className="legend">
            <b>실선 R = {weight}</b>
            <span>점선 R = {other}</span>
          </div>
          <svg
            viewBox="0 0 350 222"
            role="img"
            aria-label={`입력 가중치별 수레 위치와 기울기. 세로선은 ${seconds}입니다.`}
          >
            {plots.map(({ label, column, zero, scale, high }, i) => (
              <g key={column}>
                <text x="43" y={i === 0 ? 14 : 112}>
                  {label}
                </text>
                {[0, high].map((tick) => (
                  <g key={tick}>
                    <line
                      x1="44"
                      x2="324"
                      y1={svgNum(zero - tick * scale)}
                      y2={svgNum(zero - tick * scale)}
                      stroke="currentColor"
                      opacity="0.25"
                    />
                    <text
                      x="37"
                      y={svgNum(zero - tick * scale + 4)}
                      textAnchor="end"
                    >
                      {tick}
                    </text>
                  </g>
                ))}
                <polyline
                  points={designs[other].curves[i]}
                  stroke="var(--accent)"
                  fill="none"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <polyline
                  points={curves[i]}
                  stroke="var(--active)"
                  fill="none"
                  strokeWidth="2.5"
                />
                <circle
                  {...svgCircle([timeX(time), zero - scale * state[column]], 4)}
                  fill="var(--active)"
                />
              </g>
            ))}
            <line
              {...svgLine([timeX(time), 20], [timeX(time), 202])}
              stroke="currentColor"
              opacity="0.55"
            />
            {[0, 5, 10, 15, 20].map((t) => (
              <text key={t} x={timeX(t)} y="218" textAnchor="middle">
                {t}초
              </text>
            ))}
          </svg>
        </div>
      </div>
      <label>
        시간 <b>{seconds}</b>
        <input
          type="range"
          min={0}
          max={frames.length - 1}
          step={1}
          value={index}
          aria-valuetext={seconds}
          onChange={(event) => setIndex(event.currentTarget.valueAsNumber)}
        />
      </label>
      <div className="cart-actions">
        <button type="button" onClick={() => setIndex(0)}>
          0초
        </button>
        <button type="button" onClick={() => setIndex(10)}>
          0.50초
        </button>
        <button type="button" onClick={() => setIndex(peak)}>
          최대 위치로
        </button>
        <button
          type="button"
          onClick={() => {
            setWeight(0.1)
            setStart("angle")
            setIndex(0)
          }}
        >
          기본값으로
        </button>
      </div>
      <style jsx>{`
        .cart {
          --active: #076960;
          --accent: #a44317;
          --line: color-mix(in srgb, currentColor 22%, transparent);
          margin: 1.25rem 0;
          padding: clamp(10px, 2vw, 20px);
          border: 1px solid var(--line);
          border-radius: 14px;
          font-size: 0.94rem;
          font-variant-numeric: tabular-nums;
          line-height: 1.5;
        }
        :global(.dark) .cart,
        :global([data-theme="dark"]) .cart {
          --active: #60ddcb;
          --accent: #ffb783;
        }
        figcaption {
          font-size: 1.06rem;
          font-weight: 700;
        }
        .choices,
        .views,
        .cart-actions,
        .readings,
        .summary,
        .legend {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .choices,
        .views {
          align-items: center;
          margin: 14px 0;
          gap: 14px;
        }
        .views > div,
        fieldset {
          flex: 1 1 18rem;
          min-width: 0;
        }
        fieldset {
          margin: 0;
          border: 0;
          padding: 0;
        }
        fieldset + fieldset {
          flex-basis: 10rem;
        }
        legend {
          font-weight: 600;
          padding: 0 0 4px;
        }
        button {
          flex: 1 0 auto;
          min-height: 42px;
          padding: 4px 8px;
          color: inherit;
          border: 1px solid var(--line);
          background: transparent;
          border-radius: 7px;
          cursor: pointer;
          font: inherit;
        }
        button[aria-pressed="true"],
        button:hover,
        .summary {
          background: color-mix(in srgb, var(--active) 9%, transparent);
        }
        button[aria-pressed="true"] {
          border-color: var(--active);
          color: var(--active);
          font-weight: 700;
        }
        .summary {
          justify-content: space-between;
          padding: 9px;
          border-radius: 8px;
        }
        .legend,
        .readings {
          justify-content: center;
          gap: 4px 14px;
          margin-top: 6px;
          font-size: 0.88rem;
        }
        .legend span {
          color: var(--accent);
        }
        b {
          color: var(--active);
        }
        svg {
          width: 100%;
          display: block;
          margin: 6px auto;
          max-width: 460px;
        }
        text {
          fill: currentColor;
          font-size: 14px;
        }
        label {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 8px;
        }
        input {
          accent-color: var(--active);
          min-width: 0;
          flex: 1;
          height: 40px;
          margin: 0;
        }
      `}</style>
    </figure>
  )
}
