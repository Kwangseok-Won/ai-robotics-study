"use client"

import { useState } from "react"
import panel from "./robot-digital-twin.module.css"
import { svgNum } from "./svg-number"

// Stellato et al. (2020), Table 7, MPC rows. Convert the printed seconds to
// milliseconds. Keep both reported ratios independent of the rounded times.
const mpc = {
  20: { ms: [7, 2, 4.021], iterations: [89.5, 32.75, 2.733] },
  40: { ms: [14, 5, 2.691], iterations: [29, 27.25, 1.064] },
  60: { ms: [35, 13, 2.673], iterations: [33.75, 33, 1.023] },
  80: { ms: [67, 22, 3.079], iterations: [32, 31.75, 1.008] },
} as const

type States = keyof typeof mpc

export function OsqpReuse({ initialStates = 80 }: { initialStates?: States }) {
  const [states, setStates] = useState(initialStates)
  const { ms, iterations } = mpc[states]
  return (
    <section
      data-osqp-reuse=""
      className={`${panel.root} not-prose`}
      aria-label="MPC 계산 결과 재사용 실험"
    >
      <strong>상태 성분 수</strong>
      <div className="sizes" role="group" aria-label="상태 성분 수">
        {([20, 40, 60, 80] as const).map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={states === n}
            onClick={() => setStates(n)}
          >
            {n}개
          </button>
        ))}
      </div>
      <div className="metrics" role="status" aria-atomic="true">
        {(
          [
            ["계산 시간", ms, " ms", 0],
            ["평균 반복 횟수", iterations, "회", 2],
          ] as const
        ).map(([name, [before, after, ratio], unit, decimals]) => (
          <div className="metric" key={name}>
            <div className="heading">
              <strong>{name}</strong>
              <b>{ratio.toFixed(3)}배</b>
            </div>
            {([before, after] as const).map((value, i) => (
              <div key={i} className="reading">
                <span>{i === 0 ? "새로 풀기" : "재사용"}</span>
                <svg
                  viewBox="0 0 100 12"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <rect
                    width={svgNum((100 * value) / before)}
                    height="12"
                    fill={i === 0 ? "currentColor" : "var(--accent-text)"}
                  />
                </svg>
                <strong>
                  {value.toFixed(decimals)}
                  {unit}
                </strong>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="key">
        막대는 각 항목의 ‘새로 풀기’를 기준으로 합니다. 배수는 논문에 실린 ‘새로
        풀기 ÷ 재사용’ 값입니다.
      </div>
      <style jsx>{`
        .sizes {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 0.4rem;
          margin: 0.5rem 0 0.85rem;
        }
        .metrics {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 17rem), 1fr)
          );
          gap: 0.7rem;
        }
        .metric {
          background: var(--button-bg);
          border: 1px solid var(--panel-border);
          border-radius: 0.7rem;
          padding: 0.8rem;
        }
        .heading {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 0.3rem;
        }
        .heading b {
          color: var(--accent-text);
          font-size: 1.2rem;
        }
        .reading {
          display: grid;
          grid-template-columns: 4.4em minmax(0, 1fr) 4.3em;
          gap: 0.4em;
          align-items: center;
          margin-top: 0.6rem;
          font-size: 0.9rem;
        }
        .reading strong {
          text-align: right;
        }
        .reading svg {
          display: block;
          width: 100%;
          height: 0.85rem;
          background: var(--panel-bg);
        }
        .key {
          margin-top: 0.7rem;
          font-size: 0.87rem;
        }
      `}</style>
    </section>
  )
}
