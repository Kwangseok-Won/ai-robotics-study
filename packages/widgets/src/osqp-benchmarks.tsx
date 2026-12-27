"use client"

import { useState } from "react"
import { profiles, timings } from "./osqp-benchmarks-data"
import panel from "./robot-digital-twin.module.css"
import { svgNum } from "./svg-number"

const solvers = ["OSQP", "GUROBI", "MOSEK", "ECOS", "qpOASES"]
const format = new Intl.NumberFormat("ko-KR")
const timeMarks = ["0.1", "1", "10", "100", "천", "만", "10만", "100만"]
const ratioMarks = ["0%", "25%", "50%", "75%", "100%"]

type Reading = { value: number | null; count?: number }

function Chart({
  isProfile,
  rows,
  title,
}: {
  isProfile: boolean
  rows: Reading[]
  title: string
}) {
  const ticks = isProfile ? ratioMarks : timeMarks
  const labels = rows.map(({ value, count }) =>
    value === null
      ? "표시된 점 없음"
      : isProfile
        ? value.toFixed(1) + "%"
        : format.format(value) + " ms · " + count + "개"
  )
  const summary = rows
    .map((_, index) => solvers[index] + " " + labels[index])
    .join(", ")
  return (
    <svg
      viewBox={`0 0 336 ${rows.length * 51 + 34}`}
      role="img"
      aria-label={title + " · " + summary}
      fontSize="14"
      fill="var(--study-ink)"
    >
      <title>{title}</title>
      {ticks.map((label, i) => {
        const x = 24 + (288 * i) / (ticks.length - 1)
        return (
          <g key={label}>
            <line
              x1={svgNum(x)}
              x2={svgNum(x)}
              y1="25"
              y2={rows.length * 51 + 19}
              stroke="var(--study-grid)"
            />
            <text x={svgNum(x)} y="17" textAnchor="middle" fontSize="12">
              {label}
            </text>
          </g>
        )
      })}
      {rows.map(({ value }, i) => {
        const x =
          value === null
            ? null
            : svgNum(
                24 +
                  288 * (isProfile ? value / 100 : (1 + Math.log10(value)) / 7)
              )
        const color = i === 0 ? "var(--study-cyan)" : "var(--study-blue)"
        return (
          <g key={solvers[i]} transform={`translate(0 ${i * 51 + 26})`}>
            <rect width="336" height="23" fill="var(--study-panel)" />
            <text x="15" y="17" fontWeight="700" fill={color}>
              {solvers[i]}
            </text>
            <text x="321" y="17" textAnchor="end">
              {labels[i]}
            </text>
            {x !== null && (
              <>
                <path
                  d="M24 35H312"
                  stroke="var(--study-grid)"
                  strokeWidth={isProfile ? 10 : 2}
                />
                {isProfile ? (
                  <line
                    x1="24"
                    x2={x}
                    y1="35"
                    y2="35"
                    stroke={color}
                    strokeWidth="10"
                  />
                ) : (
                  <circle cx={x} cy="35" r="6" fill={color} />
                )}
              </>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function readings(
  isProfile: boolean,
  group: number,
  accuracy: "low" | "high",
  step: number
) {
  if (isProfile) {
    const [tau, ...values] = profiles[group]![accuracy][step]!
    return {
      fig: group + 3,
      rows: values.map((value) => ({ value })),
      criterion: "허용 배수 τ = " + format.format(tau),
      metric: "허용 배수 이내의 비율",
    }
  }

  const [exponent, osqp, osqpCount, gurobi, gurobiCount] =
    timings[group]![accuracy][step]!
  return {
    fig: accuracy === "low" ? 1 : 2,
    rows: [
      { value: osqp, count: osqpCount },
      { value: gurobi, count: gurobiCount },
    ],
    criterion:
      format.format(10 ** exponent) +
      " ≤ N < " +
      format.format(10 ** (exponent + 1)),
    metric: "계산 시간 중앙값 (ms, 로그 눈금)",
  }
}

export function OsqpBenchmarks() {
  const [isProfile, setProfile] = useState(false)
  const [accuracy, setAccuracy] = useState<"low" | "high">("low")
  const [group, setGroup] = useState(0)
  const [step, setStep] = useState(0)
  const options = isProfile ? profiles : timings
  const selected = options[group]!
  const { fig, rows, criterion, metric } = readings(
    isProfile,
    group,
    accuracy,
    step
  )
  const page = fig + 28
  return (
    <section
      className={panel.root}
      aria-label="OSQP 논문 그림 비교"
      data-osqp-benchmarks=""
    >
      <div className="buttons" role="group" aria-label="비교 방법">
        {["계산 시간", "성능 프로필"].map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={isProfile === (i === 1)}
            onClick={() => {
              if (isProfile === (i === 1)) return
              setProfile(i === 1)
              setGroup(0)
              setStep(0)
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="buttons" role="group" aria-label="정확도">
        {(["low", "high"] as const).map((key) => (
          <button
            type="button"
            key={key}
            aria-pressed={accuracy === key}
            onClick={() => setAccuracy(key)}
          >
            {key === "low" ? "낮은 정확도" : "높은 정확도"}
          </button>
        ))}
      </div>
      <label className="choose">
        문제 모음
        <select
          value={group}
          onChange={(e) => {
            setGroup(Number(e.target.value))
            setStep(0)
          }}
        >
          {options.map((item, i) => (
            <option key={item.name} value={i}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <div className="scale">
        <b>{criterion}</b>
        <input
          type="range"
          aria-label={
            isProfile ? "최소 시간의 허용 배수" : "0이 아닌 원소 수 구간"
          }
          min={0}
          max={selected[accuracy].length - 1}
          value={step}
          aria-valuetext={criterion}
          onChange={(e) => setStep(Number(e.target.value))}
        />
      </div>
      <div className="metric">
        {metric} · 허용 오차 {accuracy === "low" ? "10⁻³" : "10⁻⁵"}
      </div>
      <div className="chart" aria-live="polite">
        <Chart
          isProfile={isProfile}
          rows={rows}
          title={selected.name + " · " + criterion + " · " + metric}
        />
      </div>
      <div className={panel.earth}>
        {isProfile ? (
          <>
            각 문제를 가장 빨리 푼 시간을 기준으로 삼습니다. 1배에서 표시된
            비율이 가장 높은 솔버를 찾으세요. 논문은 실패에 1,000초를 배정하므로
            큰 배수에서 100%에 도달해도 모두 성공했다고 해석할 수 없습니다.
            {group === 0 && " qpOASES에는 자체 기본 종료 조건을 썼습니다."}
          </>
        ) : (
          <>
            그래프에서 점이 왼쪽으로 한 눈금 갈 때마다 시간이 10분의 1로
            줄어듭니다. 각 솔버 옆에 구간별 중앙값과 집계한 점의 수를
            적었습니다. 원본 그래프에 없는 점은 집계에서 뺐습니다.
          </>
        )}
      </div>
      <a href={`https://arxiv.org/pdf/1711.08013v4#page=${page}`}>
        Stellato 외, OSQP (2020), arXiv:1711.08013v4, {page}쪽 그림 {fig}
      </a>
      <div>
        {isProfile
          ? "곡선을 따라 일곱 지점에서 비율을 읽어"
          : "점의 위치에서 시간과 N을 읽어"}{" "}
        근삿값으로 다시 그렸습니다.
      </div>
      <style jsx>{`
        .buttons {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.4rem;
          margin-bottom: 0.4rem;
        }

        .choose {
          display: flex;
          align-items: center;
          gap: 0.7rem;
          margin: 0.8rem 0;
        }

        .choose select {
          flex: 1;
          min-width: 0;
          min-height: 44px;
          border-radius: 0.5rem;
          padding: 0.3rem;
          font: inherit;
          color: inherit;
          background: var(--button-bg);
          border: 1px solid var(--panel-border);
        }

        .scale {
          display: grid;
          text-align: center;
          color: var(--accent-text);
        }

        .scale input {
          width: 100%;
          height: 44px;
          margin: 0;
          accent-color: var(--accent-text);
        }

        .metric {
          font-size: 0.86rem;
          margin-bottom: 0.4rem;
          text-align: center;
        }

        .chart :global(svg) {
          display: block;
          margin: auto;
          width: 100%;
          max-width: 30rem;
          background: var(--study-panel);
          border-radius: 0.7rem;
        }
      `}</style>
    </section>
  )
}
