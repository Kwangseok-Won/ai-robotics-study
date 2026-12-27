"use client"

import type { MainModule } from "@mujoco/mujoco"
import { LINK_RADIUS, armJoints } from "@workspace/kinematics/chomp"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import { FRAME, armRow, armXml, foldArm, plan, pole } from "./mj-chomp-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const updateChoices = [0, 5, 10]
const secondChoices = [1, 4]
const columns = [
  { label: "시간", unit: "초", digits: 2 },
  { label: "여유", unit: "cm", digits: 1 },
  { label: "뒤처진 어깨", unit: "°", digits: 1 },
  { label: "뒤처진 팔꿈치", unit: "°", digits: 1 },
  { label: "어깨", unit: "°", digits: 1 },
  { label: "팔꿈치", unit: "°", digits: 1 },
]

/** Pixels per metre. The shoulder is the origin. */
const SCALE = 156
const at = ([x, y]: readonly number[]) =>
  [SCALE * (x! + 1.75), SCALE * (1.2 - y!)] as const
const cm = (metres: number) =>
  `${formatValue(100 * metres, 1).replace("-", "−")} cm`
const degrees = (radians: number) =>
  `${formatValue((radians * 180) / Math.PI, 1)}°`

export default function FoldingArm({ mj }: { mj: MainModule }) {
  const [updates, setUpdates] = useState(5)
  const [seconds, setSeconds] = useState(1)
  const sim = useMjModel(mj, armXml)
  const { path, planned } = useMemo(() => plan(updates), [updates])
  const result = useMemo(
    () => sim && foldArm(mj, sim, path, seconds),
    [mj, sim, path, seconds]
  )
  const last = (result?.samples.length ?? 1) - 1
  const { step, reset, controls, setStep } = usePlayback(last, FRAME)
  const rows = useMemo(() => result?.samples.map(armRow) ?? [], [result])
  if (!result) return null
  const { samples, least, touch, lag, arrived } = result
  const now = samples[step]!
  const hands = samples.slice(0, step + 1).map(({ q }) => at(armJoints(q)[2]))
  const touched = touch !== undefined && now.t >= touch
  const verdict = !arrived
    ? `${formatValue(touch!, 2)}초에 기둥에 걸려 도착하지 못했습니다.`
    : touch === undefined
      ? "기둥에 닿지 않고 도착했습니다."
      : `${formatValue(touch, 2)}초에 기둥을 스치고 도착했습니다.`
  const pick = (change: () => void) => () => {
    change()
    reset()
  }
  return (
    <>
      <div className="mj-row" role="group" aria-label="경로를 고친 횟수">
        고친 횟수
        {updateChoices.map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={updates === value}
            onClick={pick(() => setUpdates(value))}
          >
            {value}번
          </button>
        ))}
      </div>
      <div className="mj-row" role="group" aria-label="움직이는 시간">
        움직이는 시간
        {secondChoices.map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={seconds === value}
            onClick={pick(() => setSeconds(value))}
          >
            {value}초
          </button>
        ))}
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 360 266"
        role="img"
        aria-label={`위에서 본 두 링크 팔과 기둥. 경로를 ${updates}번 고쳐 ${seconds}초 동안 움직입니다. ${verdict}`}
        fontSize="14"
        fill={ink}
      >
        <circle
          {...svgCircle(at([pole.x, pole.y]), SCALE * pole.r)}
          fill={touched ? "var(--study-red-soft)" : "var(--study-soft)"}
          stroke={touched ? "var(--study-red)" : "var(--study-muted)"}
          strokeWidth="2"
        />
        <text
          x={svgNum(at([pole.x, 0])[0])}
          y={svgNum(at([0, pole.y])[1] + 5)}
          textAnchor="middle"
        >
          {touched ? "닿음" : "기둥"}
        </text>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline
            points={svgPoints(path.map((q) => at(armJoints(q)[2])))}
            stroke={orange}
            strokeWidth="2"
            strokeDasharray="1 5"
          />
          <polyline
            points={svgPoints(armJoints(now.q).map(at))}
            stroke={blue}
            strokeOpacity="0.55"
            strokeWidth={svgNum(2 * SCALE * LINK_RADIUS)}
          />
          <polyline points={svgPoints(hands)} stroke={blue} strokeWidth="2" />
          <polyline
            points={svgPoints(armJoints(now.command).map(at))}
            stroke={orange}
            strokeWidth="3"
          />
          <path
            d="M14 226h26"
            stroke={blue}
            strokeOpacity="0.55"
            strokeWidth="12"
          />
          <path d="M10 250h34" stroke={orange} strokeWidth="3" />
          <path
            d="M190 221h28"
            stroke={orange}
            strokeWidth="2"
            strokeDasharray="1 5"
          />
          <path d="M190 231h28" stroke={blue} strokeWidth="2" />
        </g>
        {armJoints(now.q)
          .slice(0, 2)
          .map((joint, i) => (
            <circle
              key={i}
              {...svgCircle(at(joint), 4)}
              fill="var(--study-bg)"
              stroke={ink}
              strokeWidth="2"
            />
          ))}
        <text x="54" y="231">
          MuJoCo의 팔
        </text>
        <text x="54" y="255">
          명령한 자세
        </text>
        <text x="226" y="231">
          End-effector의 길
        </text>
      </svg>
      {controls}
      <div className="mj-readout">
        <strong>{verdict}</strong>
        <div>
          {formatValue(now.t, 2)}초 · 지금 여유 {cm(now.distance)}
        </div>
        <div style={{ color: orange }}>계획한 여유 {cm(planned)}</div>
        <div style={{ color: blue }}>MuJoCo에서 잰 여유 {cm(least)}</div>
        <div>joint가 명령보다 뒤처진 각도 최대 {degrees(lag)}</div>
      </div>
      <LessonData
        title="팔은 언제 기둥에 가장 가까울까요?"
        description="여유는 MuJoCo가 잰 팔과 기둥 사이의 가장 짧은 거리입니다. 0보다 작으면 닿은 것입니다."
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
        highlight="min"
      />
    </>
  )
}
