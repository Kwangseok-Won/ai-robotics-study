"use client"

import { useState } from "react"
import { jointLqr } from "@workspace/kinematics/lqr-mpc"
import { OsqpSurface } from "./osqp-surface"
import panel from "./robot-digital-twin.module.css"
import styles from "./lqr-bellman.module.css"

// The same first move can be scored either in isolation or with its
// optimal continuation. The two-move surface includes V after move b.
export const choices = [0, -1, -2, -3].map((a) => {
  const next = 4 + a
  const b = jointLqr(next).first
  const immediate = 16 + 2 * a ** 2
  const remaining = 2 * next ** 2
  return { a, next, b, immediate, remaining, total: immediate + remaining }
})
const angle = (x: number) => String(x).replace("-", "−") + "°"

export function LqrBellman({ baseUrl }: { baseUrl?: string }) {
  const [future, setFuture] = useState(false)
  const [selected, setSelected] = useState(0)
  const [surface, setSurface] = useState(false)
  const row = choices[selected]!
  const score = future ? "total" : "immediate"
  const best = choices.reduce((p, c) => (p[score] < c[score] ? p : c))
  return (
    <section
      className={`${panel.root} not-prose`}
      aria-label="지금과 미래의 비용 비교"
    >
      <div className={styles.modes} role="group" aria-label="비용을 더할 범위">
        {[false, true].map((include) => (
          <button
            key={String(include)}
            type="button"
            aria-pressed={future === include}
            onClick={() => setFuture(include)}
          >
            {include ? "미래까지 합산" : "이번 비용만"}
          </button>
        ))}
      </div>
      <svg
        role="img"
        aria-label={`첫 입력별 ${future ? "전체" : "이번"} 비용. ${choices.map((c) => angle(c.a) + "에서 " + c[score]).join(", ")}`}
        viewBox="0 0 344 209"
        className={styles.chart}
      >
        <rect width="344" height="209" rx="10" fill="var(--study-panel)" />
        <g fontSize={13} fill="var(--study-ink)">
          <rect
            x="13"
            y="14"
            width="13"
            height="13"
            rx="2"
            fill="var(--study-blue)"
          />
          <text x="32" y="25">
            이번 비용
          </text>
          {future && (
            <>
              <rect
                x="111"
                y="14"
                width="13"
                height="13"
                rx="2"
                fill="var(--study-green)"
              />
              <text x="130" y="25">
                다음부터의 최소 비용
              </text>
            </>
          )}
          {choices.map((c, i) => {
            const y = 40 + 40 * i,
              width = c.immediate * 5
            return (
              <g key={c.a} transform={`translate(0 ${y})`}>
                {i === selected && (
                  <rect
                    x="4"
                    width="336"
                    height="36"
                    rx="6"
                    fill="var(--study-blue-soft)"
                    stroke="var(--study-muted)"
                  />
                )}
                <text x="37" y="23" textAnchor="end" fontWeight="bold">
                  {angle(c.a)}
                </text>
                <rect
                  x="46"
                  y="6"
                  width={width}
                  height="24"
                  fill="var(--study-blue)"
                />
                <text
                  x={46 + width / 2}
                  y="23"
                  fill="var(--study-bg)"
                  textAnchor="middle"
                >
                  {c.immediate}
                </text>
                {future && (
                  <>
                    <rect
                      x={46 + width}
                      y="6"
                      width={c.remaining * 5}
                      height="24"
                      fill="var(--study-green)"
                    />
                    {c.remaining >= 6 && (
                      <text
                        x={46 + width + c.remaining * 2.5}
                        y="23"
                        fill="var(--study-bg)"
                        textAnchor="middle"
                      >
                        {c.remaining}
                      </text>
                    )}
                  </>
                )}
                <text
                  x={53 + c[score] * 5}
                  y="23"
                  fontWeight="bold"
                  fill={c === best ? "var(--study-cyan)" : "var(--study-ink)"}
                >
                  {future ? c.total : ""}
                  {c === best ? " 최소" : ""}
                </text>
              </g>
            )
          })}
        </g>
      </svg>
      <div role="group" aria-label="첫 입력 선택" className={styles.actions}>
        {choices.map((c, i) => (
          <button
            key={c.a}
            type="button"
            aria-pressed={selected === i}
            onClick={() => setSelected(i)}
          >
            {angle(c.a)}
          </button>
        ))}
      </div>
      <div className={styles.detail} aria-live="polite">
        <strong>
          첫 입력 {angle(row.a)} → 다음 오차 {angle(row.next)}
        </strong>
        <div>
          이번 비용은 16 + {row.immediate - 16} = {row.immediate}입니다.
        </div>
        {future && (
          <div>
            다음부터는 2 × {row.next}² = {row.remaining}이 더 듭니다. 합은{" "}
            <b>{row.total}</b>입니다.
          </div>
        )}
        <div>
          가장 작은 비용은{" "}
          <b>
            {angle(best.a)}에서 {best[score]}
          </b>
          입니다.
        </div>
      </div>
      {future && (
        <>
          <button
            className={styles.surface}
            type="button"
            aria-expanded={surface}
            onClick={() => setSurface(!surface)}
          >
            {surface ? "3D 비용 곡면 닫기" : "3D 비용 곡면 열기"}
          </button>
          {surface && (
            <>
              <p>
                첫 입력 a = {angle(row.a)}에 이어 남은 오차의 절반을 되돌리는 b
                = {angle(row.b)}를 골랐습니다. 주황색 점에서 높이를 읽어 보세요.
              </p>
              <OsqpSurface
                baseUrl={baseUrl}
                bellman
                limit={3}
                hard={false}
                current={[row.a, row.b]}
                projected={null}
                solution={[-2, -1]}
              />
            </>
          )}
        </>
      )}
    </section>
  )
}
