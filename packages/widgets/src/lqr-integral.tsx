"use client"

import { useId, useState } from "react"
import { svgNum } from "./svg-number"
import styles from "./lqr-integral.module.css"

const counts = [1, 2, 4, 8, 16]
const exact = 52 / 3

export function leftCost(n: number) {
  const width = 1 / n
  const cells = Array.from({ length: n }, (_, i) => {
    const t = i * width
    const angle = 4 - 2 * t
    const height = angle * angle + 8
    return { t, width, height, area: height * width }
  })
  return { cells, sum: cells.reduce((sum, cell) => sum + cell.area, 0) }
}

const x = (t: number) => svgNum(34 + 284 * t)
const y = (value: number) => svgNum(203 - 7 * value)
// Exact quadratic Bézier for 24 - 16t + 4t². The endpoint tangents meet at (0.5, 16).
const curve = `M${x(0)} ${y(24)} Q${x(0.5)} ${y(16)} ${x(1)} ${y(12)}`

export function LqrIntegral() {
  const hatch = useId()
  const [count, setCount] = useState(1)
  const [selected, setSelected] = useState(0)
  const { cells, sum } = leftCost(count)
  const cell = cells[selected]!
  const boxes = cells.map(({ t, width, height }) => ({
    x: x(t),
    y: y(height),
    width: svgNum(x(width) - x(0)),
    height: svgNum(y(0) - y(height)),
  }))

  return (
    <section
      className={`${styles.root} not-prose`}
      aria-label="1초 동안 쌓이는 비용"
    >
      <strong>칸 수를 늘리면 빗금 친 넓이는 어떻게 될까요?</strong>
      <div
        className={styles.choices}
        role="group"
        aria-label="1초를 나눌 칸 수"
      >
        {counts.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={n === count}
            onClick={() => {
              setCount(n)
              setSelected(0)
            }}
          >
            {n}칸
          </button>
        ))}
      </div>

      <div className={styles.columns}>
        <div>
          <svg
            className={styles.plot}
            viewBox="0 0 340 251"
            role="group"
            aria-label="순간 비용이 1초 동안 24에서 12로 줄어듭니다. 각 칸은 왼쪽 끝의 높이로 그립니다."
          >
            <defs>
              <pattern
                id={hatch}
                width="7"
                height="7"
                patternUnits="userSpaceOnUse"
              >
                <rect width="7" height="7" fill="var(--extra-bg)" />
                <path
                  d="M-1 1 L1 -1 M0 7 L7 0 M6 8 L8 6"
                  stroke="var(--extra-text)"
                  strokeWidth="1.1"
                />
              </pattern>
            </defs>
            <g aria-hidden="true">
              {boxes.map((box, i) => (
                <rect key={i} {...box} fill={`url(#${hatch})`} />
              ))}
              <path d={`${curve}V203H34Z`} fill="var(--exact-bg)" />

              <g fill="currentColor" fontSize="14" textAnchor="end">
                <text x="10" y="21" textAnchor="start" fontWeight="600">
                  순간 비용 f(t)
                </text>
                <text x="324" y="21" fill="var(--exact-text)" fontWeight="600">
                  f(t) = (4 − 2t)² + 8
                </text>
                {[0, 6, 12, 18, 24].map((v) => (
                  <g key={v} transform={`translate(0,${y(v)})`}>
                    <line
                      x1="34"
                      x2="318"
                      stroke="currentColor"
                      opacity="0.16"
                    />
                    <text x="25" y="5">
                      {v}
                    </text>
                  </g>
                ))}
              </g>
              <g fill="currentColor" fontSize="14" textAnchor="middle">
                {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                  <g key={t} transform={`translate(${x(t)},0)`}>
                    <line y1="203" y2="209" stroke="currentColor" />
                    <text y="225">{t}</text>
                  </g>
                ))}
                <text x="176" y="244" fontWeight="600">
                  시각 t (초)
                </text>
              </g>

              <g fill="none" stroke="currentColor" opacity="0.65">
                {boxes.map((box, i) => (
                  <rect key={i} {...box} />
                ))}
              </g>
              <path
                d={curve}
                fill="none"
                stroke="var(--exact-text)"
                strokeWidth="3"
              />
              <rect
                {...boxes[selected]}
                stroke="var(--accent-text)"
                strokeWidth="2.5"
                fill="none"
              />
              {boxes.map((box, i) => (
                <circle
                  key={i}
                  cx={box.x}
                  cy={box.y}
                  r={i === selected ? 5 : 3}
                  stroke="var(--panel-bg)"
                  strokeWidth="1.5"
                  fill={
                    i === selected ? "var(--accent-text)" : "var(--exact-text)"
                  }
                />
              ))}
            </g>
            {boxes.map((box, i) => (
              <rect
                key={i}
                {...box}
                className={styles.target}
                fill="transparent"
                role="button"
                aria-label={`${i + 1}번째 칸`}
                aria-pressed={i === selected}
                tabIndex={0}
                onClick={() => setSelected(i)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault()
                    setSelected(i)
                  }
                }}
              />
            ))}
          </svg>
          <dl className={styles.totals} aria-live="polite" aria-atomic="true">
            <div>
              <dt>직사각형 합</dt>
              <dd>{sum}</dd>
            </div>
            <div className={styles.exact}>
              <dt>적분값</dt>
              <dd>52/3 ≈ {exact.toFixed(4)}</dd>
            </div>
            <div className={styles.extra}>
              <dt>초과분</dt>
              <dd>≈ {(sum - exact).toFixed(4)}</dd>
            </div>
          </dl>
        </div>

        <div className={styles.detail}>
          <strong>한 칸을 눌러 비용을 확인하세요.</strong>
          <div className={styles.nav}>
            <button
              type="button"
              disabled={selected === 0}
              onClick={() => setSelected(selected - 1)}
            >
              이전 칸
            </button>
            <b>
              {selected + 1} / {count}
            </b>
            <button
              type="button"
              disabled={selected === count - 1}
              onClick={() => setSelected(selected + 1)}
            >
              다음 칸
            </button>
          </div>
          <dl aria-live="polite" aria-atomic="true">
            <div>
              <dt>왼쪽 끝 시각 t</dt>
              <dd>{cell.t}초</dd>
            </div>
            <div>
              <dt>높이 f(t)</dt>
              <dd>{cell.height}</dd>
            </div>
            <div>
              <dt>너비 h</dt>
              <dd>{cell.width}초</dd>
            </div>
            <div className={styles.area}>
              <dt>넓이 = 높이 × 너비</dt>
              <dd>
                {cell.height} × {cell.width} = {cell.area}
              </dd>
            </div>
          </dl>
          <div className={styles.tip}>
            곡선이 오른쪽으로 갈수록 낮아집니다. 왼쪽 끝 높이로 한 칸을 채우면
            빗금 친 만큼 비용을 크게 잡습니다.
          </div>
        </div>
      </div>
    </section>
  )
}
