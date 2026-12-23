"use client"

/**
 * The same controller with more plans or fewer threads. Planning takes as long as the
 * humanoid rollouts measured on the learner's computer, the command leaves at the next tick
 * of 10 ms, and the pole keeps falling in the meantime.
 */

import { useId, useMemo, useState } from "react"

import {
  COUNTS,
  HELD,
  KNOCK_TIME,
  PLANNING_MS,
  SECONDS,
  STEP,
  balance,
  ticksLate,
  type Threads,
} from "@workspace/kinematics/cart-pole-mppi"

import {
  FrictionFigure,
  Legend,
  Playback,
  RadioChoices,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { LeanChart, PoleScene } from "./pole-scene"
import { svgLine, svgNum } from "./svg-number"

const THREADS = [1, 5, 12] as const
const TICK_MS = 1000 * STEP
const milliseconds = (value: number) => fmt(value, value < 10 ? 1 : 0)

/** When each round plans, and when its force acts. */
function Timing({ planning, late }: { planning: number; late: number }) {
  const span = Math.max(100, 2 * late * TICK_MS)
  const x = (time: number) => 44 + (306 * time) / span
  const rounds = Array.from({ length: Math.ceil(span / (late * TICK_MS)) })
  const ready = late * TICK_MS
  return (
    <svg
      viewBox="0 0 360 104"
      role="img"
      aria-label={`계획에 ${milliseconds(planning)} ms가 걸려 측정하고 ${ready} ms 뒤에 힘이 바뀝니다. 그 힘을 다시 ${ready} ms 동안 씁니다.`}
    >
      {Array.from({ length: span / TICK_MS + 1 }, (_, i) => (
        <line
          key={i}
          className="tick"
          {...svgLine([x(10 * i), 8], [x(10 * i), 82])}
        />
      ))}
      <text x="0" y="29">
        계획
      </text>
      <text x="0" y="65">
        힘
      </text>
      {rounds.map((_, i) => {
        const from = i * ready
        return (
          <g key={i} className={i % 2 ? "odd" : "even"}>
            <rect
              x={svgNum(x(from))}
              y="14"
              width={svgNum(Math.max(2, x(from + planning) - x(from)))}
              height="22"
              rx="3"
            />
            {i < 9 && (
              <text
                className="round"
                x={svgNum(x(from + planning / 2))}
                y="29"
                textAnchor="middle"
              >
                {i + 1}
              </text>
            )}
            {from + ready < span && (
              <rect
                className="force"
                x={svgNum(x(from + ready))}
                y="50"
                width={svgNum(x(from + 2 * ready) - x(from + ready) - 1)}
                height="22"
                rx="3"
              />
            )}
            {from + ready < span && (
              <text
                className="number"
                x={svgNum(x(from + 1.5 * ready))}
                y="65.5"
                textAnchor="middle"
              >
                {i + 1}
              </text>
            )}
          </g>
        )
      })}
      {[0, span / 2, span].map((time) => (
        <text
          key={time}
          x={svgNum(x(time))}
          y="98"
          textAnchor={time === span ? "end" : "middle"}
        >
          {time === span ? `${time} ms` : time}
        </text>
      ))}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }
        .tick {
          stroke: color-mix(in srgb, currentColor 16%, transparent);
        }
        .even {
          --round: var(--fr-normal);
        }
        .odd {
          --round: var(--fr-circumscribed);
        }
        rect {
          fill: var(--round);
        }
        .force {
          fill: color-mix(in srgb, var(--round) 30%, var(--fr-gap));
          stroke: var(--round);
        }
        .number,
        .round {
          fill: currentColor;
          font-size: 11px;
          font-weight: 600;
        }
        .round {
          fill: var(--fr-gap);
        }
      `}</style>
    </svg>
  )
}

export function LatePlans() {
  const id = useId()
  const [threads, setThreads] = useState<Threads>(5)
  const [column, setColumn] = useState(3)
  const [from, setFrom] = useState<keyof typeof HELD>("measured")
  const [seed, setSeed] = useState(1)
  const [counted, setCounted] = useState(false)
  const count = COUNTS[column]!
  const planning = PLANNING_MS[threads][column]!
  const late = ticksLate(planning)
  const run = useMemo(
    () => balance({ count, late, seed, ahead: from === "predicted" }),
    [count, late, seed, from]
  )
  const held = HELD[from]
  const { frames, fell } = run
  const last = frames.length - 1
  const { step, reset, controls } = usePlayback(last, STEP)
  const line = useMemo(
    () => frames.map(({ state }, i) => [i * STEP, state[1]] as const),
    [frames]
  )
  const { state, force } = frames[step]!
  const lean = (state[1] * 180) / Math.PI
  const widest = Math.max(
    ...frames
      .slice(KNOCK_TIME / STEP)
      .map((frame) => (Math.abs(frame.state[1]) * 180) / Math.PI)
  )
  const verdict = fell
    ? `${fmt(last * STEP, 2)}초에 쓰러졌습니다.${last * STEP < KNOCK_TIME ? " 아직 밀치기도 전입니다." : ""}`
    : `${SECONDS}초 동안 버텼습니다. 밀친 뒤 가장 크게 기운 각도는 ${fmt(widest, 1)}°입니다.`
  return (
    <FrictionFigure label="계산이 늦으면 막대가 쓰러지는지 확인하는 실습">
      <div className="settings">
        <table>
          <caption>한 번 계획하는 데 걸리는 시간 (ms)</caption>
          <thead>
            <tr>
              <th scope="col">후보</th>
              {COUNTS.map((value) => (
                <th key={value} scope="col">
                  {value}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {THREADS.map((n) => (
              <tr key={n}>
                <th scope="row">스레드 {n}</th>
                {PLANNING_MS[n].map((value, i) => (
                  <td key={value}>
                    <button
                      type="button"
                      aria-pressed={n === threads && i === column}
                      aria-label={`스레드 ${n}개, 후보 ${COUNTS[i]}개. 계획에 ${milliseconds(value)} ms${counted ? `, 20번 중 ${held[n][i]}번 버팀` : ""}`}
                      onClick={() => {
                        setThreads(n)
                        setColumn(i)
                        reset()
                      }}
                    >
                      {milliseconds(value)}
                      {counted && <b>{held[n][i]}/20</b>}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <RadioChoices
        name={`${id}-from`}
        label="계획을 시작하는 상태"
        value={from}
        options={[
          { value: "measured", label: "방금 측정한 상태" },
          { value: "predicted", label: "힘이 바뀔 때의 상태를 예측" },
        ]}
        onChange={(value) => {
          setFrom(value)
          reset()
        }}
      />
      <Verdict tone={fell ? "slip" : "stick"}>
        <span role="status">{verdict}</span>
      </Verdict>
      <div className="layout">
        <div>
          <PoleScene
            state={state}
            force={force}
            label={`${fmt(step * STEP, 2)}초의 수레와 막대. 막대가 ${fmt(lean, 1).replace("-", "−")}° 기울었습니다.`}
          />
          <Playback>{controls}</Playback>
        </div>
        <div>
          <LeanChart
            lines={[{ points: line, tone: "cone", width: 2.5 }]}
            until={SECONDS}
            ticks={[0, 2, 4, 6]}
            unit="초"
            top={14}
            limit
            now={step * STEP}
            label={`시간에 따른 막대의 각도. ${verdict}`}
          />
          <Timing planning={planning} late={late} />
          <Values
            items={[
              ["계획에 걸리는 시간", `${milliseconds(planning)} ms`],
              ["측정하고 힘이 바뀌기까지", `${late * TICK_MS} ms`],
              [
                "지금 쓰는 힘이 본 상태",
                `${late * TICK_MS}~${2 * late * TICK_MS} ms 전`,
              ],
            ]}
          />
        </div>
      </div>
      <Legend
        items={[
          { tone: "tangent", label: "수레를 미는 힘", shape: "line" },
          { tone: "slip", label: "쓰러진 것으로 보는 각도", shape: "dash" },
        ]}
      />
      <div className="more">
        <button
          type="button"
          onClick={() => {
            setSeed((seed % 20) + 1)
            reset()
          }}
        >
          다른 난수로 ({seed}/20)
        </button>
        <button
          type="button"
          aria-expanded={counted}
          onClick={() => setCounted(!counted)}
        >
          {counted ? "20번의 결과 가리기" : "20번씩 시험한 결과 보기"}
        </button>
      </div>
      <style jsx>{`
        .settings {
          overflow-x: auto;
          margin-bottom: 0.6rem;
        }
        table {
          display: table;
          width: 100%;
          margin: 0;
          border-collapse: separate;
          border-spacing: 3px;
          font-variant-numeric: tabular-nums;
        }
        caption {
          padding-bottom: 0.25rem;
          text-align: left;
          font-weight: 600;
        }
        tr {
          border: none;
          background: transparent;
        }
        th,
        td {
          padding: 0;
          border: none;
          background: transparent;
          text-align: center;
          font-size: 0.8rem;
        }
        th {
          color: var(--fr-muted);
          font-weight: 500;
          white-space: nowrap;
        }
        td button {
          display: grid;
          place-content: center;
          width: 100%;
          min-width: 2.2rem;
          min-height: 2.75rem;
          padding: 0.15rem 0;
          line-height: 1.25;
        }
        button {
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        td button b {
          font-size: 0.72rem;
        }
        button[aria-pressed="true"] {
          border-color: var(--fr-accent);
          background: color-mix(in srgb, var(--fr-accent) 18%, transparent);
          font-weight: 600;
        }
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        .more {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
          margin-top: 0.7rem;
        }
        .more button {
          flex: 1 1 auto;
          min-height: 2.75rem;
          padding: 0 0.7rem;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
