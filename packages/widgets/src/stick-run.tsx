"use client"

/**
 * The stick on two fingers in the physics engine Rapier. The learner lets the right finger run at
 * a constant speed or drags it, and sees that the stick follows a slow finger and falls off a
 * fast one.
 */

import { useCallback, useId, useMemo, useRef, useState } from "react"
import { STICK_START, STICK_STOP } from "@workspace/kinematics/manipulation"
import {
  Choices,
  FrictionFigure,
  Legend,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { RapierLoader } from "./rapier-loader"
import type { Drive, StickSample } from "./stick-run-scene"

const START = STICK_START.right
const SPEEDS = [0.1, 0.6, 1.5]
/** Seconds that the learner watches a run, so that fast runs are shown in slow motion. */
const SHOWN = 4

const load = () => import("./stick-run-scene")

export function StickRun({ baseUrl }: { baseUrl?: string }) {
  const id = useId()
  const [run, setRun] = useState(0)
  const [running, setRunning] = useState(false)
  const [speed, setSpeed] = useState<number | null>(null)
  const [sample, setSample] = useState<StickSample | null>(null)
  const [fastest, setFastest] = useState(0)
  const hand = useRef(START)
  const [place, setPlace] = useState(START)
  const last = useRef({ drawn: 0, moved: 0, fastest: 0, byHand: true })
  const drive = useMemo<Drive>(
    () => (speed === null ? { hand } : { speed }),
    [speed]
  )
  // A run at 0.1 m/s takes 4.7 s. Faster ones are slowed down.
  const slow =
    speed === null
      ? 1
      : Math.max(1, Math.round((SHOWN * speed) / (START - STICK_STOP)))

  const reset = (next: number | null) => {
    last.current = { drawn: 0, moved: 0, fastest: 0, byHand: next === null }
    hand.current = START
    setPlace(START)
    setFastest(0)
    setSample(null)
    setSpeed(next)
    setRun((n) => n + 1)
    setRunning(next !== null)
  }
  const onStep = useCallback((s: StickSample) => {
    const l = last.current
    l.fastest = Math.max(l.fastest, s.speed)
    if (s.speed > 1e-4) l.moved = s.time
    const over = s.time - l.moved > (s.fell ? 0.5 : 1.2) && s.time > 0
    // The page follows the picture about 20 times per second.
    const now = performance.now()
    if (now - l.drawn > 50 || over) {
      l.drawn = now
      setSample(s)
      if (!l.byHand) setPlace(s.right)
      setFastest(l.fastest)
    }
    if (over) setRunning(false)
  }, [])

  const cm = (metres: number) => `${fmt(100 * metres, 1)} cm`
  const fell = sample?.fell
  return (
    <FrictionFigure label="손가락 속도를 바꾸는 막대 실험">
      <RapierLoader
        baseUrl={baseUrl}
        load={load}
        scene={{
          run,
          running,
          rate: 1 / slow,
          drive,
          onStep,
          label: `두 손가락 위의 1 m 막대. 오른쪽 손가락은 ${cm(place)}, 막대의 중심은 ${cm(sample?.center ?? STICK_START.center)}에 있습니다.`,
        }}
      >
        <Legend
          items={[
            { tone: "contact1", label: "멈춰 있는 손가락" },
            { tone: "contact2", label: "움직이는 손가락" },
            { tone: "slip", label: "막대의 중심" },
          ]}
        />
        <Choices
          label="속도"
          value={speed === null ? null : String(speed)}
          options={SPEEDS.map((v) => ({ value: String(v), label: `${v} m/s` }))}
          onChange={(v) => reset(Number(v))}
        />
        <RangeField
          id={`${id}-place`}
          label="오른쪽 손가락"
          value={place}
          min={STICK_STOP}
          max={START}
          step={0.001}
          display={cm(place)}
          onChange={(v) => {
            // Take over from where the finger is.
            last.current.byHand = true
            hand.current = v
            setPlace(v)
            setSpeed(null)
            setRunning(true)
          }}
        />
        <Verdict
          tone={fell ? "slip" : sample && !running ? "stick" : "neutral"}
        >
          {fell
            ? `막대가 ${fell === "left" ? "왼쪽" : "오른쪽"}으로 떨어졌습니다.`
            : sample && !running
              ? "막대가 두 손가락 위에 남았습니다."
              : slow > 1
                ? `실제보다 ${slow}배 느리게 보여 줍니다.`
                : "막대가 두 손가락 위에 있습니다."}
        </Verdict>
        <Values
          items={[
            ["막대의 중심", cm(sample?.center ?? STICK_START.center)],
            ["손가락의 가장 빠른 속도", `${fmt(fastest)} m/s`],
          ]}
        />
        <button type="button" className="reset" onClick={() => reset(null)}>
          처음으로
        </button>
        <style jsx>{`
          .reset {
            min-height: 2.5rem;
            margin-top: 0.5rem;
            padding: 0 0.9rem;
            border: 1px solid var(--fr-border);
            border-radius: 0.375rem;
            background: transparent;
            color: inherit;
            font: inherit;
            cursor: pointer;
          }
        `}</style>
      </RapierLoader>
    </FrictionFigure>
  )
}
