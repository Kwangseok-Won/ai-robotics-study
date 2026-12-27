"use client"

import type { MainModule } from "@mujoco/mujoco"
import { G } from "@workspace/kinematics/sensor-angles"
import { useMemo, useState } from "react"
import { arrow } from "./friction-shared"
import { LessonData } from "./lesson-data"
import { useMjModel, usePlayback } from "./mj-shared"
import {
  FRAME,
  LAST,
  TILTS,
  driveTilted,
  tiltRow,
  tiltXml,
  type Tilt,
  type TiltSample,
} from "./mj-tilt-model"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const soft = "var(--study-muted)"
const grid = "var(--study-grid)"
const DEG = Math.PI / 180
const columns = [
  { label: "시간", unit: "초", digits: 2 },
  { label: "두 축으로 구한 각도", unit: "°", digits: 2 },
  { label: "한 축으로 구한 각도", unit: "°", digits: 2 },
  { label: "잰 벡터의 길이", unit: "g", digits: 4 },
  { label: "수레의 가속도", unit: "m/s²", digits: 0 },
]
/** Pixels for one metre of travel and for 1 g of reading. */
const METRE = 105
const ONE_G = 84
const FLOOR = 196
const START = 76

const text = (value: number, digits = 2) =>
  formatValue(value, digits).replace("-", "−")
const phase = (time: number, push: number) =>
  push > 0
    ? "속도를 올리는 중"
    : push < 0
      ? "속도를 줄이는 중"
      : time < 1.5
        ? "서 있는 중"
        : time < 3.5
          ? "같은 속도로 가는 중"
          : "멈춤"

function Picture({ sample, label }: { sample: TiltSample; label: string }) {
  const { x, tilt, along, across } = sample
  const cart = START + METRE * x
  const hinge: [number, number] = [cart, FLOOR - 52]
  const [c, s] = [Math.cos(tilt), Math.sin(tilt)]
  /** A point given along and across the board, in pixels. */
  const board = (u: number, w: number): [number, number] => [
    hinge[0] + u * c - w * s,
    hinge[1] - u * s - w * c,
  ]
  const measured = arrow(
    hinge,
    board((ONE_G * along) / G, (ONE_G * across) / G),
    11
  )
  const normal = arrow(hinge, board(0, ONE_G), 9)
  const up: [number, number] = [hinge[0], hinge[1] - ONE_G]
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 360 220"
      role="img"
      aria-label={label}
      fontSize="13"
      fill={ink}
    >
      <line
        {...svgLine([10, FLOOR], [350, FLOOR])}
        stroke={soft}
        strokeWidth="2"
      />
      {[0, 1, 2].map((metre) => (
        <g key={metre}>
          <line
            {...svgLine(
              [START + METRE * metre, FLOOR],
              [START + METRE * metre, FLOOR + 6]
            )}
            stroke={soft}
            strokeWidth="1.5"
          />
          <text
            x={svgNum(START + METRE * metre)}
            y={FLOOR + 20}
            textAnchor="middle"
            fill={soft}
          >
            {metre} m
          </text>
        </g>
      ))}
      <rect
        x={svgNum(cart - 30)}
        y={FLOOR - 24}
        width="60"
        height="14"
        rx="3"
        fill={grid}
        stroke={ink}
        strokeWidth="1.5"
      />
      <circle {...svgCircle([cart - 19, FLOOR - 6], 6)} fill={soft} />
      <circle {...svgCircle([cart + 19, FLOOR - 6], 6)} fill={soft} />
      <line
        {...svgLine([cart, FLOOR - 24], hinge)}
        stroke={ink}
        strokeWidth="2.5"
      />
      <line
        {...svgLine(hinge, up)}
        stroke={soft}
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <polygon
        points={svgPoints([
          board(-34, -4),
          board(34, -4),
          board(34, 4),
          board(-34, 4),
        ])}
        fill="var(--study-bg)"
        stroke={ink}
        strokeWidth="2"
      />
      {normal && (
        <g fill={blue} stroke={blue}>
          <line {...normal.line} strokeWidth="2" />
          <polygon points={normal.head} stroke="none" />
        </g>
      )}
      {measured && (
        <g fill={orange} stroke={orange}>
          <line {...measured.line} strokeWidth="3.5" />
          <polygon points={measured.head} stroke="none" />
        </g>
      )}
      <circle {...svgCircle(hinge, 3.5)} />
    </svg>
  )
}

export default function TiltOnCart({ mj }: { mj: MainModule }) {
  const [degrees, setDegrees] = useState<Tilt>(30)
  const sim = useMjModel(mj, tiltXml)
  const { step, reset, controls, setStep } = usePlayback(LAST, FRAME)
  const samples = useMemo(
    () => sim && driveTilted(mj, sim, degrees),
    [mj, sim, degrees]
  )
  const rows = useMemo(() => samples?.map(tiltRow) ?? [], [samples])
  if (!samples) return null
  const now = samples[step]!
  const two = now.twoAxes / DEG
  const one = now.oneAxis === null ? null : now.oneAxis / DEG
  const oneText = one === null ? "각도 없음" : `${text(one)}°`
  const state = phase(now.time, now.push)
  return (
    <>
      <div className="mj-row" role="group" aria-label="판의 기울어진 각도">
        판의 기울어진 각도
        {TILTS.map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={degrees === value}
            onClick={() => {
              setDegrees(value)
              reset()
            }}
          >
            {value}°
          </button>
        ))}
      </div>
      <Picture
        sample={now}
        label={`옆에서 본 수레와 ${degrees}° 기울어진 판. ${text(now.time)}초, ${state}. 가속도계가 잰 벡터의 길이는 ${text(now.size, 4)} g이고, 두 축으로 구한 각도는 ${text(two)}°, 한 축으로 구한 각도는 ${oneText}입니다.`}
      />
      <p className="key">
        <span className="measured">굵은 화살표</span>는 가속도계가 잰 벡터,{" "}
        <span className="normal">가는 화살표</span>는 판에 수직인 z축, 점선은
        실제 위쪽입니다. 프로그램은 두 화살표 사이의 각도를 기울어진 각도로
        압니다.
      </p>
      {controls}
      <div className="mj-readout">
        <strong>
          {text(now.time)}초 · {state}
        </strong>
        <dl>
          {(
            [
              ["x축이 읽은 값", `${text(now.along / G, 4)} g`],
              ["z축이 읽은 값", `${text(now.across / G, 4)} g`],
              ["잰 벡터의 길이", `${text(now.size, 4)} g`],
              ["두 축(atan2)으로 구한 각도", `${text(two)}°`],
              ["한 축(arcsin)으로 구한 각도", oneText],
              ["실제 기울어진 각도", `${text(now.tilt / DEG)}°`],
            ] as const
          ).map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <LessonData
        title="수레가 속도를 바꾸면 계산한 각도는 어떻게 될까요?"
        description="가속도계의 두 축으로 구한 기울어진 각도를 시간에 따라 표시합니다. 판은 내내 같은 각도로 고정되어 있습니다."
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
      />
      <style jsx>{`
        .key {
          margin: 0;
          font-size: 0.88rem;
        }
        .measured {
          color: var(--study-orange);
          font-weight: 600;
        }
        .normal {
          color: var(--study-blue);
          font-weight: 600;
        }
        dl {
          margin: 0.25rem 0 0;
        }
        dl div {
          display: flex;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.12rem 0;
        }
        dd {
          margin: 0;
          font-weight: 600;
          white-space: nowrap;
        }
      `}</style>
    </>
  )
}
