"use client"

import { useId, useState } from "react"
import { jointLimitTrial, jointMoveLimits } from "@workspace/kinematics/lqr-mpc"
import { svgNum } from "./svg-number"

type Limit = (typeof jointMoveLimits)[number]
const angle = (x: number) => x.toFixed(2) + "°"
const ticks = [-3, -2, -1, 0, 1, 2, 3]
const col = (a: number) => svgNum(166 + 33 * a)
const row = (b: number) => svgNum(135 - 33 * b)

export function MpcLimits() {
  const id = useId()
  const [limit, setLimit] = useState<Limit>(2)
  const [exact, setExact] = useState(true)
  const [disturbed, setDisturbed] = useState(false)
  const [executed, setExecuted] = useState(false)
  const { initial, measured, revised } = jointLimitTrial(
    limit,
    exact,
    disturbed ? 3 : 0
  )
  const after = executed && initial !== null && measured !== null
  const solution = after ? revised : initial
  const x = after ? measured : 4
  const description = solution
    ? `지금 입력 ${angle(solution.first)}, 다음 입력 ${angle(solution.second)}, 끝 오차 ${angle(solution.end)}`
    : `두 구간에 최대 ${2 * limit}°까지 되돌릴 수 있어 ${angle(x - 2 * limit)} 이상 남습니다.`

  return (
    <figure className="limits" aria-label="MPC 입력 제한과 끝 조건 실습">
      <figcaption>두 번 움직여 목표에 닿을 수 있을까요?</figcaption>
      <fieldset>
        <legend>한 구간의 이동 한도 U</legend>
        <div className="options">
          {jointMoveLimits.map((u) => (
            <label key={u}>
              <input
                type="radio"
                name={id + "-limit"}
                checked={limit === u}
                onChange={() => {
                  setLimit(u)
                  setExecuted(false)
                }}
              />
              {u}°
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>두 구간 뒤의 조건</legend>
        <div className="options">
          {[true, false].map((value) => (
            <label key={String(value)}>
              <input
                type="radio"
                name={id + "-end"}
                checked={exact === value}
                onChange={() => {
                  setExact(value)
                  setExecuted(false)
                }}
              />
              {value ? "끝 오차 0° 필수" : "끝 오차에 비용 부과"}
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        <input
          type="checkbox"
          checked={disturbed}
          onChange={(e) => {
            setDisturbed(e.target.checked)
            setExecuted(false)
          }}
        />
        첫 구간이 끝날 때 오차에 3° 더하기
      </label>
      <div className="summary" aria-live="polite" aria-atomic="true">
        <strong>
          {after ? "다시 세운 계획" : "처음 계획"} · 현재 오차 {angle(x)}
        </strong>
        {after && (
          <div>
            직전 예측 {angle(initial.next)} · 원래 계획한 두 번째 입력{" "}
            {angle(initial.second)}
          </div>
        )}
        {solution ? (
          <dl>
            <div>
              <dt>지금 입력 a</dt>
              <dd>{angle(solution.first)}</dd>
            </div>
            <div>
              <dt>다음 입력 b</dt>
              <dd>{angle(solution.second)}</dd>
            </div>
            <div>
              <dt>끝 오차</dt>
              <dd>{angle(solution.end)}</dd>
            </div>
          </dl>
        ) : (
          <p>
            <b>계획 불가능</b> · {description}
          </p>
        )}
      </div>
      <svg
        viewBox="0 0 332 285"
        role="img"
        aria-label={`두 입력의 범위는 각각 −${limit}°부터 ${limit}°까지입니다. 끝 오차가 0이 되는 직선은 a + b = −${x.toFixed(2)}입니다. ${description}`}
      >
        <rect
          x={col(-limit)}
          y={row(limit)}
          width={66 * limit}
          height={66 * limit}
          className="box"
        />
        {ticks.map((t) => (
          <g key={t}>
            <path
              d={`M${col(t)} ${row(-3.5)}V${row(3.5)}M${col(-3.5)} ${row(t)}H${col(3.5)}`}
              className={t === 0 ? "axis" : "grid"}
            />
            <text x={col(t)} y={265} textAnchor="middle">
              {t}
            </text>
            <text x={39} y={row(t) + 4} textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        <text x={10} y={13}>
          다음 입력 b (°)
        </text>
        <text x={166} y={282} textAnchor="middle">
          지금 입력 a (°)
        </text>
        {/* At both steps 0 <= x <= 6, so the target line crosses the left and bottom edges. */}
        <line
          x1={col(-3.5)}
          y1={row(3.5 - x)}
          x2={col(3.5 - x)}
          y2={row(-3.5)}
          className="target"
        />
        {solution && (
          <circle
            cx={col(solution.first)}
            cy={row(solution.second)}
            r={6}
            className="optimum"
          />
        )}
      </svg>
      <div className="legend">
        <span>
          <i className="area" />
          입력 한도
        </span>
        <span>
          <i className="line" />끝 오차 0°
        </span>
        {solution && (
          <span>
            <i className="dot" />
            선택한 계획
          </span>
        )}
      </div>
      <div className="actions">
        <button
          type="button"
          disabled={!initial}
          onClick={() => setExecuted(!executed)}
        >
          {after ? "처음 계획 보기" : "한 구간 실행"}
        </button>
        <button
          type="button"
          onClick={() => {
            setLimit(2)
            setExact(true)
            setDisturbed(false)
            setExecuted(false)
          }}
        >
          기본값으로
        </button>
      </div>
      <style jsx>{`
        .limits {
          --blue: #15669d;
          --orange: #a94317;
          --point: #06705b;
          --stroke: color-mix(in srgb, currentColor 21%, transparent);
          border: 1px solid var(--stroke);
          border-radius: 14px;
          padding: clamp(10px, 2vw, 18px);
          max-width: 36rem;
          margin: 1.25rem auto;
          line-height: 1.55;
          font-size: 0.94rem;
          font-variant-numeric: tabular-nums;
        }
        :global(.dark) .limits,
        :global([data-theme="dark"]) .limits {
          --blue: #84cfff;
          --orange: #ffb187;
          --point: #64e9bf;
        }
        figcaption {
          font-size: 1.06rem;
          font-weight: 700;
        }
        fieldset {
          border: 0;
          margin: 12px 0 0;
          padding: 0;
          min-width: 0;
        }
        legend {
          font-weight: 600;
          padding: 0;
        }
        .options,
        .legend,
        .actions {
          display: flex;
          align-items: center;
          gap: 0 15px;
          flex-wrap: wrap;
        }
        label {
          display: flex;
          align-items: center;
          gap: 6px;
          min-height: 40px;
          min-width: 3.5rem;
          cursor: pointer;
        }
        input {
          accent-color: var(--blue);
          margin: 0;
        }
        .summary {
          background: color-mix(in srgb, var(--blue) 9%, transparent);
          border-radius: 10px;
          margin: 10px 0 15px;
          padding: 10px;
        }
        .summary strong {
          color: var(--blue);
        }
        .summary div,
        .summary p {
          font-size: 0.88rem;
        }
        .summary p {
          margin: 5px 0 0;
        }
        b {
          color: var(--orange);
        }
        dl {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          text-align: center;
          margin: 10px 0 0;
        }
        dl div + div {
          border-left: 1px solid var(--stroke);
        }
        dt {
          font-weight: 400;
        }
        dd {
          margin: 0;
          font-size: 1.03rem;
          font-weight: 700;
          color: var(--point);
        }
        svg {
          display: block;
          width: 100%;
          max-width: 25rem;
          height: auto;
          margin: auto;
        }
        text {
          fill: currentColor;
          font-size: 13px;
        }
        .box {
          fill: color-mix(in srgb, var(--blue) 14%, transparent);
          stroke: var(--blue);
          stroke-width: 2;
        }
        .grid,
        .axis {
          stroke: currentColor;
          opacity: 0.14;
        }
        .axis {
          opacity: 0.55;
        }
        .target {
          stroke: var(--orange);
          stroke-width: 2.4;
          stroke-dasharray: 6 4;
        }
        .optimum {
          fill: var(--point);
          stroke: white;
          stroke-width: 1.5;
        }
        .legend {
          justify-content: center;
          gap: 5px 12px;
          margin: 10px 0 16px;
          font-size: 0.86rem;
        }
        .legend span {
          display: flex;
          align-items: center;
          gap: 5px;
        }
        .area {
          width: 14px;
          height: 14px;
          border: 2px solid var(--blue);
          background: color-mix(in srgb, var(--blue) 14%, transparent);
        }
        .line {
          width: 19px;
          border-top: 2px dashed var(--orange);
        }
        .dot {
          width: 11px;
          height: 11px;
          border-radius: 50%;
          background: var(--point);
        }
        button {
          font: inherit;
          color: inherit;
          border: 1px solid var(--stroke);
          border-radius: 7px;
          background: transparent;
          cursor: pointer;
          padding: 7px 12px;
          min-height: 40px;
        }
        button:hover {
          border-color: var(--blue);
        }
        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        input:focus-visible,
        button:focus-visible {
          outline: 2px solid var(--blue);
          outline-offset: 2px;
        }
      `}</style>
    </figure>
  )
}
