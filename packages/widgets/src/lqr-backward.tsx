"use client"

import { useState } from "react"
import { jointLqrHorizon } from "@workspace/kinematics/lqr-mpc"
import panel from "./robot-digital-twin.module.css"
import styles from "./lqr-backward.module.css"

const steps = ["P₂", "K₁", "K₀", "a", "b"]
const subs = ["₀", "₁", "₂"]
const times = [0, 1, 2] as const

// For these two plans every quantity, including the stage costs, is an
// integer or a multiple of 1/2, 1/3 or 1/9. Keep the displayed sums exact.
function fraction(n: number) {
  for (const d of [1, 2, 3, 9]) {
    const top = Math.round(n * d)
    if (Math.abs(top / d - n) < 1e-10) {
      return String(top).replace("-", "−") + (d === 1 ? "" : "/" + d)
    }
  }
  throw new RangeError("Unexpected denominator in the two-step example.")
}

export function backwardPass(matched: boolean) {
  const plan = jointLqrHorizon(2, 2, matched)
  const { inputs, states, terminal, values, gains } = plan
  const costs = inputs.map((u, k) => states[k]! ** 2 + 2 * u ** 2)
  costs.push(terminal * states[2]! ** 2)
  const total = costs.reduce((a, b) => a + b, 0)
  const p = values.map(fraction)
  const gain = gains.map(fraction)
  const x = states.map(fraction)
  const u = inputs.map(fraction)
  const cost = costs.map(fraction)
  const sum = fraction(total)
  return { plan, costs, total, p, gain, x, u, cost, sum }
}

type Pass = ReturnType<typeof backwardPass>

function explain(pass: Pass, step: number) {
  const { p, gain, x, u, cost, sum } = pass
  const matched = pass.plan.terminal > 0
  if (step === 0)
    return {
      title: "끝 계수부터 정합니다",
      lines: [`P₂ = ${p[2]}`, `끝 비용 = ${p[2]} × x₂²`],
      note: matched
        ? "끝 오차가 1°라면 비용은 2입니다. 종료 뒤에도 오차를 줄이는 데 드는 최소 비용을 반영합니다."
        : "끝 오차가 얼마든 끝 비용은 0입니다. 다음 단계에서 이 계수로 마지막 이득을 구하세요.",
    }
  if (step < 3) {
    const k = 2 - step
    const next = p[k + 1]!
    return {
      title: `다음 계수 P${subs[k + 1]} = ${next}에서 출발합니다`,
      lines: [
        `K${subs[k]} = ${next} / (2 + ${next}) = ${gain[k]}`,
        `P${subs[k]} = 1 + 2 × ${gain[k]} = ${p[k]}`,
      ],
      note: matched
        ? "다음 계수와 현재 계수가 모두 2입니다. 한 구간을 거슬러 올라가도 이득은 1/2입니다."
        : k === 1
          ? "마지막에 움직이면 입력 비용만 늘어납니다. 이득은 0이어도 이 구간의 시작 오차에 대한 비용은 남습니다."
          : "첫 구간에서 오차를 줄이면 둘째 구간의 비용이 줄어듭니다. 두 이득을 구했으니 이제 4°에서 출발하세요.",
    }
  }
  const k = step - 3
  const move = u[k]!
  const add = move.startsWith("−") ? "− " + move.slice(1) : "+ " + move
  return {
    title: `현재 오차 x${subs[k]} = ${x[k]}°에 이득 K${subs[k]}을 적용합니다`,
    lines: [
      move === "0"
        ? "b = −K₁ × x₁ = 0°"
        : `${steps[step]} = −(${gain[k]}) × ${x[k]}° = ${move}°`,
      `x${subs[k + 1]} = ${x[k]}° ${add}° = ${x[k + 1]}°`,
      `구간 비용 = (${x[k]})² + 2 × (${move})² = ${cost[k]}`,
      ...(k === 1 ? [`끝 비용 = ${p[2]} × (${x[2]})² = ${cost[2]}`] : []),
    ],
    note:
      k === 0
        ? "구간 비용은 움직이기 전 오차와 이번 입력으로 계산합니다. 다음 구간은 방금 구한 오차에서 시작합니다."
        : `처음 오차로 구해도 P₀ × 4² = ${sum}입니다. 끝 계수를 바꿔 마지막 오차를 비교해 보세요.`,
  }
}

function Diagram({ pass, step }: { pass: Pass; step: number }) {
  const rows = times.map((k) => {
    const planned = step >= 2 - k
    const moved = step >= 3 + k
    const arrived = k === 0 || step >= 2 + k
    const gain =
      k === 2 ? "끝 계수" : `K${subs[k]} = ${planned ? pass.gain[k] : "?"}`
    const coefficient = `P${subs[k]} = ${planned ? pass.p[k] : "?"}`
    const state = `x${subs[k]} = ${arrived ? pass.x[k] + "°" : "?"}`
    const command =
      k === 2 ? "종료" : `${steps[3 + k]} = ${moved ? pass.u[k] + "°" : "?"}`
    const label = ["첫 구간 비용", "둘째 구간 비용", "끝 비용"][k]
    const amount = (k === 2 ? arrived : moved) ? pass.cost[k] : "?"
    return {
      planned,
      moved,
      arrived,
      coefficient,
      gain,
      state,
      command,
      label,
      amount,
    }
  })
  const summary = rows
    .map((r) => [r.coefficient, r.gain].join(", "))
    .reverse()
    .concat(rows.map((r) => `${r.state}, ${r.command}, ${r.label} ${r.amount}`))
    .join(". ")
  return (
    <svg
      className={styles.plot}
      viewBox="0 0 348 264"
      role="img"
      aria-label={summary}
      textAnchor="middle"
      fontSize="16"
      fontWeight="600"
    >
      <rect width="348" height="264" rx="12" fill="var(--study-bg)" />
      <text x="174" y="23" fill="var(--study-cyan)">
        ← 끝에서 처음으로 이득 구하기
      </text>
      <text x="174" y="119" fill="var(--study-blue)">
        처음부터 입력 적용하기 →
      </text>
      {rows.map((r, k) => (
        <g key={k} transform={`translate(${54 + 120 * k} 0)`}>
          <g fill={r.planned ? "var(--study-cyan)" : "var(--study-muted)"}>
            <rect
              x="-48"
              y="34"
              width="96"
              height="58"
              rx="8"
              stroke={r.planned ? "var(--study-cyan)" : "var(--study-line)"}
              strokeDasharray={r.planned ? undefined : "4 3"}
              strokeWidth={step === 2 - k ? 3 : 1}
              fill={
                r.planned ? "var(--study-green-soft)" : "var(--study-panel)"
              }
            />
            <text y="57">{r.coefficient}</text>
            <text y="80">{r.gain}</text>
          </g>
          <g fill={r.arrived ? "var(--study-blue)" : "var(--study-muted)"}>
            <rect
              x="-48"
              y="130"
              width="96"
              height="58"
              rx="8"
              stroke={r.arrived ? "var(--study-blue)" : "var(--study-line)"}
              strokeDasharray={r.arrived ? undefined : "4 3"}
              strokeWidth={step === 3 + k ? 3 : 1}
              fill={r.arrived ? "var(--study-blue-soft)" : "var(--study-panel)"}
            />
            <text y="153">{r.state}</text>
            <text y="176">{r.command}</text>
          </g>
          {k < 2 && (
            <g
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                d="M68 63H52l6 -6M52 63l6 6"
                stroke={r.planned ? "var(--study-cyan)" : "var(--study-line)"}
              />
              <path
                d="M52 159H68l-6 -6M68 159l-6 6"
                stroke={r.moved ? "var(--study-blue)" : "var(--study-line)"}
              />
            </g>
          )}
          <rect
            x="-48"
            y="200"
            width="96"
            height="56"
            rx="8"
            fill="var(--study-orange-soft)"
          />
          <g fill="var(--study-orange)">
            <text y="221" fontSize="13">
              {r.label}
            </text>
            <text y="245">{r.amount}</text>
          </g>
        </g>
      ))}
    </svg>
  )
}

export function LqrBackward() {
  const [matched, setMatched] = useState(false)
  const [step, setStep] = useState(0)
  const pass = backwardPass(matched)
  const { title, lines, note } = explain(pass, step)
  return (
    <section
      className={`${panel.root} ${styles.lab} not-prose`}
      aria-label="두 구간의 이득과 입력 계산"
    >
      <div className={styles.terminal} role="group" aria-label="끝 비용의 계수">
        <strong>끝 계수</strong>
        {[0, 2].map((p) => (
          <button
            type="button"
            key={p}
            aria-pressed={pass.plan.terminal === p}
            onClick={() => setMatched(p === 2)}
          >
            P₂ = {p}
          </button>
        ))}
      </div>
      <div className={styles.columns}>
        <Diagram step={step} pass={pass} />
        <div>
          <div className={panel.times} role="group" aria-label="계산 단계 선택">
            {steps.map((label, i) => (
              <button
                type="button"
                key={label}
                aria-pressed={step === i}
                onClick={() => setStep(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className={styles.nav}>
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep(step - 1)}
            >
              이전 단계
            </button>
            <b>{step + 1} / 5</b>
            <button
              type="button"
              disabled={step === 4}
              onClick={() => setStep(step + 1)}
            >
              다음 단계
            </button>
          </div>
          <div className={styles.card} aria-live="polite" aria-atomic="true">
            <strong>{title}</strong>
            <div className={styles.formulas}>
              {lines.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
            {step === 4 && (
              <div className={styles.total}>
                <strong>총비용 {pass.sum}</strong>
                <div>
                  {pass.cost.join(" + ")} = {pass.sum}
                </div>
              </div>
            )}
            <div>{note}</div>
          </div>
        </div>
      </div>
    </section>
  )
}
