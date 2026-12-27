"use client"

import { useMemo, useState, type ReactNode } from "react"
import {
  exampleLogits,
  planarNorms,
  sigmoid,
  softmax,
  temperatureRow,
  temperatures,
} from "@workspace/kinematics/norm-probability"
import { LessonData } from "./lesson-data"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const teal = "var(--study-cyan)"
const orange = "var(--study-orange)"

function Lab({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="lab not-prose" aria-label={title}>
      <strong>{title}</strong>
      {children}
      <style jsx>{`
        .lab {
          margin: 1.2rem 0;
          border: 1px solid var(--study-border);
          background: var(--study-panel);
          color: var(--study-ink);
          border-radius: 1rem;
          padding: clamp(0.6rem, 2vw, 1rem);
          font-size: 0.95rem;
          font-variant-numeric: tabular-nums;
          line-height: 1.55;
          word-break: keep-all;
          overflow-wrap: anywhere;
        }
        strong {
          display: block;
          color: var(--study-blue);
          margin-bottom: 0.6rem;
        }
        .lab :global(.split) {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 16rem), 1fr)
          );
          gap: 0.75rem;
          align-items: center;
        }
        .lab :global(.diagram) {
          display: block;
          width: 100%;
          max-width: 25rem;
          margin-inline: auto;
          border-radius: 0.75rem;
          background: var(--study-bg);
        }
        .lab :global(.choices) {
          display: flex;
          flex-wrap: wrap;
          gap: 0.35rem;
          margin: 0.4rem 0;
        }
        .lab :global(.choices button) {
          flex: 1 1 auto;
          min-height: 44px;
          font: inherit;
          font-weight: 600;
          color: var(--study-blue);
          background: var(--study-bg);
          border: 1px solid var(--study-border);
          border-radius: 0.5rem;
          padding: 0.35rem;
          cursor: pointer;
        }
        .lab :global(.choices button[aria-pressed="true"]) {
          background: var(--study-blue);
          color: var(--study-on-accent);
          border-color: var(--study-blue);
        }
        .lab :global(.choices button:focus-visible),
        .lab :global(input[type="range"]:focus-visible) {
          outline: 3px solid var(--study-orange);
          outline-offset: 2px;
        }
        .lab :global(.readout) {
          margin-top: 0.65rem;
          background: var(--study-bg);
          padding: 0.65rem;
          border-radius: 0.7rem;
        }
      `}</style>
    </section>
  )
}

function Slider({
  name,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  name: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
}) {
  return (
    <label>
      {name} <b>{value}</b>
      <input
        type="range"
        aria-label={name}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
      />
      <style jsx>{`
        label {
          display: block;
          font-weight: 600;
        }
        b {
          float: right;
          color: var(--study-blue);
        }
        input {
          margin: 0;
          display: block;
          width: 100%;
          min-height: 2.25rem;
          accent-color: var(--study-blue);
          cursor: pointer;
        }
      `}</style>
    </label>
  )
}

const unit = 26
const center = [170, 152] as const
const points = [
  [3, -4],
  [5, 0],
  [0, 0],
] as const
const shapes = [
  { name: "ℓ₁ 마름모", color: orange },
  { name: "ℓ₂ 원", color: blue },
  { name: "ℓ∞ 정사각형", color: teal },
]
function point(x: number, y: number) {
  return [center[0] + x * unit, center[1] - y * unit] as const
}

export function NormLab() {
  const [x, setX] = useState(3)
  const [y, setY] = useState(-4)
  const [r, setR] = useState(5)
  const lengths = planarNorms(x, y)
  const tip = point(x, y)
  return (
    <Lab title="같은 점이 어느 도형 안에 들어갈까요?">
      <div className="split">
        <svg
          className="diagram"
          viewBox="0 0 330 322"
          role="img"
          aria-label={`반지름이 모두 ${r}인 세 노름의 경계와 점 (${x}, ${y})`}
        >
          <g fill="var(--study-muted)" fontSize="15">
            {Array.from({ length: 11 }, (_, i) => i - 5).map((n) => (
              <g key={n}>
                <g stroke={n === 0 ? "var(--study-line)" : "var(--study-grid)"}>
                  <line {...svgLine(point(n, -5), point(n, 5))} />
                  <line {...svgLine(point(-5, n), point(5, n))} />
                </g>
                {(n === 0 || Math.abs(n) === 5) && (
                  <>
                    <text x={point(n, 0)[0]} y="306" textAnchor="middle">
                      {n}
                    </text>
                    <text x="28" y={point(0, n)[1] + 5} textAnchor="end">
                      {n}
                    </text>
                  </>
                )}
              </g>
            ))}
            <text x="312" y="157">
              x
            </text>
            <text x="166" y="14">
              y
            </text>
          </g>
          <g strokeWidth="2.8" fillOpacity="0.05">
            <rect
              x={point(-r, r)[0]}
              y={point(-r, r)[1]}
              width={2 * r * unit}
              height={2 * r * unit}
              stroke={teal}
              fill={teal}
            />
            <circle
              {...svgCircle(center, r * unit)}
              stroke={blue}
              fill={blue}
            />
            <polygon
              points={svgPoints([
                point(0, r),
                point(r, 0),
                point(0, -r),
                point(-r, 0),
              ])}
              stroke={orange}
              fill={orange}
            />
          </g>
          <g fill="var(--study-ink)" stroke="var(--study-ink)">
            <circle {...svgCircle(center, 3)} />
            <line {...svgLine(center, tip)} strokeWidth="2.5" />
            <circle
              {...svgCircle(tip, 6)}
              stroke="var(--study-bg)"
              strokeWidth="2"
            />
          </g>
        </svg>
        <div>
          <Slider
            name="가로 좌표 x"
            min={-5}
            max={5}
            value={x}
            onChange={setX}
          />
          <Slider
            name="세로 좌표 y"
            min={-5}
            max={5}
            value={y}
            onChange={setY}
          />
          <Slider
            name="공통 반지름 r"
            min={1}
            max={5}
            value={r}
            onChange={setR}
          />
          <div className="choices" role="group" aria-label="점 선택">
            {points.map(([a, b]) => (
              <button
                key={a}
                type="button"
                aria-pressed={a === x && b === y}
                onClick={() => {
                  setX(a)
                  setY(b)
                }}
              >
                ({a}, {b})
              </button>
            ))}
          </div>
          <div className="readout" aria-live="polite" aria-atomic="true">
            {lengths.map((length, i) => {
              const shape = shapes[i]!
              return (
                <div key={shape.name} className="measure">
                  <b style={{ color: shape.color }}>{shape.name}</b>
                  <span>
                    {Number(length.toFixed(3))}{" "}
                    {length < r ? "<" : length > r ? ">" : "="} {r}
                  </span>
                  <span>
                    {length < r ? "안쪽" : length > r ? "바깥" : "경계"}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <div className="tip">
        {x === 0 && y === 0
          ? "원점에서는 세 길이가 모두 0입니다."
          : "검은 점까지의 길이가 반지름과 같으면 점이 그 도형의 경계에 놓입니다."}
      </div>
      <style jsx>{`
        .measure {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 0.25rem;
          flex-wrap: wrap;
          font-size: 0.9rem;
          padding-block: 0.25rem;
        }
        .measure + .measure {
          border-top: 1px solid var(--study-border);
        }
        .tip {
          margin-top: 0.65rem;
        }
      `}</style>
    </Lab>
  )
}

const columns = [
  { label: "온도 T", digits: 1 },
  { label: "A 확률", digits: 4 },
  { label: "B 확률", digits: 4 },
  { label: "C 확률", digits: 4 },
  { label: "A와 B 중 A", digits: 4 },
]

const choices = ["A", "B", "C"]

function Bars({
  scores,
  probabilities,
  independent,
}: {
  scores: number[]
  probabilities: number[]
  independent: number[]
}) {
  return (
    <svg
      className="diagram"
      viewBox="0 0 330 282"
      role="img"
      aria-label={choices
        .map(
          (name, i) =>
            `${name}의 점수 ${scores[i]}, 소프트맥스 ${probabilities[i]!.toFixed(4)}, 시그모이드 ${independent[i]!.toFixed(4)}`
        )
        .join(". ")}
    >
      <g fontSize="16" fontWeight="600">
        <rect x="12" y="14" width="13" height="13" rx="3" fill={blue} />
        <text x="32" y="26" fill={blue}>
          소프트맥스
        </text>
        <rect x="177" y="14" width="13" height="13" rx="3" fill={teal} />
        <text x="197" y="26" fill={teal}>
          시그모이드
        </text>
      </g>
      {[0, 0.5, 1].map((n) => (
        <g key={n}>
          <line
            x1={94 + 156 * n}
            x2={94 + 156 * n}
            y1="55"
            y2="266"
            stroke="var(--study-blue-soft)"
            strokeDasharray="3 3"
          />
          <text
            x={94 + 156 * n}
            y="49"
            fill="var(--study-muted)"
            fontSize="14"
            textAnchor="middle"
          >
            {n}
          </text>
        </g>
      ))}
      {choices.map((name, i) => (
        <g key={name} transform={`translate(0 ${64 + 72 * i})`} fontSize="16">
          <text x="12" y="17" fill="var(--study-ink)" fontWeight="700">
            {name}
          </text>
          <text x="12" y="39" fill="var(--study-muted)">
            {scores[i]}
          </text>
          {[probabilities[i]!, independent[i]!].map((p, k) => (
            <g key={k} fill={k === 0 ? blue : teal}>
              <rect
                x="94"
                y={k * 25}
                width={156}
                height="18"
                rx="4"
                fill="var(--study-blue-soft)"
              />
              <rect
                x="94"
                y={k * 25}
                width={svgNum(p * 156)}
                height="18"
                rx="4"
              />
              <text x="320" y={14 + k * 25} textAnchor="end">
                {p.toFixed(4)}
              </text>
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}

export function ProbabilityLab() {
  const [shift, setShift] = useState(0)
  const [step, setStep] = useState(temperatures.indexOf(1))
  const t = temperatures[step]!
  const scores = exampleLogits.map((z) => z + shift)
  const probabilities = softmax(scores, t)
  const independent = scores.map(sigmoid)
  const pair = softmax(scores.slice(0, 2), t)[0]!
  const rows = useMemo(() => temperatures.map(temperatureRow), [])
  return (
    <Lab title="하나를 고를 때와 각각 판단할 때의 확률은 어떻게 다를까요?">
      <div className="split">
        <Bars
          scores={scores}
          probabilities={probabilities}
          independent={independent}
        />
        <div>
          <Slider
            name="소프트맥스 온도 T"
            value={t}
            onChange={(v) => setStep(temperatures.indexOf(v))}
            min={0.5}
            max={10}
            step={0.1}
          />
          <div className="choices" role="group" aria-label="온도 선택">
            {[0.5, 1, 2, 10].map((value) => (
              <button
                type="button"
                key={value}
                aria-pressed={value === t}
                onClick={() => setStep(temperatures.indexOf(value))}
              >
                T = {value}
              </button>
            ))}
          </div>
          <div>세 점수에 똑같이 더할 값 c</div>
          <div className="choices" role="group" aria-label="공통 이동량 c">
            {[-1000, -2, 0, 1000].map((c) => (
              <button
                type="button"
                key={c}
                aria-pressed={shift === c}
                onClick={() => setShift(c)}
              >
                {c > 0 ? "+" : ""}
                {c}
              </button>
            ))}
          </div>
          <div className="readout" aria-live="polite" aria-atomic="true">
            <div>
              소프트맥스 합{" "}
              <b>{probabilities.reduce((a, b) => a + b).toFixed(4)}</b>
            </div>
            <div>
              시그모이드 합{" "}
              <b>{independent.reduce((a, b) => a + b).toFixed(4)}</b>
            </div>
            <div>
              온도는 소프트맥스에만 적용합니다. 합은 반올림 전에 구합니다.
            </div>
          </div>
        </div>
      </div>
      <div className="readout">
        <b>A와 B만 남기면</b>
        <div>
          두 점수의 차이는 항상 1입니다. A를 고를 확률은 σ(1 / {t}) ≈{" "}
          {pair.toFixed(4)}입니다.
        </div>
        {Math.abs(shift) === 1000 && (
          <div>
            시그모이드의 실제 함수값은 0과 1 사이입니다. 화면에는 수치 정밀도와
            반올림 때문에 0 또는 1로 보입니다.
          </div>
        )}
      </div>
      <LessonData
        title="온도를 높이면 세 후보의 확률은 어떻게 바뀔까요?"
        description="그래프는 A의 소프트맥스 확률을 보여 줍니다. 전체 표에서는 C를 뺐을 때 A의 확률도 비교할 수 있습니다."
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
      />
    </Lab>
  )
}
