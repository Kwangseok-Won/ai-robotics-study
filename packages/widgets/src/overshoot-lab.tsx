"use client"

/**
 * A motor turns to 60 degrees at once; the arm hangs on it through a gear that gives like a
 * spring. The reader changes the damping ratio and sees how far the arm passes the command and
 * when it stays inside the band of 2 % (vibration.ts, Modern Robotics 11.2.2.2).
 */

import { useId, useMemo, useState } from "react"

import {
  BAND,
  COMMAND,
  NATURAL_FREQUENCY,
  dampedFrequency,
  overshoot,
  peakTime,
  settlingTime,
  stepResponse,
} from "@workspace/kinematics/vibration"

import {
  Choices,
  FrictionFigure,
  Legend,
  Playback,
  RangeField,
  Values,
  Verdict,
  decimalsApart,
  fmt,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { ArmView, TimeChart, text, type Trace } from "./vibration-parts"

const WN = NATURAL_FREQUENCY
/** Seconds on the time axis, and between two pictures. */
const SECONDS = 10
const STEP = 0.02
const COUNT = SECONDS / STEP
const HALF_BAND = COMMAND * BAND

const PRESETS = ["0", "0.1", "0.2", "0.5", "0.8", "1", "2"] as const
const NUDGES = [
  { value: "down", label: "0.01 작게" },
  { value: "up", label: "0.01 크게" },
] as const

export function OvershootLab() {
  const id = useId()
  const [zeta, setZeta] = useState(0.2)
  const { step, reset, controls } = usePlayback(COUNT, STEP)
  const curve: Trace = useMemo(
    () =>
      Array.from({ length: COUNT + 1 }, (_, i) => [
        i * STEP,
        COMMAND * stepResponse(zeta, WN, i * STEP).value,
      ]),
    [zeta]
  )
  const choose = (next: number) => {
    setZeta(Math.round(100 * Math.max(0, Math.min(2, next))) / 100)
    reset()
  }

  const time = step * STEP
  const now = stepResponse(zeta, WN, time)
  const over = overshoot(zeta)
  const top = COMMAND * (1 + over)
  const when = peakTime(zeta, WN)
  const settle = settlingTime(zeta, WN)
  const passes = top - COMMAND >= 0.05
  // Near the edge of the band one more decimal keeps the value apart from the edge.
  const topText = `${fmt(top, decimalsApart(top, COMMAND + HALF_BAND, 1, 3))}°`
  const past = top - COMMAND
  const pastText = fmt(past, decimalsApart(past, HALF_BAND, 1, 3))
  const overText = `${fmt(100 * over, decimalsApart(100 * over, 100 * BAND, 1, 2))} %`
  const settleText =
    settle <= SECONDS ? `${fmt(settle)}초` : "10초 안에 정착하지 않음"
  const verdict =
    zeta === 0
      ? `0°와 ${fmt(top, 1)}° 사이를 ${fmt((2 * Math.PI) / dampedFrequency(zeta, WN))}초마다 오가며 멈추지 않습니다.`
      : settle > SECONDS
        ? `${COMMAND}°를 ${fmt(top - COMMAND, 1)}° 지나치고, 10초가 지나도 ±${fmt(HALF_BAND, 1)}° 안에 머물지 못합니다.`
        : passes
          ? `${COMMAND}°를 ${pastText}° 지나치고, ${fmt(settle)}초부터 ±${fmt(HALF_BAND, 1)}° 안에 머뭅니다.`
          : `${COMMAND}°를 지나치지 않고, ${fmt(settle)}초부터 ±${fmt(HALF_BAND, 1)}° 안에 머뭅니다.`
  const preset = PRESETS.find((value) => Number(value) === zeta) ?? null
  return (
    <FrictionFigure label="감쇠비와 오버슈트 실습">
      <RangeField
        id={`${id}-zeta`}
        label="감쇠비 ζ"
        value={zeta}
        min={0}
        max={2}
        step={0.01}
        display={fmt(zeta)}
        onChange={choose}
      />
      <div className="presets">
        <Choices
          label="감쇠비 고르기"
          value={preset}
          options={PRESETS.map((value) => ({ value, label: value }))}
          onChange={(value) => choose(Number(value))}
        />
      </div>
      <Choices
        label="조금씩"
        value={null}
        options={NUDGES}
        onChange={(way) => choose(zeta + (way === "up" ? 0.01 : -0.01))}
      />
      <div className="layout">
        <div>
          <ArmView
            angle={COMMAND * now.value}
            command={COMMAND}
            target={COMMAND}
            band={HALF_BAND}
            label={`joint 쪽에서 본 팔. 모터는 ${COMMAND}°를 가리키고, ${fmt(time)}초에 팔은 ${text(COMMAND * now.value)}°에 있습니다.`}
          />
          <TimeChart
            seconds={SECONDS}
            tick={2}
            curve={curve}
            target={COMMAND}
            band={HALF_BAND}
            now={[time, COMMAND * now.value]}
            peak={passes ? [when, top, topText] : undefined}
            settle={settle <= SECONDS ? settle : undefined}
            label={`팔의 각도를 시간에 따라 그린 그래프. 감쇠비 ${fmt(zeta)}에서 최고 각도 ${topText}, 정착시간 ${settleText}. ${verdict}`}
          />
          <Legend
            items={[
              { tone: "accent", label: "팔의 각도", shape: "line" },
              { tone: "weight", label: "모터가 가리키는 방향", shape: "dash" },
              {
                tone: "stick",
                label: `${COMMAND}° ± ${fmt(HALF_BAND, 1)}°`,
              },
            ]}
          />
          <Playback>{controls}</Playback>
        </div>
        <div>
          <Verdict tone={passes ? "slip" : "stick"}>{verdict}</Verdict>
          <Values
            items={[
              ["최고 각도", passes ? `${topText} (${fmt(when)}초)` : topText],
              ["오버슈트", overText],
              ["정착시간", settleText],
              ["시각", `${fmt(time)}초`],
              ["팔의 각도", `${text(COMMAND * now.value)}°`],
              ["팔의 각속도", `${text(COMMAND * now.rate, 0)} °/s`],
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
        .presets :global(.choices-label) {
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
