"use client"

import { useState } from "react"
import { dt, examplePlans } from "@workspace/kinematics/mujoco-mpc"
import panel from "./robot-digital-twin.module.css"
import { svgNum, svgPoints } from "./svg-number"

const forces = examplePlans[1]
const last = forces.length - 1
const duration = dt * forces.length
const times = Array.from({ length: forces.length + 1 }, (_, i) =>
  svgNum(i * dt)
)
const x = (t: number) => svgNum(40 + (288 * t) / duration)
const y = (u: number) => svgNum(100 - 62 * u)

// Compare both rules on identical knots. Integer slider ticks ensure that
// exact boundaries such as 0.60 s select the new force, never the old one.
export function forceAt(time: number) {
  const ticks = Math.round(100 * Math.max(0, Math.min(time, duration)))
  const spacing = Math.round(100 * dt)
  const i = Math.min(last, Math.floor(ticks / spacing))
  const fraction = (ticks - i * spacing) / spacing
  const held = forces[i]!
  const next = forces[i + 1] ?? held
  return { i, fraction, held, linear: held + fraction * (next - held) }
}

const knots = forces.map((u, i) => [x(times[i]!), y(u)] as const)
const linearPath = svgPoints([...knots, [x(duration), y(forces[last]!)]])
const teal = "var(--study-cyan)"
const orange = "var(--study-orange)"

export function MjpcSpline() {
  const [time, setTime] = useState(0.3)
  const { i, fraction, held, linear } = forceAt(time)
  const start = times[i]!
  const finish = times[i + 1]!
  const reading = `${time.toFixed(2)}초, 0차 유지 ${held.toFixed(2)} N, 선형 보간 ${linear.toFixed(2)} N`
  return (
    <section
      className={`${panel.root} not-prose`}
      aria-label="계획 A의 힘 보간"
    >
      <div className="readings">
        <span>
          <i />
          0차 유지
          <b>{held.toFixed(2)} N</b>
        </span>
        <span>
          <i className="dashed" />
          선형 보간
          <b>{linear.toFixed(2)} N</b>
        </span>
      </div>
      <svg viewBox="0 0 352 218" role="img" aria-label={reading}>
        <rect width="352" height="218" rx="10" fill="var(--study-bg)" />
        <rect
          x={x(start)}
          y="27"
          width={svgNum(x(finish) - x(start))}
          height="146"
          fill="var(--study-cyan-soft)"
        />
        <g fontSize="13" fill="var(--study-ink)">
          <text x="12" y="18">
            힘 (N)
          </text>
          <circle cx="291" cy="13" r="4" />
          <text x="301" y="18">
            제어점
          </text>
          {times.map((t) => (
            <g key={t}>
              <path d={`M${x(t)} 27v146`} stroke="var(--study-grid)" />
              <text x={x(t)} y="190" textAnchor="middle">
                {t.toFixed(1)}
              </text>
            </g>
          ))}
          {[-1, -0.5, 0, 0.5, 1].map((u) => (
            <g key={u}>
              <path
                d={`M40 ${y(u)}h288`}
                stroke={u === 0 ? "var(--study-line)" : "var(--study-grid)"}
              />
              <text x="30" y={y(u) + 4} textAnchor="end">
                {u}
              </text>
            </g>
          ))}
          <text x="184" y="210" textAnchor="middle">
            시각 (초)
          </text>
        </g>
        {knots.map(([cx, cy], k) => (
          <g key={cx}>
            <line
              x1={cx}
              x2={x(times[k + 1]!)}
              y1={cy}
              y2={cy}
              stroke={teal}
              strokeWidth="4"
            />
            {k < last && forces[k] !== forces[k + 1] && (
              <circle
                cx={x(times[k + 1]!)}
                cy={cy}
                r="3.5"
                fill="var(--study-bg)"
                stroke={teal}
                strokeWidth="2"
              />
            )}
          </g>
        ))}
        <polyline
          points={linearPath}
          stroke={orange}
          strokeWidth="3"
          strokeDasharray="6 4"
          fill="none"
        />
        {knots.map(([cx, cy]) => (
          <circle
            key={cx}
            cx={cx}
            cy={cy}
            r="4.5"
            stroke="var(--study-bg)"
            fill="var(--study-ink)"
          />
        ))}
        <path
          d={`M${x(time)} 27v146`}
          stroke="var(--study-ink)"
          strokeDasharray="3 3"
          strokeWidth="1.5"
        />
        <rect
          x={svgNum(x(time) - 7)}
          y={y(held) - 7}
          width="14"
          height="14"
          rx="2"
          fill={teal}
          stroke="var(--study-bg)"
          strokeWidth="1.5"
        />
        <circle
          cx={x(time)}
          cy={y(linear)}
          r="4.5"
          fill={orange}
          stroke="var(--study-bg)"
          strokeWidth="1.5"
        />
      </svg>
      <label className={panel.controls}>
        시각
        <input
          type="range"
          min={0}
          max={duration}
          step={0.01}
          value={time}
          aria-label="계획 안의 시각"
          aria-valuetext={reading}
          onChange={(event) => setTime(event.currentTarget.valueAsNumber)}
        />
        <b>{time.toFixed(2)}초</b>
      </label>
      <div className={panel.modes} role="group" aria-label="시각 바로 선택">
        {[0.3, 0.4, 0.5].map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={time === t}
            onClick={() => setTime(t)}
          >
            {t.toFixed(2)}초
          </button>
        ))}
      </div>
      <div className="hint">
        {i === last
          ? "마지막 제어점 이후에는 두 방법 모두 마지막 힘을 유지합니다."
          : held === forces[i + 1]
            ? `두 제어점의 힘이 모두 ${held} N입니다. 이 구간에서는 두 선이 겹칩니다.`
            : `옅은 파란색 구간은 ${start.toFixed(2)}초부터 ${finish.toFixed(2)}초까지입니다. 선형 보간은 ${held} N에서 ${forces[i + 1]} N까지의 변화량을 ${Math.round(fraction * 100)}% 반영합니다.`}
      </div>
      <style jsx>{`
        .readings {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          text-align: center;
          font-size: 0.88rem;
        }
        .readings b {
          display: block;
          font-size: 1.2rem;
        }
        .readings span + span {
          border-left: 1px solid var(--panel-border);
        }
        i {
          display: inline-block;
          width: 1.6rem;
          border-top: 3px solid var(--study-cyan);
          vertical-align: middle;
          margin-right: 0.4rem;
        }
        i.dashed {
          border-top: 3px dashed var(--study-orange);
        }
        svg {
          display: block;
          width: 100%;
          max-width: 32rem;
          margin: 0.65rem auto 0;
        }
        .hint {
          margin-top: 0.7rem;
          font-size: 0.9rem;
          word-break: keep-all;
        }
      `}</style>
    </section>
  )
}
