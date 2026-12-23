"use client"

/**
 * The command of 60 degrees is sent in two parts. The reader moves the time of the second part
 * and sees how much of the vibration is left: nothing when the second part arrives at the
 * moment the arm stands still at 60 degrees (vibration.ts).
 */

import { useId, useMemo, useState } from "react"

import {
  BAND,
  COMMAND,
  NATURAL_FREQUENCY,
  commandAt,
  dampedFrequency,
  residual,
  shapedResponse,
  shapedSettlingTime,
  shaperShares,
  stepResponse,
  tipRange,
  type Part,
} from "@workspace/kinematics/vibration"

import {
  Choices,
  FrictionFigure,
  Legend,
  Playback,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { ArmView, TimeChart, text, type Trace } from "./vibration-parts"

const WN = NATURAL_FREQUENCY
const SECONDS = 5
const STEP = 0.02
const COUNT = SECONDS / STEP
const HALF_BAND = COMMAND * BAND
/** The curves have a point every 0.01 s. */
const FINE = 0.01
const POINTS = Math.round(SECONDS / FINE)
const LATEST = 1.7

const tuned = shaperShares(0.2)
/** 30 or 39.3: one decimal, and none when it is zero. */
const degrees = (share: number) => String(Number(fmt(COMMAND * share, 1)))
const PLANS = {
  none: { zeta: 0, shares: [0.5, 0.5], name: "감쇠 없음" },
  halves: { zeta: 0.2, shares: [0.5, 0.5], name: "감쇠비 0.2" },
  tuned: { zeta: 0.2, shares: tuned, name: "감쇠비 0.2" },
} as const
type Plan = keyof typeof PLANS
const PLAN_CHOICES = (Object.keys(PLANS) as Plan[]).map((value) => {
  const { name, shares } = PLANS[value]
  return {
    value,
    label: `${name}, ${degrees(shares[0])}° + ${degrees(shares[1])}°`,
  }
})

/** Times that the buttons set exactly, as fractions of the period of the chosen arm. */
const FRACTIONS = [
  { value: "0", label: "0초" },
  { value: "0.25", label: "1/4 주기" },
  { value: "0.5", label: "반 주기" },
  { value: "1", label: "한 주기" },
] as const
type Fraction = (typeof FRACTIONS)[number]["value"]

export function InputShaper() {
  const id = useId()
  const [plan, setPlan] = useState<Plan>("none")
  // The second part is timed either by a fraction of the period or in seconds.
  const [fraction, setFraction] = useState<Fraction | null>("0")
  const [seconds, setSeconds] = useState(0)
  const { step, reset, controls } = usePlayback(COUNT, STEP)

  const { zeta, shares } = PLANS[plan]
  const period = (2 * Math.PI) / dampedFrequency(zeta, WN)
  const delay = fraction === null ? seconds : Number(fraction) * period
  const parts: Part[] = useMemo(
    () => [
      { share: shares[0], time: 0 },
      { share: shares[1], time: delay },
    ],
    [shares, delay]
  )
  const curves = useMemo(() => {
    const times = Array.from({ length: POINTS + 1 }, (_, i) => i * FINE)
    const curve: Trace = times.map((t) => [
      t,
      COMMAND * shapedResponse(parts, zeta, WN, t).value,
    ])
    const single: Trace = times.map((t) => [
      t,
      COMMAND * stepResponse(zeta, WN, t).value,
    ])
    const first = COMMAND * parts[0]!.share
    const command: Trace = [
      [0, 0],
      [0, first],
      [delay, first],
      [delay, COMMAND],
      [SECONDS, COMMAND],
    ]
    return { curve, single, command }
  }, [parts, zeta, delay])

  const left = residual(parts, zeta, WN)
  const after = tipRange(parts, zeta, WN, delay, delay + 2 * period)
  const whole = tipRange(parts, zeta, WN, 0, delay + 2 * period)
  const settle = shapedSettlingTime(parts, zeta, WN)
  const time = step * STEP
  const now = COMMAND * shapedResponse(parts, zeta, WN, time).value
  const motor = COMMAND * commandAt(parts, time)
  const still = left < 0.0005
  const verdict = still
    ? `둘째 명령 뒤에는 떨림이 남지 않습니다. 팔은 ${fmt(delay, 3)}초에 ${COMMAND}°에 서서 그대로 있습니다.`
    : delay === 0
      ? "두 명령을 함께 보내서 한 번에 보낸 것과 같습니다. 떨림이 그대로 남습니다."
      : `둘째 명령 직후의 떨림은 한 번에 보낸 직후의 ${fmt(100 * left, 1)} %입니다.`
  const settleText = Number.isFinite(settle)
    ? `${fmt(settle)}초`
    : "정착하지 않음"
  const [low, high] = [text(COMMAND * after.low), text(COMMAND * after.high)]
  // An arm that stands still has one angle, not a range from 60.0 to 60.0.
  const range = low === high ? `${low}°` : `${low}° ~ ${high}°`
  const change = (next: () => void) => {
    next()
    reset()
  }
  return (
    <FrictionFigure label="명령을 둘로 나누어 보내는 실습">
      <RadioChoices
        name={`${id}-plan`}
        label="팔과 명령"
        value={plan}
        options={PLAN_CHOICES}
        onChange={(value) => change(() => setPlan(value))}
      />
      <RangeField
        id={`${id}-delay`}
        label="둘째 명령의 시각"
        value={delay}
        min={0}
        max={LATEST}
        step={0.01}
        display={`${fmt(delay, 3)}초`}
        onChange={(value) =>
          change(() => {
            setSeconds(Math.round(100 * value) / 100)
            setFraction(null)
          })
        }
      />
      <div className="exact">
        <Choices
          label="둘째 명령의 시각 고르기"
          value={fraction}
          options={FRACTIONS}
          onChange={(value) => change(() => setFraction(value))}
        />
      </div>
      <div className="layout">
        <div>
          <ArmView
            angle={now}
            command={motor}
            target={COMMAND}
            band={HALF_BAND}
            label={`joint 쪽에서 본 팔. ${fmt(time)}초에 모터는 ${fmt(motor, 1)}°를 가리키고 팔은 ${text(now)}°에 있습니다.`}
          />
          <TimeChart
            seconds={SECONDS}
            tick={1}
            curve={curves.curve}
            reference={curves.single}
            command={curves.command}
            target={COMMAND}
            band={HALF_BAND}
            now={[time, now]}
            label={`명령과 팔의 각도를 시간에 따라 그린 그래프. 첫 명령 ${degrees(shares[0])}°, ${fmt(delay, 3)}초에 둘째 명령 ${degrees(shares[1])}°. ${verdict}`}
          />
          <Legend
            items={[
              { tone: "accent", label: "팔의 각도", shape: "line" },
              { tone: "muted", label: "한 번에 보낼 때", shape: "line" },
              { tone: "weight", label: "명령(모터의 방향)", shape: "dash" },
              {
                tone: "stick",
                label: `${COMMAND}° ± ${fmt(HALF_BAND, 1)}°`,
              },
            ]}
          />
          <Playback>{controls}</Playback>
        </div>
        <div>
          <Verdict tone={still ? "stick" : "slip"}>{verdict}</Verdict>
          <Values
            items={[
              ["남은 떨림", `${fmt(100 * left, 1)} %`],
              ["둘째 명령 뒤 팔의 범위", range],
              ["최고 각도", `${text(COMMAND * whole.high)}°`],
              ["정착시간", settleText],
              ["시각", `${fmt(time)}초`],
              ["팔의 각도", `${text(now)}°`],
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
          margin-top: 0.25rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        .exact :global(.choices-label) {
          display: none;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
            align-items: center;
            column-gap: 1.5rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
