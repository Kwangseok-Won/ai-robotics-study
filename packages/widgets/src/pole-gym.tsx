"use client"

/**
 * Gymnasium's InvertedPendulum-v5, one step() at a time. The reader pushes the cart by hand
 * and then lets two rules play the episode to its end. The states are those of the recorded
 * episodes (packages/kinematics/test/cart-pole-mppi.test.ts).
 */

import { useMemo, useState } from "react"

import {
  ENV_LIMIT,
  ENV_START,
  GEAR,
  envStep,
  type PoleState,
} from "@workspace/kinematics/cart-pole-mppi"

import { FrictionFigure, Values, Verdict, fmt } from "./friction-shared"
import { LeanChart, PoleScene } from "./pole-scene"

const rules = [
  { name: "밀지 않기", action: () => 0 },
  { name: "규칙 1: 기운 쪽으로", action: (s: PoleState) => 10 * s[1] },
  {
    name: "규칙 2: 속도와 위치도",
    action: (s: PoleState) => 10 * s[1] + 2 * s[3] + s[0] + s[2],
  },
]

interface Episode {
  states: PoleState[]
  /** Last action, limited as the environment does. */
  action: number | null
  reward: number
  total: number
  terminated: boolean
}

const fresh: Episode = {
  states: [ENV_START],
  action: null,
  reward: 0,
  total: 0,
  terminated: false,
}

function step(episode: Episode, asked: number): Episode {
  const action = Math.max(-3, Math.min(3, asked))
  const { state, reward, terminated } = envStep(episode.states.at(-1)!, action)
  return {
    states: [...episode.states, state],
    action,
    reward,
    total: episode.total + reward,
    terminated,
  }
}

/** The whole episode of one rule, from reset(). */
function play(rule: (state: PoleState) => number) {
  const states = [ENV_START]
  let last = fresh
  while (!last.terminated && states.length <= ENV_LIMIT) {
    const now = states.at(-1)!
    last = step({ ...last, states: [now] }, rule(now))
    states.push(last.states[1]!)
  }
  return { ...last, states }
}

const signed = (value: number, digits: number) =>
  fmt(value, digits).replace("-", "−")
const python = (value: boolean) => (value ? "True" : "False")

export function PoleGym() {
  const [episode, setEpisode] = useState(fresh)
  const { states, action, reward, total, terminated } = episode
  const steps = states.length - 1
  const truncated = steps >= ENV_LIMIT
  const over = terminated || truncated
  const now = states[steps]!
  const until = Math.max(30, steps)
  const line = useMemo(
    () => states.map((state, i) => [i, state[1]] as const),
    [states]
  )
  const verdict = terminated
    ? `${steps}번 만에 끝났습니다. 막대가 0.2 rad(약 11.5°)보다 많이 기울었습니다.`
    : truncated
      ? `${steps}번을 채워서 끝났습니다. 막대는 아직 서 있습니다.`
      : steps === 0
        ? "reset(seed=0)을 부른 직후입니다. 막대가 왼쪽으로 0.26° 기울어 있습니다."
        : `${steps}번 실행했습니다. 막대가 서 있습니다.`
  return (
    <FrictionFigure label="Gymnasium 환경 InvertedPendulum-v5 실습">
      <div className="choices" role="group" aria-label="행동을 골라 한 번 실행">
        {[-1, 0, 1].map((value) => (
          <button
            key={value}
            type="button"
            disabled={over}
            onClick={() => setEpisode(step(episode, value))}
          >
            {value < 0 ? "← 왼쪽 −1" : value > 0 ? "오른쪽 +1 →" : "0"}
          </button>
        ))}
      </div>
      <div className="choices" role="group" aria-label="규칙으로 끝까지 실행">
        <button type="button" onClick={() => setEpisode(fresh)}>
          reset
        </button>
        {rules.map((rule) => (
          <button
            key={rule.name}
            type="button"
            onClick={() => setEpisode(play(rule.action))}
          >
            {rule.name}
          </button>
        ))}
      </div>
      <Verdict tone={terminated ? "slip" : steps ? "stick" : "neutral"}>
        <span role="status">{verdict}</span>
      </Verdict>
      <div className="layout">
        <div>
          <PoleScene
            state={now}
            force={(action ?? 0) * GEAR}
            label={`수레는 ${signed(now[0], 2)} m에 있고 막대는 ${signed((now[1] * 180) / Math.PI, 1)}° 기울었습니다.`}
          />
          <LeanChart
            lines={[{ points: line, tone: "cone", width: 2.5 }]}
            until={until}
            ticks={[0, until / 2, until]}
            unit="번"
            top={14}
            limit
            label={`step을 ${steps}번 부르는 동안 막대가 기운 각도입니다. 빨간 점선은 에피소드가 끝나는 ±11.5°입니다.`}
          />
        </div>
        <div>
          <p className="call">
            <code>
              {action === null
                ? "env.reset(seed=0)"
                : `env.step([${fmt(action, 2)}])`}
            </code>
            {action !== null && <> → 힘 {signed(action * GEAR, 0)} N</>}
          </p>
          <Values
            items={[
              ["수레의 위치", `${signed(now[0], 3)} m`],
              ["막대의 각도", `${signed(now[1], 3)} rad`],
              ["수레의 속도", `${signed(now[2], 3)} m/s`],
              ["막대의 각속도", `${signed(now[3], 3)} rad/s`],
              ["reward", action === null ? "없음" : fmt(reward, 0)],
              ["terminated", action === null ? "없음" : python(terminated)],
              ["truncated", action === null ? "없음" : python(truncated)],
              ["보상의 합", fmt(total, 0)],
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .choices {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
          margin-bottom: 0.45rem;
        }
        button {
          flex: 1 1 auto;
          min-height: 2.75rem;
          padding: 0 0.6rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        button:disabled {
          opacity: 0.5;
          cursor: default;
        }
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        .call {
          margin: 0 0 0.4rem;
          font-variant-numeric: tabular-nums;
        }
        @container (min-width: 620px) {
          .layout {
            grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.5rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
