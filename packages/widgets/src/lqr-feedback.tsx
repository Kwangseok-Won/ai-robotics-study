"use client"

import { useId, useState } from "react"
import { jointFeedback } from "@workspace/kinematics/lqr-mpc"
import { svgNum } from "./svg-number"

function signed(value: number) {
  if (value === 0) return "0"
  return value > 0 ? `+${value}` : `−${-value}`
}

const angle = (value: number) => `${signed(value)}°`

// Keep the same scale for all settings so the size of a disturbance is visible.
const y = (error: number) => svgNum(105 - 15 * error)

export function LqrFeedback() {
  const id = useId()
  const [d, setD] = useState(0)
  const [sigma, setSigma] = useState(1)
  const [index, setIndex] = useState(1)
  const { first, planned, feedbackMean, fixedMean, cases } = jointFeedback(
    d,
    sigma
  )
  const { x1, second, feedbackEnd, fixedEnd, feedbackCost, fixedCost } =
    cases[sigma === 0 ? 0 : index]!
  const controls = [
    {
      title: "미리 아는 밀림 d",
      options: [-2, 0, 2].map((value) => [value, angle(value)] as const),
      current: d,
      set: setD,
    },
    {
      title: "외란의 크기 σ",
      options: [0, 1, 2].map((value) => [value, `${value}°`] as const),
      current: sigma,
      set: setSigma,
    },
    {
      title: "이번 외란 (w₀, w₁) · 단위 °",
      options: cases.map(
        ({ w0, w1 }, i) => [i, `${signed(w0)}, ${signed(w1)}`] as const
      ),
      current: index,
      set: setIndex,
    },
  ]
  const rows = [
    ["두 번째 입력", angle(second), angle(planned)],
    ["끝 오차", angle(feedbackEnd), angle(fixedEnd)],
    ["이번 비용", feedbackCost, fixedCost],
    ["평균 비용", feedbackMean, fixedMean],
  ] as const

  return (
    <figure className="feedback" aria-label="외란과 피드백 비교 실습">
      <figcaption>한 번 움직인 뒤 입력을 다시 정하면 어떨까요?</figcaption>
      <div className="controls">
        {controls.map(({ title, options, current, set }, group) =>
          group === 2 && sigma === 0 ? null : (
            <fieldset key={title}>
              <legend>{title}</legend>
              <div className="options">
                {options.map(([value, label]) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name={`${id}-${group}`}
                      value={value}
                      checked={value === current}
                      onChange={() => set(value)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="current">
          <strong>첫 입력 {angle(first)}</strong>
          <span>한 구간 뒤 오차 {angle(x1)}</span>
        </div>
        <svg
          viewBox="0 0 320 193"
          role="img"
          aria-label={`처음 오차 4°, 한 구간 뒤 ${angle(x1)}. 두 구간 뒤 피드백(실선)은 ${angle(feedbackEnd)}, 계획 유지(점선)는 ${angle(fixedEnd)}입니다.`}
        >
          {[6, 4, 2, 0, -2, -4].map((level) => (
            <g key={level}>
              <line
                x1="38"
                x2="307"
                y1={y(level)}
                y2={y(level)}
                className={level === 0 ? "zero" : "grid"}
              />
              <text x="30" y={y(level) + 5} textAnchor="end">
                {level}°
              </text>
            </g>
          ))}
          {[52, 172, 292].map((x, k) => (
            <g key={k}>
              <line x1={x} x2={x} y1="15" y2="165" className="grid" />
              <text x={x} y="185" textAnchor="middle">
                k = {k}
              </text>
            </g>
          ))}
          <line x1="52" x2="172" y1={y(4)} y2={y(x1)} />
          <line
            x1="172"
            x2="292"
            y1={y(x1)}
            y2={y(feedbackEnd)}
            className="updated"
          />
          <line
            x1="172"
            x2="292"
            y1={y(x1)}
            y2={y(fixedEnd)}
            className="fixed"
            strokeDasharray="7 5"
          />
          <circle cx="52" cy={y(4)} r="4" />
          <circle cx="172" cy={y(x1)} r="4" />
          <rect
            x="288"
            y={y(fixedEnd) - 4}
            width="8"
            height="8"
            className="fixed"
          />
          <circle cx="292" cy={y(feedbackEnd)} r="3" className="updated" />
        </svg>
        <table aria-label="선택한 외란에서의 결과와 전체 평균">
          <thead>
            <tr>
              <th scope="col">구분</th>
              <th scope="col" className="updated">
                ● 피드백
              </th>
              <th scope="col" className="fixed">
                □ 계획 유지
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, updated, fixed]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{updated}</td>
                <td>{fixed}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          {sigma === 0
            ? "외란이 없어 두 경로가 겹칩니다. 두 방법의 비용도 같습니다."
            : `${feedbackCost < fixedCost ? "이번에는 피드백을 쓰면" : "이번에는 계획을 유지하면"} 비용이 더 작습니다. 네 경우를 평균하면 피드백을 쓸 때 비용이 ${fixedMean - feedbackMean}만큼 작습니다.`}
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          setD(0)
          setSigma(1)
          setIndex(1)
        }}
      >
        기본값으로
      </button>
      <style jsx>{`
        .feedback {
          --ink: #076960;
          --ref: #97401c;
          --line: color-mix(in srgb, currentColor 20%, transparent);
          --tint: color-mix(in srgb, var(--ink) 9%, transparent);
          margin: 1.25rem 0;
          padding: clamp(10px, 2vw, 20px);
          border: 1px solid var(--line);
          border-radius: 14px;
          font-size: 0.94rem;
          font-variant-numeric: tabular-nums;
          line-height: 1.5;
        }
        :global(.dark) .feedback,
        :global([data-theme="dark"]) .feedback {
          --ink: #60ddcb;
          --ref: #ffb783;
        }
        figcaption {
          font-size: 1.06rem;
          font-weight: 700;
        }
        .controls {
          display: flex;
          flex-wrap: wrap;
          gap: 12px 20px;
          margin: 14px 0;
        }
        fieldset {
          flex: 1 1 13rem;
          min-width: 0;
          padding: 0;
          margin: 0;
          border: 0;
        }
        fieldset:nth-child(3) {
          flex-basis: 100%;
        }
        legend {
          padding: 0 0 5px;
          font-weight: 600;
        }
        .options {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
        }
        label {
          position: relative;
          flex: 1 1 3.4rem;
        }
        label span,
        button {
          display: grid;
          place-items: center;
          min-height: 40px;
          border: 1px solid var(--line);
          border-radius: 7px;
          cursor: pointer;
        }
        input {
          position: absolute;
          margin: 0;
          inset: 0;
          width: 100%;
          height: 100%;
          opacity: 0;
          cursor: pointer;
        }
        input:checked + span {
          color: var(--ink);
          border-color: var(--ink);
          background: var(--tint);
          font-weight: 700;
        }
        input:focus-visible + span,
        button:focus-visible {
          outline: 2px solid var(--ink);
          outline-offset: 2px;
        }
        .current {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 4px 16px;
          border-radius: 8px;
          padding: 8px;
          background: var(--tint);
        }
        svg {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 10px auto;
        }
        line,
        rect {
          fill: none;
          stroke: currentColor;
          stroke-width: 2.5;
        }
        .grid,
        .zero {
          stroke-width: 1;
          stroke: var(--line);
        }
        .zero {
          stroke: currentColor;
        }
        circle,
        text {
          fill: currentColor;
          font-size: 14px;
        }
        .updated {
          color: var(--ink);
        }
        .fixed {
          color: var(--ref);
        }
        .feedback table {
          display: table;
          width: 100%;
          border-collapse: collapse;
          margin: 10px 0;
          font-size: 0.9rem;
        }
        th,
        td {
          padding: 5px 2px;
          text-align: center;
          border: 0;
          border-bottom: 1px solid var(--line);
        }
        tbody tr:last-child {
          background: var(--tint);
          font-weight: 700;
        }
        p {
          margin: 12px 0;
          font-size: 0.9rem;
        }
        button {
          padding: 6px 12px;
          background: transparent;
          font: inherit;
          color: inherit;
        }
        button:hover,
        label:hover span {
          border-color: currentColor;
        }
      `}</style>
    </figure>
  )
}
