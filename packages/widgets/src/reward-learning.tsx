"use client"

/**
 * The grid world of Ng, Harada and Russell (1999), learned in the browser: without help, with
 * the difference of a potential, and with points for coming closer only.
 */

import { useEffect, useId, useMemo, useState } from "react"

import {
  SIDE,
  drive,
  learn,
  wants,
  type Help,
} from "@workspace/kinematics/reward-design"

import { RadioChoices, Values, Verdict, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Rule = Exclude<Help, "half">

const RULES: readonly { value: Rule; label: string; short: string }[] = [
  { value: "none", label: "없음", short: "도움 없음" },
  {
    value: "full",
    label: "가까워지면 더하고 멀어지면 빼기",
    short: "더하고 빼기",
  },
  { value: "closer", label: "가까워질 때만 더하기", short: "더하기만" },
]
const RATES = ["0.02", "0.2"] as const
type Rate = (typeof RATES)[number]

/** Settings of the paper, except for the limit of 1000 steps. */
export const SETTING = { runs: 40, trials: 500, seed: 1, most: 1000 } as const
/** Longest test drive, and the random numbers of the first one. */
const WATCHED = 100
export const FIRST_DRIVE = 7
/** Trials that one point of the chart averages. */
const BIN = 5

export interface Learned {
  /** Mean steps of every five trials in a row. */
  steps: number[]
  /** Mean steps of the last twenty trials. */
  end: number
  /** Action values of the last robot. */
  values: number[]
}

export const testDrive = (values: readonly number[], seed: number) =>
  drive(values, { seed, most: WATCHED })

export function teach(rule: Rule, rate: number): Learned {
  const { steps, values } = learn(rule, { ...SETTING, rate })
  const mean = (part: number[]) =>
    part.reduce((sum, value) => sum + value, 0) / part.length
  return {
    steps: Array.from({ length: SETTING.trials / BIN }, (_, i) =>
      mean(steps.slice(BIN * i, BIN * (i + 1)))
    ),
    end: mean(steps.slice(-20)),
    values,
  }
}

/** Steps over the trials, one line for each rule that was tried. */
function Curves({
  shown,
  rule,
}: {
  shown: Partial<Record<Rule, Learned>>
  rule: Rule
}) {
  const highest = Math.max(
    ...Object.values(shown).flatMap(({ steps }) => steps),
    0
  )
  const top = highest > 600 ? 1000 : 600
  const x = (trial: number) => 38 + (284 * trial) / SETTING.trials
  const y = (steps: number) => 138 - (122 * steps) / top
  const chosen = shown[rule]
  return (
    <svg
      viewBox="0 0 330 160"
      role="img"
      aria-label={
        chosen
          ? `연습한 횟수에 따른 걸음 수. 처음 다섯 번은 평균 ${fmt(chosen.steps[0]!, 0)}걸음, 마지막 스무 번은 평균 ${fmt(chosen.end, 0)}걸음입니다.`
          : "연습한 횟수에 따른 걸음 수. 계산하고 있습니다."
      }
    >
      {[0, top / 2, top].map((steps) => (
        <g key={steps}>
          <line
            className="grid"
            {...svgLine([38, y(steps)], [322, y(steps)])}
          />
          <text x="32" y={svgNum(y(steps) + 4)} textAnchor="end">
            {steps}
          </text>
        </g>
      ))}
      {[0, 250, 500].map((trial) => (
        <text
          key={trial}
          x={x(trial)}
          y="155"
          textAnchor={trial === 500 ? "end" : "middle"}
        >
          {trial === 500 ? "500번째 연습" : trial}
        </text>
      ))}
      {RULES.map(({ value }) => {
        const learned = shown[value]
        return (
          learned && (
            <polyline
              key={value}
              className={`${value} ${value === rule ? "chosen" : ""}`}
              points={svgPoints(
                learned.steps.map((steps, i) => [x(BIN * (i + 0.5)), y(steps)])
              )}
            />
          )
        )
      })}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0 auto;
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        polyline {
          fill: none;
          stroke-width: 1.5px;
          stroke-linejoin: round;
          opacity: 0.55;
        }
        .chosen {
          stroke-width: 3px;
          opacity: 1;
        }
        .none {
          stroke: var(--fr-weight);
        }
        .full {
          stroke: var(--fr-stick);
        }
        .closer {
          stroke: var(--fr-slip);
        }
      `}</style>
    </svg>
  )
}

const CELL = 20
const center = (cell: number) =>
  [
    CELL * ((cell % SIDE) + 0.5),
    CELL * (SIDE - Math.floor(cell / SIDE) - 0.5),
  ] as const
/** Turns of an arrow that points to the right: right, up, left, down. */
const TURNS = [0, -90, 180, 90]

const arrives = (path: readonly number[]) => path.at(-1) === SIDE * SIDE - 1

/** What the last robot learned: its favourite direction in every square, and a test drive. */
function Floor({
  arrows,
  path,
}: {
  arrows: readonly (number | null)[]
  path: readonly number[]
}) {
  const arrived = arrives(path)
  return (
    <svg
      viewBox="-1 -1 202 202"
      role="img"
      aria-label={
        arrived
          ? `가로세로 10칸인 바닥. 시험 주행에서 로봇이 ${path.length - 1}걸음에 목적지에 도착했습니다.`
          : `가로세로 10칸인 바닥. 시험 주행에서 로봇이 ${path.length - 1}걸음을 걷고도 목적지에 없습니다.`
      }
    >
      {Array.from({ length: SIDE + 1 }, (_, i) => (
        <g key={i} className="grid">
          <line {...svgLine([CELL * i, 0], [CELL * i, 200])} />
          <line {...svgLine([0, CELL * i], [200, CELL * i])} />
        </g>
      ))}
      <rect className="goal" x="181" y="1" width="18" height="18" />
      {arrows.map((move, cell) => {
        const [x, y] = center(cell)
        return (
          move !== null &&
          cell !== SIDE * SIDE - 1 && (
            <path
              key={cell}
              className="arrow"
              d="M-5 0H3M0 -3L3.5 0L0 3"
              transform={`translate(${x} ${y}) rotate(${TURNS[move]})`}
            />
          )
        )
      })}
      <polyline
        className={arrived ? "way" : "way lost"}
        points={svgPoints(path.map(center))}
      />
      <circle className="start" {...svgCircle(center(0), 5)} />
      <circle
        className={arrived ? "robot" : "robot lost"}
        {...svgCircle(center(path.at(-1)!), 5)}
      />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 15rem;
          margin: 0 auto;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 16%, transparent);
        }
        .goal {
          fill: color-mix(in srgb, var(--fr-tangent) 55%, transparent);
        }
        .arrow {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1.2px;
        }
        .way {
          fill: none;
          stroke: var(--fr-stick);
          stroke-width: 3px;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        .way.lost {
          stroke: var(--fr-slip);
        }
        .start {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 2px;
        }
        .robot {
          fill: var(--fr-stick);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .robot.lost {
          fill: var(--fr-slip);
        }
      `}</style>
    </svg>
  )
}

export function RewardLearning() {
  const id = useId()
  const [rule, setRule] = useState<Rule>("none")
  const [rate, setRate] = useState<Rate>("0.02")
  const [done, setDone] = useState<
    Record<Rate, Partial<Record<Rule, Learned>>>
  >({ "0.02": {}, "0.2": {} })
  const [seed, setSeed] = useState(FIRST_DRIVE)
  const shown = done[rate]
  const learned = shown[rule]
  const arrows = useMemo(
    () => (learned ? wants(learned.values) : []),
    [learned]
  )
  const path = useMemo(
    () => (learned ? testDrive(learned.values, seed) : [0]),
    [learned, seed]
  )

  useEffect(() => {
    if (learned) return
    // Let the browser show the new setting before the calculation blocks it.
    const timer = setTimeout(() => {
      const result = teach(rule, Number(rate))
      setDone((all) => ({ ...all, [rate]: { ...all[rate], [rule]: result } }))
    }, 30)
    return () => clearTimeout(timer)
  }, [learned, rule, rate])

  return (
    <RebuiltFigure
      label="도움 점수를 바꿔 가며 로봇에게 길을 가르치는 실습"
      title="도움 점수를 주면 길을 더 빨리 배울까요?"
      source={{
        name: "Ng 외, Policy invariance under reward transformations, 6쪽 그림 1(a)",
        href: "https://people.eecs.berkeley.edu/~russell/papers/icml99-shaping.pdf#page=6",
      }}
      note="원본의 설정으로 이 기기에서 다시 학습합니다. 가까워질 때만 더하는 규칙, 학습률 0.2, 1,000걸음 제한은 수업에서 더했습니다."
    >
      <RadioChoices
        name={`${id}-rule`}
        label="도움 점수"
        value={rule}
        options={RULES}
        onChange={setRule}
      />
      <RadioChoices
        name={`${id}-rate`}
        label="학습률"
        value={rate}
        options={RATES.map((value) => ({
          value,
          label: value === "0.02" ? "0.02 (논문)" : "0.2 (열 배 빠르게)",
        }))}
        onChange={setRate}
      />
      <Verdict
        tone={!learned ? "neutral" : learned.end < 60 ? "stick" : "slip"}
      >
        <span role="status">
          {learned
            ? `마지막 20번은 평균 ${fmt(learned.end, 0)}걸음 만에 ${learned.end < 500 ? "도착했습니다." : "끝났습니다. 대부분 도착하지 못했습니다."}`
            : "로봇 40대가 500번씩 연습하고 있습니다."}
        </span>
      </Verdict>
      <div className="layout">
        <div>
          <h4>도착할 때까지 걸은 걸음 수</h4>
          <Curves shown={shown} rule={rule} />
          <div className="names">
            {RULES.filter(({ value }) => shown[value]).map(
              ({ value, short }) => (
                <span key={value} className={value}>
                  {short}
                </span>
              )
            )}
          </div>
        </div>
        <div>
          <h4>마지막 로봇의 시험 주행</h4>
          <Floor arrows={arrows} path={path} />
          <button
            type="button"
            disabled={!learned}
            onClick={() => setSeed(seed + 1)}
          >
            다시 시험하기
          </button>
        </div>
      </div>
      <Values
        items={[
          [
            "처음 5번의 평균",
            learned ? `${fmt(learned.steps[0]!, 0)}걸음` : "계산 중",
          ],
          [
            "마지막 20번의 평균",
            learned ? `${fmt(learned.end, 0)}걸음` : "계산 중",
          ],
          [
            "시험 주행",
            learned
              ? arrives(path)
                ? `${path.length - 1}걸음에 도착`
                : `${WATCHED}걸음 안에 도착하지 못함`
              : "계산 중",
          ],
        ]}
      />
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
          margin-bottom: 0.6rem;
        }
        .layout > div {
          min-width: 0;
        }
        h4 {
          margin: 0 0 0.35rem;
          font-size: 0.9rem;
          font-weight: 600;
        }
        button {
          display: block;
          min-height: 2.25rem;
          margin: 0.5rem auto 0;
          padding: 0 0.8rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        .names {
          display: flex;
          flex-wrap: wrap;
          gap: 0.25rem 0.9rem;
          min-height: 1.4rem;
          font-size: 0.8rem;
        }
        .names span::before {
          content: "";
          display: inline-block;
          width: 0.95rem;
          margin-right: 0.3rem;
          border-top: 3px solid var(--tone);
          vertical-align: middle;
        }
        .none {
          --tone: var(--fr-weight);
        }
        .full {
          --tone: var(--fr-stick);
        }
        .closer {
          --tone: var(--fr-slip);
        }
        @container (min-width: 620px) {
          .layout {
            grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
