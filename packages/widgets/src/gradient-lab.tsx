"use client"

import { useMemo, useState } from "react"
import {
  atDisplacement,
  descent,
  learningRates,
  type LearningRate,
} from "@workspace/kinematics/gradient-lab"
import { LessonData } from "./lesson-data"
import styles from "./mujoco-experiment.module.css"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const presets = [
  ["예제", 0.1, -0.1],
  ["최대 증가", 0.4, 0.1],
  ["접선", 0.1, -0.4],
  ["최대 감소", -0.4, -0.1],
] as const
const fields = [
  { label: "단계 k", digits: 0 },
  { label: "함숫값 f", digits: 4 },
  { label: "x", digits: 4 },
  { label: "y", digits: 4 },
]
const fmt = (n: number, digits = 4) => formatValue(n, digits).replace("-", "−")
const pair = (x: number, y: number, digits = 4) =>
  `(${fmt(x, digits)}, ${fmt(y, digits)})`

// Equal x and y scales preserve the right angle of the gradient and tangent.
const point = (x: number, y: number) => [34 + 120 * x, 268 - 120 * y] as const
const start = point(1, 1)
function arrow(ux: number, uy: number, length: number) {
  const [x, y] = point(1 + length * ux, 1 + length * uy)
  return svgPoints([
    [x, y],
    [x - 11 * ux + 5 * uy, y + 11 * uy + 5 * ux],
    [x - 11 * ux - 5 * uy, y + 11 * uy - 5 * ux],
  ])
}

// The visible part of 4x² + y² = c is a first-quadrant ellipse arc in [0,2]².
function contour(c: number) {
  const ry = Math.sqrt(c)
  const end = point(Math.sqrt(Math.max(0, c - 4)) / 2, Math.min(2, ry))
  return `M${svgNum(point(ry / 2, 0)[0])} 268 A${svgNum(60 * ry)} ${svgNum(120 * ry)} 0 0 0 ${svgNum(end[0])} ${svgNum(end[1])}`
}

function Contours({ sample }: { sample: ReturnType<typeof atDisplacement> }) {
  const { unit, derivative, x, y } = sample
  const g = atDisplacement(0.4, 0.1).unit!
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 306 302"
      role="img"
      aria-label={`(1, 1)을 지나는 등위선 f = 5와 수직인 그레이디언트는 (8, 2)입니다. ${unit ? `이동한 점 ${pair(x, y, 2)}에서 함숫값은 ${fmt(sample.actual)}입니다. 출발점에서 이 방향의 미분값은 ${fmt(derivative!)}입니다.` : "이동 거리가 0입니다."}`}
      fontSize="14"
      fill={ink}
    >
      <path d="M34 28V268H274" fill="none" stroke="var(--study-line)" />
      {[0, 1, 2].map((t) => (
        <g key={t}>
          <path
            d={`M${34 + 120 * t} 268v5 M29 ${268 - 120 * t}h5`}
            stroke="var(--study-line)"
          />
          <text x={34 + 120 * t} y="289" textAnchor="middle">
            {t}
          </text>
          {t > 0 && (
            <text x="23" y={273 - 120 * t} textAnchor="end">
              {t}
            </text>
          )}
        </g>
      ))}
      <text x="287" y="273">
        x
      </text>
      <text x="30" y="17">
        y
      </text>
      <path
        d="M34 148H154V268"
        stroke="var(--study-border)"
        strokeDasharray="2 4"
        fill="none"
      />
      {[1, 3, 5, 8, 12].map((c) => (
        <g key={c}>
          <path
            d={contour(c)}
            stroke={c === 5 ? "var(--study-cyan)" : "var(--study-border)"}
            strokeWidth={c === 5 ? 3 : 1.5}
            fill="none"
          />
          {c >= 5 && (
            <text
              x={svgNum(point(Math.sqrt(c - 4) / 2, 2)[0])}
              y="21"
              textAnchor="middle"
              fill={c === 5 ? "var(--study-cyan)" : ink}
              fontWeight="600"
            >
              f={c}
            </text>
          )}
        </g>
      ))}
      <line
        {...svgLine(point(0.78, 1.88), point(1.22, 0.12))}
        stroke={ink}
        strokeWidth="1.8"
        strokeDasharray="6 4"
      />
      <text x="134" y="44">
        접선
      </text>
      <line
        {...svgLine(start, point(1 + 0.78 * g[0], 1 + 0.78 * g[1]))}
        stroke={blue}
        strokeWidth="3"
      />
      <polygon points={arrow(...g, 0.84)} fill={blue} />
      <text x="266" y="115" fill={blue} fontWeight="700" textAnchor="end">
        ∇f
      </text>
      {unit && (
        <g>
          <line
            {...svgLine(start, point(1 + 0.62 * unit[0], 1 + 0.62 * unit[1]))}
            stroke={orange}
            strokeWidth="3"
          />
          <polygon points={arrow(...unit, 0.7)} fill={orange} />
          <circle
            {...svgCircle(point(x, y), 5)}
            fill={orange}
            stroke="var(--study-bg)"
            strokeWidth="1.6"
          />
        </g>
      )}
      <circle
        {...svgCircle(start, 4.2)}
        fill={ink}
        stroke="var(--study-bg)"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function Iterates({
  rows,
  k,
  eta,
}: {
  rows: ReturnType<typeof descent>
  k: number
  eta: LearningRate
}) {
  const scale = eta === 0.3 ? 6 : 1
  const px = (i: number) => 46 + 48 * i
  const py = (v: number) => svgNum(107 - (v * 81) / scale)
  const [, loss, x, y] = rows[k]!
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 316 226"
      role="img"
      fill={ink}
      fontSize="14"
      aria-label={`경사하강법의 단계별 x와 y 그래프. 학습률 ${eta}에서 ${k}단계 좌표는 ${pair(x, y)}이고 함숫값은 ${fmt(loss)}입니다.`}
    >
      {[-scale, 0, scale].map((v) => (
        <g key={v}>
          <path
            d={`M40 ${py(v)}H294`}
            stroke={v === 0 ? "var(--study-line)" : "var(--study-grid)"}
          />
          <text x="32" y={py(v) + 5} textAnchor="end">
            {v}
          </text>
        </g>
      ))}
      <path
        d={`M${px(k)} 14V196`}
        stroke="var(--study-muted)"
        strokeWidth="2"
        strokeDasharray="3 3"
      />
      {rows.map(([i]) => (
        <text
          key={i}
          x={px(i)}
          y="215"
          textAnchor="middle"
          fontWeight={k === i ? "bold" : "normal"}
        >
          {i}
        </text>
      ))}
      <text x="304" y="215">
        k
      </text>
      {([2, 3] as const).map((col) => (
        <g key={col} fill={col === 2 ? blue : orange}>
          <polyline
            points={svgPoints(rows.map((r) => [px(r[0]), py(r[col])]))}
            stroke={col === 2 ? blue : orange}
            strokeDasharray={col === 3 ? "5 3" : undefined}
            strokeWidth="2.5"
            fill="none"
          />
          {rows.map((row) => {
            const i = row[0]
            const radius = (i === k ? 7 : 4) - (col === 3 ? 1.5 : 0)
            return (
              <circle
                key={i}
                {...svgCircle([px(i), py(row[col])], radius)}
                stroke="var(--study-bg)"
                strokeWidth="1.5"
              />
            )
          })}
        </g>
      ))}
    </svg>
  )
}

export function GradientLab() {
  const [dx, setDx] = useState(0.1)
  const [dy, setDy] = useState(-0.1)
  const sample = atDisplacement(dx, dy)
  const [eta, setEta] = useState<LearningRate>(0.1)
  const [k, setK] = useState(1)
  const rows = useMemo(() => descent(eta), [eta])
  const [, loss, x, y] = rows[k]!
  return (
    <section aria-label="방향 미분과 경사하강법 실습" className="not-prose">
      <div className={styles.root}>
        <strong>(1, 1)에서 어느 방향으로 가면 f가 가장 빠르게 커질까요?</strong>
        <div
          className="mj-row presets"
          role="group"
          aria-label="이동 방향 예시"
        >
          {presets.map(([name, a, b]) => (
            <button
              key={name}
              type="button"
              aria-pressed={a === dx && b === dy}
              onClick={() => {
                setDx(a)
                setDy(b)
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="panes">
          <div>
            <Contours sample={sample} />
            <div className="note">
              <b className="blue">파란 화살표</b>는 그레이디언트 방향입니다.{" "}
              <b className="orange">주황 화살표</b>는 선택한 방향이고 주황 점은
              이동한 곳입니다. 화살표의 길이는 고정했습니다.
            </div>
          </div>
          <div>
            {(
              [
                ["Δx", dx, setDx],
                ["Δy", dy, setDy],
              ] as const
            ).map(([name, value, set]) => (
              <label key={name}>
                {name} <b>{fmt(value, 2)}</b>
                <input
                  type="range"
                  min="-0.4"
                  max="0.4"
                  step="0.05"
                  value={value}
                  aria-label={name}
                  onChange={(e) => set(e.currentTarget.valueAsNumber)}
                />
              </label>
            ))}
            <div className="mj-readout" aria-live="polite" aria-atomic="true">
              <div>
                이동한 점 <b>{pair(sample.x, sample.y, 2)}</b>
              </div>
              {sample.unit ? (
                <>
                  <div>이동 거리 h ≈ {fmt(sample.h)}</div>
                  <div>단위 벡터 u ≈ {pair(...sample.unit, 3)}</div>
                  <div>
                    방향 미분 <b>{fmt(sample.derivative!)}</b>
                  </div>
                </>
              ) : (
                <div>이동 거리가 0이므로 방향을 정할 수 없습니다.</div>
              )}
              <div className="rule">
                선형 근사 <b>{fmt(sample.prediction)}</b>
              </div>
              <div>
                실제 함숫값 <b>{fmt(sample.actual)}</b>
              </div>
              <div>
                오차 4Δx² + Δy² = <b>{fmt(sample.error)}</b>
              </div>
            </div>
          </div>
        </div>
        {sample.derivative === 0 && (
          <div>
            접선을 따라 직선으로 이동했습니다. 출발점의 방향 미분은 0이지만
            도착점의 함숫값은 5보다 큽니다.
          </div>
        )}
      </div>
      <div className={styles.root}>
        <strong>같은 출발점에서 학습률 η를 바꾸면 어떻게 될까요?</strong>
        <div>
          매번 (1, 1)에서 출발합니다. 단계 k를 고정하고 학습률을 바꿔 보세요.
        </div>
        <div className="mj-row rates" role="group" aria-label="학습률 η">
          {learningRates.map((rate) => (
            <button
              type="button"
              key={rate}
              onClick={() => setEta(rate)}
              aria-label={`학습률 ${rate}`}
              aria-pressed={eta === rate}
            >
              {rate}
            </button>
          ))}
        </div>
        <div className="panes">
          <div>
            <Iterates rows={rows} k={k} eta={eta} />
            <div className="note">
              <b className="blue">실선 x</b>와 <b className="orange">점선 y</b>
              는 각 단계의 좌표입니다.{" "}
              {eta === 0.3 && "세로축을 −6부터 6까지로 넓혔습니다."}
            </div>
          </div>
          <div>
            <label>
              단계 k <b>{k}</b>
              <input
                type="range"
                min="0"
                max={rows.length - 1}
                step="1"
                value={k}
                aria-label="단계 k"
                onChange={(e) => setK(e.currentTarget.valueAsNumber)}
              />
            </label>
            <div className="mj-readout" aria-live="polite" aria-atomic="true">
              <div className="blue">
                x = <b>{fmt(x)}</b>
              </div>
              <div className="orange">
                y = <b>{fmt(y)}</b>
              </div>
              <div className="rule">
                f = 4x² + y² = <b>{fmt(loss)}</b>
              </div>
            </div>
            <div className="note">
              다음 x = {fmt(1 - 8 * eta, 1)} × 현재 x<br />
              다음 y = {fmt(1 - 2 * eta, 1)} × 현재 y
            </div>
          </div>
        </div>
      </div>
      <LessonData
        title="함숫값이 처음에 줄면 계속 0에 가까워질까요?"
        description={`학습률 ${eta}에서 다섯 단계 동안의 함숫값입니다. 0단계는 출발점입니다.`}
        rows={rows}
        columns={fields}
        highlight="min"
        step={k}
        onSeek={setK}
      />
      <style jsx>{`
        section {
          margin: 1.2rem 0;
          min-width: 0;
          word-break: keep-all;
        }
        .panes {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 16rem), 1fr)
          );
          gap: 1rem;
          align-items: center;
        }
        .presets button {
          flex: 1 1 6.6rem;
          padding-inline: 0.2rem;
        }
        .rates button {
          flex: 1 1 3rem;
          padding-inline: 0.2rem;
        }
        .note {
          font-size: 0.9rem;
          margin-top: 0.5rem;
        }
        .rule {
          margin-top: 0.35rem;
          padding-top: 0.35rem;
          border-top: 1px solid var(--study-border);
        }
        label {
          display: block;
        }
        .blue {
          color: var(--study-blue);
        }
        .orange {
          color: var(--study-orange);
        }
      `}</style>
    </section>
  )
}
