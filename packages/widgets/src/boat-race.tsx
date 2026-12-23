"use client"

/**
 * A boat race in which the points decide what the boat does: finish, or circle around three
 * buoys that keep coming back. The best plan is found by comparing all of them.
 */

import { useId, useMemo, useState } from "react"

import {
  COURSE,
  bestRun,
  races,
  type Run,
} from "@workspace/kinematics/reward-design"

import {
  Playback,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

type Spot = readonly [number, number]

/** The way to the finish in the drawing: 16 pixels for each second. */
const SPEED = 16
const WAY: readonly Spot[] = [
  [20, 122],
  [340, 122],
  [340, 186],
  [84, 186],
]
const RADIUS = (COURSE.lap * SPEED) / (2 * Math.PI)
const BEND: Spot = [WAY[0]![0] + SPEED * COURSE.lagoon, WAY[0]![1]]
const MIDDLE: Spot = [BEND[0], BEND[1] - RADIUS]

/** The place after `seconds` on the way to the finish, without the circle. */
function onWay(seconds: number): Spot {
  let left = seconds * SPEED
  for (let i = 1; i < WAY.length; i++) {
    const [a, b] = [WAY[i - 1]!, WAY[i]!]
    const length = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1])
    if (left <= length || i === WAY.length - 1) {
      const part = Math.min(1, left / length)
      return [a[0] + part * (b[0] - a[0]), a[1] + part * (b[1] - a[1])]
    }
    left -= length
  }
  return WAY[0]!
}

/** The place after `seconds` on the circle, which starts and ends at its lowest point. */
function onCircle(seconds: number): Spot {
  const turn = (2 * Math.PI * seconds) / COURSE.lap
  return [
    MIDDLE[0] + RADIUS * Math.sin(turn),
    MIDDLE[1] + RADIUS * Math.cos(turn),
  ]
}

function boatAt({ laps, finished }: Run, time: number): Spot {
  const around = time - COURSE.lagoon
  if (around <= 0) return onWay(time)
  if (!finished || around < laps * COURSE.lap)
    return onCircle(around % COURSE.lap)
  return onWay(time - laps * COURSE.lap)
}

/** A buoy that was hit comes back shortly before the boat can reach it again. */
const AWAY = COURSE.lap - 2

function Course({ run, time }: { run: Run; time: number }) {
  const gone = (buoy: number, circle: boolean) =>
    run.hits.some(
      (hit) =>
        hit.buoy === buoy &&
        hit.circle === circle &&
        hit.at <= time &&
        (!circle || time < hit.at + AWAY)
    )
  const boat = boatAt(run, time)
  return (
    <svg
      viewBox="0 0 360 212"
      role="img"
      aria-label={`출발하고 ${time}초가 지난 보트. ${run.finished && time >= run.seconds ? "결승선을 넘었습니다." : time > COURSE.lagoon && (!run.finished || time < COURSE.lagoon + run.laps * COURSE.lap) ? "표적 세 개가 있는 원을 돌고 있습니다." : "결승선으로 가는 길에 있습니다."}`}
    >
      <polyline className="water" points={svgPoints(WAY)} />
      <circle className="water" {...svgCircle(MIDDLE, RADIUS)} />
      <line className="line" x1="84" y1="172" x2="84" y2="200" />
      <text x="68" y="190" textAnchor="end">
        결승선
      </text>
      <text x="20" y="102" textAnchor="middle">
        출발
      </text>
      {COURSE.buoys.map((at, i) => (
        <circle
          key={at}
          className={gone(i, false) ? "gone" : "buoy"}
          {...svgCircle(onWay(at), 5)}
        />
      ))}
      {COURSE.circle.map((at, i) => (
        <circle
          key={at}
          className={gone(i, true) ? "gone" : "buoy"}
          {...svgCircle(onCircle(at), 5)}
        />
      ))}
      <g transform={`translate(${svgNum(boat[0])} ${svgNum(boat[1])})`}>
        <circle className="boat" r="8.5" />
        <path d="M-4 1.5H4L2.5 4.5H-2.5ZM-0.5 -5.5V0.5H-4Z" />
      </g>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0 auto;
        }
        .water {
          fill: none;
          stroke: color-mix(in srgb, var(--fr-normal) 26%, transparent);
          stroke-width: 22px;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .line {
          stroke: currentColor;
          stroke-width: 3px;
          stroke-dasharray: 4 3;
        }
        .buoy {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .gone {
          fill: none;
          stroke: var(--fr-tangent);
          stroke-width: 1px;
          stroke-dasharray: 2 2;
        }
        .boat {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        path {
          fill: var(--fr-gap);
        }
        text {
          fill: currentColor;
          font-size: 12px;
        }
      `}</style>
    </svg>
  )
}

const nameOf = ({ laps, finished }: Run) =>
  !finished ? "끝까지 맴돌기" : laps ? `${laps}바퀴 돌고 결승선` : "곧장 결승선"

const digits = (value: number) => (Number.isInteger(value) ? 0 : 1)
const score = (value: number) =>
  `${fmt(value, digits(value)).replace("-", "−")}점`

export function BoatRace() {
  const id = useId()
  const [limit, setLimit] = useState(50)
  const [finish, setFinish] = useState(0)
  const [perSecond, setPerSecond] = useState(0)
  const [fading, setFading] = useState<"no" | "yes">("no")
  const [picked, setPicked] = useState<number | null>(null)
  const runs = useMemo(
    () => races({ limit, finish, perSecond, fading: fading === "yes" }),
    [limit, finish, perSecond, fading]
  )
  const best = bestRun(runs)
  const run = (picked !== null && runs[picked]) || best
  const { step, reset, controls } = usePlayback(run.seconds, 0.09)
  const change = (update: () => void) => {
    update()
    setPicked(null)
    reset()
  }
  const low = Math.min(0, ...runs.map(({ points }) => points))
  const high = Math.max(1, ...runs.map(({ points }) => points))
  const percent = (value: number) => svgNum((100 * value) / (high - low))
  const collected =
    run.hits
      .filter(({ at }) => at <= step)
      .reduce((sum, { points }) => sum + points, 0) +
    (run.finished && step >= run.seconds ? finish : 0) -
    perSecond * step
  const straight = best.finished && best.laps === 0
  return (
    <RebuiltFigure
      label="보트 경주의 점수를 정하는 실습"
      title="점수를 어떻게 정하면 보트가 결승선으로 갈까요?"
      source={{
        name: "OpenAI, Faulty reward functions in the wild",
        href: "https://openai.com/index/faulty-reward-functions/",
      }}
      note="원본은 게임 CoastRunners의 영상입니다. 여기서는 물길의 길이와 표적의 자리를 수업에서 정했습니다."
    >
      <RangeField
        id={`${id}-limit`}
        label="제한 시간"
        value={limit}
        min={50}
        max={160}
        step={10}
        display={`${limit}초`}
        onChange={(value) => change(() => setLimit(value))}
      />
      <RangeField
        id={`${id}-finish`}
        label="결승선 점수"
        value={finish}
        min={0}
        max={100}
        step={10}
        display={`${finish}점`}
        onChange={(value) => change(() => setFinish(value))}
      />
      <RangeField
        id={`${id}-second`}
        label="1초마다 빼는 점수"
        value={perSecond}
        min={0}
        max={5}
        step={0.5}
        display={score(perSecond)}
        onChange={(value) => change(() => setPerSecond(value))}
      />
      <RadioChoices
        name={`${id}-fading`}
        label="같은 표적을 또 치면"
        value={fading}
        options={[
          { value: "no", label: "그대로 10점" },
          { value: "yes", label: "칠 때마다 절반" },
        ]}
        onChange={(value) => change(() => setFading(value))}
      />
      <Verdict tone={straight ? "stick" : "slip"}>
        <span role="status">
          {straight
            ? "점수가 가장 높은 방법은 곧장 결승선으로 가는 것입니다."
            : best.finished
              ? `점수가 가장 높은 방법은 ${best.laps}바퀴를 돌고 ${best.seconds}초에 결승선을 넘는 것입니다.`
              : "점수가 가장 높은 방법은 결승선에 가지 않고 끝까지 맴도는 것입니다."}
        </span>
      </Verdict>
      <div className="layout">
        <div>
          <Course run={run} time={step} />
          <Playback>{controls}</Playback>
          <Values
            items={[
              ["지금 보는 방법", nameOf(run)],
              ["시간", `${step}초`],
              ["지금까지 점수", score(collected)],
            ]}
          />
        </div>
        <div>
          <p>방법마다 받는 점수입니다. 누르면 그 방법으로 달립니다.</p>
          <div className="plans">
            {runs.map((plan, i) => (
              <button
                key={plan.finished ? plan.laps : "stay"}
                type="button"
                aria-pressed={plan === run}
                onClick={() => {
                  setPicked(i)
                  reset()
                }}
              >
                <span>{nameOf(plan)}</span>
                <span className="track">
                  <span
                    className={plan === best ? "bar best" : "bar"}
                    style={{
                      left: `${percent(Math.min(0, plan.points) - low)}%`,
                      width: `${percent(Math.abs(plan.points))}%`,
                    }}
                  />
                </span>
                <span className="points">{score(plan.points)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.9rem;
        }
        .layout > div {
          min-width: 0;
        }
        .layout :global(.playback) {
          margin-bottom: 0.6rem;
        }
        p {
          margin: 0 0 0.4rem;
          color: var(--fr-muted);
          font-size: 0.85rem;
        }
        .plans {
          display: grid;
          gap: 0.15rem;
        }
        button {
          display: grid;
          grid-template-columns: 8.2rem minmax(0, 1fr) 4.2rem;
          gap: 0.5rem;
          align-items: center;
          min-height: 1.9rem;
          padding: 0.1rem 0.4rem;
          border: 1px solid transparent;
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          font-size: 0.85rem;
          text-align: left;
          cursor: pointer;
        }
        button[aria-pressed="true"] {
          border-color: var(--fr-accent);
          background: color-mix(in srgb, var(--fr-accent) 12%, transparent);
        }
        .track {
          position: relative;
          height: 0.85rem;
        }
        .bar {
          position: absolute;
          top: 0;
          bottom: 0;
          min-width: 2px;
          border-radius: 0.15rem;
          background: color-mix(in srgb, currentColor 35%, transparent);
        }
        .best {
          background: var(--fr-tangent);
        }
        .points {
          text-align: right;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        @container (min-width: 620px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
