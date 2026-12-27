"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"

import { LessonData } from "./lesson-data"
import {
  inverseSweep,
  rodMotion,
  type RodDrive,
  rodXml,
  torqueRow,
  type RodSample,
} from "./mj-inverse-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const columns = [
  { label: "막대 각도", unit: "°", digits: 0 },
  { label: "모터 토크", unit: "N·m", digits: 2 },
  { label: "질량 중심의 가로 위치", unit: "m", digits: 3 },
  { label: "중력 보상", unit: "N·m", digits: 2 },
  { label: "다시 구한 각가속도", unit: "rad/s²", digits: 2 },
]

const text = (n: number, digits = 2) => formatValue(n, digits).replace("-", "−")
const direction = (torque: number) =>
  Math.abs(torque) < 1e-10 ? "" : torque > 0 ? " · 반시계 방향" : " · 시계 방향"

function Rod({ sample }: { sample: RodSample }) {
  const { degrees, x, y, torque } = sample
  const cx = 160 + 132 * x,
    cy = 154 - 132 * y
  const orange = "var(--study-orange)",
    ink = "var(--study-ink)",
    blue = "var(--study-blue)"
  const instruction = `막대 ${degrees}°. 질량 중심의 가로 위치 ${text(x, 3)} m. 모터 토크 ${text(torque)} N·m.`
  return (
    <RebuiltFigure
      label="팔꿈치를 중심으로 도는 두 번째 링크"
      title="중력이 팔꿈치에서 얼마나 떨어져 작용할까요?"
      source={{
        name: "일리노이대 강의 15 PDF 5쪽",
        href: "https://publish.illinois.edu/ece470-intro-robotics/files/2026/11/ECE470FA26Lec15_new.pdf#page=5",
      }}
      note="팔꿈치를 고정하고 길이 1 m, 질량 3 kg인 막대에 작용하는 중력과 모터 토크를 표시했습니다."
    >
      <svg
        viewBox="0 0 320 273"
        className="mj-plot"
        role="img"
        aria-label={instruction}
        fill={ink}
        fontSize={14}
      >
        <path
          d="M28 154a132 132 0 0 1 264 0Z"
          fill="var(--study-panel)"
          stroke="var(--study-line)"
        />
        <text x={8} y={21} fill={blue}>
          {degrees}°
        </text>
        <text x={312} y={21} fill={orange} textAnchor="end">
          중력 29.4 N
        </text>
        <line
          {...svgLine([160, 154], [160 + 264 * x, 154 - 264 * y])}
          stroke={blue}
          strokeWidth={10}
          strokeLinecap="round"
        />
        <path d="M160 154V211" stroke={ink} strokeDasharray="3 3" />
        <line
          {...svgLine([cx, cy], [cx, 211])}
          stroke={orange}
          strokeDasharray="4 3"
        />
        <circle
          cx={160}
          cy={154}
          r={7}
          fill="var(--study-bg)"
          stroke={ink}
          strokeWidth={3}
        />
        <line
          {...svgLine([cx, cy], [cx, cy + 32])}
          stroke="var(--study-bg)"
          strokeWidth={6}
        />
        <line
          {...svgLine([cx, cy], [cx, cy + 32])}
          stroke={orange}
          strokeWidth={3}
        />
        <polygon
          points={svgPoints([
            [cx - 6, cy + 30],
            [cx, cy + 42],
            [cx + 6, cy + 30],
          ])}
          fill={orange}
        />
        <circle
          {...svgCircle([cx, cy], 5)}
          fill={orange}
          stroke="var(--study-bg)"
          strokeWidth={2}
        />
        <g stroke={orange} strokeWidth={3}>
          <line {...svgLine([160, 206], [cx, 206])} />
          <line {...svgLine([cx, 201], [cx, 211])} />
          <path d="M160 201v10" />
        </g>
        <text x={160} y={228} textAnchor="middle" fill={orange}>
          가로 위치 {text(x, 3)} m
        </text>
        <g transform="translate(160,251)">
          <rect
            x={-134}
            y={-4}
            width={268}
            height={8}
            fill="var(--study-grid)"
            rx={4}
          />
          <rect
            x={svgNum(Math.min(0, torque * 8))}
            y={-5}
            width={svgNum(Math.abs(torque * 8))}
            height={10}
            rx={3}
            fill={blue}
          />
          <path d="M0 -10v20" stroke={ink} strokeWidth={2} />
          <text x={-154} y={5}>
            −
          </text>
          <text x={154} y={5} textAnchor="end">
            +
          </text>
        </g>
      </svg>
      <div>
        주황색 점은 질량 중심입니다. 아래 파란 막대는 모터 토크입니다. 오른쪽이
        반시계 방향입니다.
      </div>
    </RebuiltFigure>
  )
}

const drives = {
  free: "모터 끄기",
  hold: "첫 토크 유지",
  update: "매번 다시 계산",
} as const
const tip = (q: number): [number, number] => [
  150 + 105 * Math.cos(q),
  130 - 105 * Math.sin(q),
]

function RodMotion({ mj, start }: { mj: MainModule; start: RodSample }) {
  const [drive, setDrive] = useState<RodDrive>("free")
  const sim = useMjModel(mj, rodXml)
  const frames = useMemo(
    () => sim && rodMotion(mj, sim, start, drive),
    [mj, sim, start, drive]
  )
  const { step, controls, reset } = usePlayback((frames?.length ?? 1) - 1, 0.04)
  if (!frames) return null
  const frame = frames[step]!
  const position = tip(frame.q)
  const angle = (q: number) => text((q * 180) / Math.PI, 1) + "°"
  return (
    <section aria-label="시간에 따른 막대의 움직임">
      <strong>같은 토크로 계속 밀어도 될까요?</strong>
      <div className="mj-row">
        {(Object.keys(drives) as RodDrive[]).map((mode) => (
          <button
            type="button"
            key={mode}
            aria-pressed={drive === mode}
            onClick={() => {
              reset()
              setDrive(mode)
            }}
          >
            {drives[mode]}
          </button>
        ))}
      </div>
      {controls}
      <svg
        className="mj-plot"
        viewBox="0 0 300 262"
        role="img"
        aria-label={`막대 각도 ${angle(frame.q)}, 목표 ${angle(frame.goal)}`}
        fill="var(--study-ink)"
        fontSize="14"
      >
        <text x={12} y={20}>
          {text(frame.time)} s
        </text>
        <text x={288} y={20} textAnchor="end" fill="var(--study-orange)">
          점선 · 목표
        </text>
        <circle
          cx={150}
          cy={130}
          r={105}
          stroke="var(--study-grid)"
          fill="none"
        />
        <path d="M30 130H270M150 24V236" stroke="var(--study-grid)" />
        <polyline
          points={svgPoints(frames.slice(0, step + 1).map((f) => tip(f.q)))}
          stroke="var(--study-blue)"
          strokeWidth={3}
          fill="none"
        />
        <line
          {...svgLine([150, 130], position)}
          stroke="var(--study-blue)"
          strokeWidth={9}
          strokeLinecap="round"
        />
        <line
          {...svgLine([150, 130], tip(frame.goal))}
          stroke="var(--study-orange)"
          strokeWidth={3}
          strokeDasharray="6 4"
        />
        <circle cx={150} cy={130} r={7} />
        <circle {...svgCircle(position, 6)} fill="var(--study-blue)" />
        <circle
          {...svgCircle(tip(frame.goal), 9)}
          fill="none"
          stroke="var(--study-orange)"
          strokeWidth={2}
        />
      </svg>
      <div className="mj-readout">
        <b>
          실제 {angle(frame.q)} · 목표 {angle(frame.goal)}
        </b>
        <div>
          각속도 {text(frame.omega)} rad/s · 토크 {text(frame.torque)} N·m
        </div>
      </div>
      <small>
        위에서 고른 각도에서 정지한 채 출발합니다. 실제 0.8초를 4배 느리게
        재생합니다.
      </small>
    </section>
  )
}

export default function InverseDynamics({ mj }: { mj: MainModule }) {
  const [degrees, setDegrees] = useState(0)
  const [alpha, setAlpha] = useState(0)
  const sim = useMjModel(mj, rodXml)
  const samples = useMemo(
    () => sim && inverseSweep(mj, sim, alpha),
    [mj, sim, alpha]
  )
  const rows = useMemo(() => samples?.map(torqueRow) ?? [], [samples])
  if (!samples) return null
  const sample = samples[degrees]!
  return (
    <>
      <div className="mj-row" role="group" aria-label="막대 각도 선택">
        {[0, 60, 90, 120, 180].map((angle) => (
          <button
            type="button"
            key={angle}
            aria-pressed={degrees === angle}
            onClick={() => setDegrees(angle)}
          >
            {angle}°
          </button>
        ))}
      </div>
      <label className="mj-sliders">
        <span>
          막대 각도 <b>{degrees}°</b>
          <input
            type="range"
            min="0"
            max="180"
            aria-label="막대 각도"
            aria-valuetext={degrees + "°"}
            value={degrees}
            onChange={(event) => setDegrees(event.currentTarget.valueAsNumber)}
          />
        </span>
      </label>
      <div className="mj-row" role="group" aria-label="각가속도">
        각가속도
        {[-2, 0, 2].map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={alpha === value}
            onClick={() => setAlpha(value)}
          >
            {text(value, 0)} rad/s²
          </button>
        ))}
      </div>
      <Rod sample={sample} />
      <div className="mj-readout" role="status">
        <div>중력 보상 {text(sample.gravity)} N·m</div>
        <div>가속에 필요한 토크 {text(sample.torque - sample.gravity)} N·m</div>
        <strong>
          모터 토크 {text(sample.torque)} N·m
          {direction(sample.torque)}
        </strong>
        <div>다시 구한 각가속도 {text(sample.recovered)} rad/s²</div>
      </div>
      <RodMotion key={degrees + ":" + alpha} mj={mj} start={sample} />
      <LessonData
        title="각도에 따라 토크가 어떻게 바뀔까요?"
        description="각도마다 각속도가 0인 순간을 따로 계산합니다. 표의 행을 선택하면 그림의 자세가 바뀝니다."
        columns={columns}
        rows={rows}
        step={degrees}
        onSeek={setDegrees}
        highlight="absolute"
      />
    </>
  )
}
