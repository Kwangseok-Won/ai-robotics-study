"use client"

import { useMemo, useState } from "react"
import { riccatiPoles } from "@workspace/kinematics/riccati"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const initialValues = [-1, 0, 1] as const
const point = (x: number, u: number) => [28 + 64 * x, 98 - 38 * u] as const
const project = ({ x, u }: { x: number; u: number }) => point(x, u)
const format = (value: number) => value.toFixed(6).replace("-", "−")

export function RiccatiPoles() {
  const [a, setA] = useState<-1 | 0 | 1>(-1)
  const [index, setIndex] = useState(0)
  const { curve, zeros, first, readings } = useMemo(() => riccatiPoles(a), [a])
  const selected = readings[index]!
  const boundary = point(first, 0)
  const before = curve.filter(({ x }) => x < first).map(project)
  const after = curve.filter(({ x }) => x > first).map(project)

  return (
    <section aria-label="분모의 첫 영점 찾기">
      <div role="group" aria-label="초기값 Y(0)">
        <strong>초기값 Y(0)</strong>
        {initialValues.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={a === value}
            onClick={() => setA(value)}
          >
            {value === -1 ? "−1" : value}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 320 190"
        role="img"
        aria-label={`분모 u의 그래프입니다. 초기값 ${a}에서 첫 양의 영점은 약 ${format(first)}입니다. 그 뒤에도 분모는 점선을 따라 변합니다.`}
      >
        {[0, 1, 2, 3, 4].map((tick) => (
          <g key={tick}>
            <line {...svgLine(point(tick, -1.6), point(tick, 2))} />
            <text x={svgNum(point(tick, 0)[0])} y="177">
              {tick}
            </text>
          </g>
        ))}
        {[-1, 0, 1, 2].map((tick) => (
          <g key={tick}>
            <line
              {...svgLine(point(0, tick), point(4.25, tick))}
              strokeOpacity={tick === 0 ? 0.75 : 0.15}
            />
            <text x="12" y={svgNum(point(0, tick)[1] + 4)}>
              {tick === -1 ? "−1" : tick}
            </text>
          </g>
        ))}
        <text x="30" y="13">
          u
        </text>
        <text x="310" y="102">
          x
        </text>
        <polyline className="start" points={svgPoints([...before, boundary])} />
        <polyline
          points={svgPoints([boundary, ...after])}
          strokeDasharray="4 4"
        />
        {zeros.map((x, i) => (
          <g key={i}>
            <circle {...svgCircle(point(x, 0), i === 0 ? 4 : 3)} />
            <text x={svgNum(point(x, 0)[0] + (i === 1 ? -10 : 10))} y="87">
              {i + 1}
            </text>
          </g>
        ))}
        <circle className="marker" {...svgCircle(project(selected), 6)} />
      </svg>
      <p>
        실선은 첫 영점까지의 분모 u입니다. 점선은 그 뒤의 u입니다. 주황색 고리가
        선택한 위치입니다.
      </p>
      <div className="roots">
        {zeros.map((x, i) => (
          <span key={i}>
            {i + 1}번째 <b>{format(x)}</b>
          </span>
        ))}
      </div>
      <div role="group" aria-label="첫 영점까지 남은 거리">
        <strong>첫 영점까지 남은 거리</strong>
        {readings.map(({ gap }, i) => (
          <button
            key={gap}
            type="button"
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
          >
            {gap === 0 ? "첫 영점" : gap}
          </button>
        ))}
      </div>
      <dl aria-live="polite" aria-atomic="true">
        <div>
          <dt>위치 x</dt>
          <dd>{format(selected.x)}</dd>
        </div>
        <div>
          <dt>해 Y</dt>
          <dd>{selected.y === null ? "정의되지 않음" : format(selected.y)}</dd>
        </div>
        <div>
          <dt>분자 −u′</dt>
          <dd>{format(selected.numerator)}</dd>
        </div>
        <div>
          <dt>분모 u</dt>
          <dd>{format(selected.u)}</dd>
        </div>
      </dl>
      <style jsx>{`
        section {
          --ink: #165e9f;
          --ring: #b54607;
          --active: #fff;
          --edge: color-mix(in srgb, currentColor 23%, transparent);
          margin: 1.25rem 0;
          padding: 1rem;
          border: 1px solid var(--edge);
          border-radius: 0.8rem;
          font-variant-numeric: tabular-nums;
          line-height: 1.5;
          word-break: keep-all;
        }
        :global(.dark) section,
        :global([data-theme="dark"]) section {
          --ink: #89c8ff;
          --ring: #ffad75;
          --active: #122f4b;
        }
        div[role="group"] {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
        }
        strong {
          width: 100%;
        }
        button {
          flex: 1 1 3.5rem;
          min-height: 44px;
          font: inherit;
          padding: 0.3rem;
          background: transparent;
          color: inherit;
          border: 1px solid var(--edge);
          border-radius: 0.5rem;
          cursor: pointer;
        }
        button[aria-pressed="true"] {
          color: var(--active);
          background: var(--ink);
        }
        button:focus-visible {
          outline: 2px solid var(--ring);
          outline-offset: 2px;
        }
        svg {
          display: block;
          margin: 0.6rem auto 0;
          width: min(100%, 30rem);
          fill: currentColor;
        }
        text {
          font-size: 13px;
          text-anchor: middle;
        }
        line {
          stroke: currentColor;
        }
        line:not([stroke-opacity]) {
          stroke-opacity: 0.15;
        }
        polyline {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.8;
        }
        .start {
          stroke: var(--ink);
          stroke-width: 2.6;
        }
        .marker {
          fill: none;
          stroke: var(--ring);
          stroke-width: 2.4;
        }
        p {
          margin: 0;
          font-size: 0.9rem;
        }
        .roots,
        dl {
          display: grid;
          gap: 0.4rem;
        }
        .roots {
          grid-template-columns: repeat(3, 1fr);
          margin: 0.75rem 0 1rem;
          text-align: center;
          font-size: 0.875rem;
        }
        b {
          display: block;
        }
        span:first-child {
          color: var(--ink);
        }
        dl {
          grid-template-columns: repeat(2, 1fr);
          margin: 0.8rem 0 0;
        }
        dl div {
          padding: 0.5rem;
          border-radius: 0.4rem;
          background: color-mix(in srgb, currentColor 6%, transparent);
        }
        dt {
          font-size: 0.875rem;
        }
        dd {
          font-size: 1rem;
          font-weight: 700;
          margin: 0;
        }
        dl div:nth-child(2) {
          background: color-mix(in srgb, var(--ring) 8%, transparent);
          color: var(--ring);
        }
      `}</style>
    </section>
  )
}
