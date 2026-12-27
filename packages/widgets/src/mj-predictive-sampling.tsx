"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { sampleJoint } from "@workspace/kinematics/predictive-sampling"
import { rollJoint } from "./mj-predictive-sampling-model"
import type { Sim } from "./mj-shared"
import { svgCircle, svgPoints } from "./svg-number"

const y = (q: number) => 158 - 16 * q
const line = (angles: number[]) =>
  svgPoints(angles.map((q, i) => [34 + (268 * i) / (angles.length - 1), y(q)]))

export function PredictiveSampling({ mj, sim }: { mj: MainModule; sim: Sim }) {
  const [count, setCount] = useState(5)
  const [scale, setScale] = useState(1)
  const [round, setRound] = useState<1 | 2>(1)
  const { rows, best } = useMemo(
    () => sampleJoint((plan) => rollJoint(mj, sim, plan), count, scale, round),
    [mj, sim, count, scale, round]
  )
  const nominal = rows[0]!
  return (
    <section aria-label="Predictive Sampling" className="ps-lab">
      <strong>어느 계획이 2초 동안 오차를 잘 줄일까요?</strong>
      <div className="mj-sliders">
        <label>
          후보 수 N <b>{count}개</b>
          <input
            type="range"
            aria-label="후보 수 N"
            min={1}
            max={5}
            value={count}
            onChange={(e) => setCount(e.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          변화 폭 σ <b>{scale}°/s</b>
          <input
            type="range"
            aria-label="변화 폭 σ"
            min={0}
            max={2}
            value={scale}
            onChange={(e) => setScale(e.currentTarget.valueAsNumber)}
          />
        </label>
      </div>
      <div className="mj-row">
        <button
          type="button"
          aria-pressed={round === 1}
          onClick={() => setRound(1)}
        >
          첫 탐색
        </button>
        <button
          type="button"
          aria-pressed={round === 2}
          onClick={() => setRound(2)}
        >
          두 번째 탐색
        </button>
        <button
          type="button"
          onClick={() => {
            setCount(5)
            setScale(1)
            setRound(1)
          }}
        >
          초기화
        </button>
      </div>
      <div>
        {round === 1
          ? "0번은 LQR로 세운 계획입니다."
          : "첫 탐색에서 선택한 계획을 0번으로 옮겼습니다."}{" "}
        모두 4°에서 정지한 채로 출발합니다.
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 336 213"
        role="img"
        aria-label={`시간에 따른 joint 오차. 선택한 ${best.index}번의 1초 뒤 오차는 ${best.q1.toFixed(3)}도, 2초 뒤 오차는 ${best.q2.toFixed(3)}도입니다.`}
      >
        <g fill="var(--study-muted)" fontSize="13">
          <text x="34" y="18">
            오차 (°)
          </text>
          <text x="302" y="18" textAnchor="end">
            실선: 선택 · 점선: 기존
          </text>
          {[-2, 0, 2, 4, 6, 8].map((q) => (
            <g key={q}>
              <line
                x1="34"
                x2="302"
                y1={y(q)}
                y2={y(q)}
                stroke={q === 0 ? "var(--study-muted)" : "var(--study-grid)"}
              />
              <text x="26" y={y(q) + 4} textAnchor="end">
                {q}
              </text>
            </g>
          ))}
          <path
            d="M168 30V190"
            stroke="var(--study-grid)"
            strokeDasharray="2 3"
          />
          {[0, 1, 2].map((t) => (
            <text key={t} x={34 + 134 * t} y="206" textAnchor="middle">
              {t}초
            </text>
          ))}
        </g>
        <g fill="none">
          {rows
            .filter((row) => row !== nominal && row !== best)
            .map((row) => (
              <polyline
                key={row.index}
                points={line(row.angles)}
                stroke="var(--study-line)"
                strokeWidth="1.5"
              />
            ))}
          <polyline
            points={line(best.angles)}
            stroke="var(--study-blue)"
            strokeWidth="3.5"
          />
          <polyline
            points={line(nominal.angles)}
            stroke="var(--study-orange)"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
        </g>
        <circle {...svgCircle([168, y(best.q1)], 4)} fill="var(--study-blue)" />
        <circle {...svgCircle([302, y(best.q2)], 4)} fill="var(--study-blue)" />
      </svg>
      <div className="mj-readout" role="status">
        <strong>
          {best.index}번 선택 · 비용 {nominal.cost.toFixed(4)} →{" "}
          {best.cost.toFixed(4)}
        </strong>
        <div>
          첫 1초 {best.plan[0].toFixed(1)}°/s · 다음 1초{" "}
          {best.plan[1].toFixed(1)}°/s
        </div>
        {best === nominal && (
          <div>
            {count === 1
              ? "비교할 새 후보가 없습니다."
              : scale === 0
                ? "모든 계획이 같아 선이 겹칩니다."
                : "새 후보의 비용이 모두 더 큽니다."}
          </div>
        )}
      </div>
      <table aria-label="후보별 두 명령, 각도 오차와 비용">
        <caption>명령 a, b (°/s) · 1초, 2초 뒤 오차 (°)</caption>
        <thead>
          <tr>
            {["번호", "a", "b", "1초", "2초", "비용 J"].map((s) => (
              <th scope="col" key={s}>
                {s}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.index} className={row === best ? "picked" : undefined}>
              <th scope="row">{row.index}</th>
              <td>{row.plan[0].toFixed(1)}</td>
              <td>{row.plan[1].toFixed(1)}</td>
              <td>{row.q1.toFixed(3)}</td>
              <td>{row.q2.toFixed(3)}</td>
              <td>{row.cost.toFixed(4)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <style jsx>{`
        .ps-lab {
          display: grid;
          gap: 0.625rem;
          grid-template-columns: minmax(0, 1fr);
        }
        .ps-lab button {
          min-height: 44px;
        }
        .ps-lab table {
          display: table;
          width: 100%;
          margin: 0;
          border-collapse: collapse;
          font-size: clamp(0.78rem, 2.9vw, 0.9rem);
          background: var(--study-bg);
          color: var(--study-ink);
        }
        .ps-lab caption {
          caption-side: top;
          color: var(--study-ink);
          padding: 0 0 0.3rem;
          text-align: left;
        }
        .ps-lab th,
        .ps-lab td {
          padding: 0.4rem 0.12rem;
          text-align: center;
          border: 0;
          border-bottom: 1px solid var(--study-grid);
          color: inherit;
          background: none;
        }
        .ps-lab tr {
          background: var(--study-bg);
          border: 0;
        }
        .ps-lab thead tr {
          background: var(--study-soft);
        }
        .ps-lab tr.picked {
          background: var(--study-accent);
          color: var(--study-on-accent);
          font-weight: 700;
        }
      `}</style>
    </section>
  )
}
