"use client"

import { useState } from "react"
import {
  contactPlan,
  footLimit,
  type Support,
} from "@workspace/kinematics/cheetah-contact"
import panel from "./robot-digital-twin.module.css"
import { svgNum, svgPoints } from "./svg-number"

const labels = { 4: "네 발", 2: "두 발", 1: "한 발" }
const feet = ["왼앞", "오른앞", "왼뒤", "오른뒤"]
const force = (n: number) => `${Number(n.toFixed(4))} N`

export function CheetahContact() {
  const [count, setCount] = useState<Support>(4)
  const [flight, setFlight] = useState(false)
  const [weight, setWeight] = useState(3)
  const { steps, requested } = contactPlan(count, flight, weight)
  const capped = requested > count * footLimit

  return (
    <section
      className={`${panel.root} not-prose`}
      aria-label="Cheetah 3 접촉 힘 실습"
    >
      <div className="start">
        <strong>처음에 땅을 딛는 발</strong>
        <button
          type="button"
          onClick={() => {
            setCount(4)
            setFlight(false)
            setWeight(3)
          }}
        >
          처음으로
        </button>
      </div>
      <div
        className={panel.modes}
        role="group"
        aria-label="처음에 땅을 딛는 발"
      >
        {([4, 2, 1] as const).map((n) => (
          <button
            type="button"
            key={n}
            aria-pressed={n === count}
            onClick={() => setCount(n)}
          >
            {labels[n]}
          </button>
        ))}
      </div>
      <strong className="next">40 ms 뒤의 발 상태</strong>
      <div className="pair" role="group" aria-label="40 ms 뒤의 발 상태">
        <button
          type="button"
          aria-pressed={!flight}
          onClick={() => setFlight(false)}
        >
          계속 접촉
        </button>
        <button
          type="button"
          aria-pressed={flight}
          onClick={() => setFlight(true)}
        >
          모두 공중
        </button>
      </div>
      <label className={panel.controls}>
        끝 속도 가중치
        <input
          type="range"
          aria-label="끝 속도 가중치"
          min="1"
          max="5"
          step="1"
          value={weight}
          onChange={(e) => setWeight(e.currentTarget.valueAsNumber)}
        />
        <b>w = {weight}</b>
      </label>
      <div className="pair">
        {steps.map((step, index) => (
          <div key={index} className="interval">
            <strong>{index === 0 ? "첫 40 ms" : "다음 40 ms"}</strong>
            <span>수직 반력의 합</span>
            <b className="total">{force(step.total)}</b>
            <svg
              viewBox="0 0 200 155"
              role="img"
              aria-label={step.forces
                .map((f, i) => `${feet[i]}발 ${force(f)}`)
                .join(", ")}
            >
              <path d="M3 121H197" stroke="currentColor" strokeWidth="2" />
              <path
                d="M3 13H197"
                stroke="currentColor"
                opacity="0.55"
                strokeDasharray="4 4"
              />
              {step.forces.map((f, i) => {
                const x = 25 + 50 * i
                const tip = 121 - (108 * f) / footLimit
                return (
                  <g key={i} fill="currentColor">
                    {f > 0 ? (
                      <g className="push">
                        <line
                          x1={x}
                          x2={x}
                          y1="121"
                          y2={svgNum(tip + 6)}
                          stroke="currentColor"
                          strokeWidth="5"
                        />
                        <polygon
                          points={svgPoints([
                            [x, tip],
                            [x - 8, tip + 10],
                            [x + 8, tip + 10],
                          ])}
                        />
                        <circle cx={x} cy="121" r="5" />
                      </g>
                    ) : (
                      <circle
                        cx={x}
                        cy="100"
                        r="5"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="none"
                      />
                    )}
                    <text x={x} y="146" fontSize="15" textAnchor="middle">
                      {feet[i]}
                    </text>
                  </g>
                )
              })}
            </svg>
            <span>{step.total ? "딛는 발 하나당" : "모든 발이 뜹니다"}</span>
            <b>{force(step.total / count)}</b>
            <span>{index === 0 ? 40 : 80} ms 때 수직 속도</span>
            <b>{step.speed.toFixed(6)} m/s</b>
          </div>
        ))}
      </div>
      <p className={panel.note}>
        화살표는 발이 받는 힘입니다. 위 점선은 발 하나의 상한 {footLimit}{" "}
        N입니다. 빈 원은 땅에서 떨어진 발입니다. 속도가 음수이면 몸체가
        내려갑니다.
      </p>
      <div className="reading" role="status">
        {capped
          ? `상한을 두지 않으면 첫 구간의 힘은 ${force(requested)}입니다. 한 발의 상한은 ${footLimit} N입니다. 가중치를 1로 낮춰 보세요.`
          : flight
            ? `다음 구간에 중력만 작용합니다. 첫 구간에 ${force(steps[0].total)}으로 몸체를 미리 밀어 올립니다.`
            : `두 구간 모두 무게를 받칩니다. ${labels[count]}에 걸리는 힘의 합은 ${force(steps[0].total)}입니다. ‘모두 공중’을 눌러 보세요.`}
        {count === 1 && " 한 발로 균형을 잡을 수 있는지는 계산하지 않습니다."}
      </div>
      <style jsx>{`
        .start {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.4rem;
        }
        .next {
          display: block;
          margin: 0.9rem 0 0.4rem;
        }
        .pair {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.5rem;
        }
        .interval {
          text-align: center;
          padding: 0.65rem 0.15rem;
          background: var(--panel-bg);
          border-radius: 0.6rem;
          font-size: clamp(0.8rem, 3.45vw, 0.95rem);
        }
        .interval span {
          display: block;
          margin-top: 0.45rem;
        }
        .total {
          display: block;
          color: var(--accent-text);
          font-size: clamp(1.15rem, 4vw, 1.45rem);
        }
        svg {
          display: block;
          width: 100%;
          max-width: 15rem;
          margin: 0.35rem auto;
        }
        .push {
          color: var(--accent-text);
          fill: currentColor;
        }
        p {
          margin: 0.75rem 0;
        }
        .reading {
          background: var(--active-bg);
          color: var(--accent-text);
          padding: 0.75rem;
          border-radius: 0.6rem;
          word-break: keep-all;
        }
      `}</style>
    </section>
  )
}
