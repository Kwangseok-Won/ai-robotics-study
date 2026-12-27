"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useCallback, useMemo, useState } from "react"
import {
  CSPACE_OBSTACLES,
  TWO_LINK_ARM,
  fieldCenterX,
  fieldGoalX,
  fieldRadius,
  type Connectivity,
  type Vec2,
} from "@workspace/kinematics"
import { LessonData } from "./lesson-data"
import { useMjModel, usePlayback } from "./mj-shared"
import {
  angleStep,
  edgeRow,
  edgeSamples,
  fieldMotion,
  fieldRow,
  inspectPose,
  jointSweep,
  sliderXml,
  twoLinkXml,
} from "./mj-planning-model"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

const red = "var(--study-red)"
const blue = "var(--study-blue)"
type Engine = { mj: MainModule }
type Pose = ReturnType<typeof inspectPose>

function Arm({ pose, zoom = false }: { pose: Pose; zoom?: boolean }) {
  const {
    angles: [a, b],
    elbow,
    tip,
    distances,
  } = pose
  const names = CSPACE_OBSTACLES.filter((_, i) => distances[i]! <= 0).map(
    (d) => d.name
  )
  const status = names.length ? "충돌 " + names.join(", ") : "충돌 없음"
  const scale = zoom ? 112 : 62
  const xy = ([x, y]: Vec2): Vec2 => [
    (zoom ? 240 : 160) + scale * x,
    (zoom ? 60 : 140) - scale * y,
  ]
  const origin = xy([0, 0])
  return (
    <>
      <svg
        className="mj-plot"
        viewBox="0 0 320 280"
        role="img"
        aria-label={`2R 로봇 팔 (${a}°, ${b}°), ${status}`}
      >
        <path
          d={`M0 ${origin[1]}h320 M${origin[0]} 0v280`}
          stroke="var(--study-grid)"
        />
        {CSPACE_OBSTACLES.map(({ x, y, r, name }, i) => {
          const center = xy([x, y])
          const hit = distances[i]! <= 0
          const stroke = hit ? 3 : 1.5
          return (
            <g key={name}>
              <circle
                {...svgCircle(center, r * scale - stroke / 2)}
                fill={
                  hit ? "var(--study-red-soft)" : "var(--study-orange-soft)"
                }
                stroke={hit ? red : "var(--study-orange)"}
                strokeWidth={stroke}
              />
              <text
                x={svgNum(center[0] - r * scale - 6)}
                y={svgNum(center[1] + 5)}
                textAnchor="end"
                fontWeight="bold"
                fontSize="15"
                fill={hit ? red : "var(--study-orange)"}
              >
                {name}
              </text>
            </g>
          )
        })}
        <polyline
          points={svgPoints([origin, xy(elbow), xy(tip)])}
          fill="none"
          stroke={pose.collision ? red : blue}
          strokeWidth={svgNum(2 * scale * TWO_LINK_ARM.linkRadius)}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {[origin, xy(elbow), xy(tip)].map((point, i) => (
          <circle
            key={i}
            {...svgCircle(point, i === 2 ? 3 : 5)}
            fill="var(--study-bg)"
            stroke="var(--study-ink)"
            strokeWidth="2"
          />
        ))}
      </svg>
      <div className="mj-readout">
        <strong style={{ color: pose.collision ? red : blue }}>{status}</strong>{" "}
        · ({a}°, {b}°)
        <div>원판별 간격 (m)</div>
        <div className="mj-row">
          {CSPACE_OBSTACLES.map(({ name }, i) => (
            <span
              key={name}
              style={{ color: distances[i]! <= 0 ? red : undefined }}
            >
              {name} {distances[i]!.toFixed(4)}
            </span>
          ))}
        </div>
      </div>
    </>
  )
}

const clearance = { label: "최소 간격", unit: "m", digits: 4 }
const diskColumns = CSPACE_OBSTACLES.map(({ name }) => ({
  label: "원판 " + name,
  unit: "m",
  digits: 4,
}))
const firstJoint = { label: "joint 1", unit: "°", digits: 0 }
const secondJoint = { label: "joint 2", unit: "°", digits: 0 }
const sweepColumns = [secondJoint, clearance, ...diskColumns]
const edgeColumns = [
  { label: "검사 번호", digits: 0 },
  clearance,
  firstJoint,
  secondJoint,
  ...diskColumns,
]
const fieldColumns = [
  { label: "시간", unit: "초", digits: 1 },
  { label: "속도", unit: "m/s" },
  { label: "위치", unit: "m" },
  { label: "필드의 힘", unit: "N" },
]

function Contacts({ mj }: Engine) {
  const sim = useMjModel(mj, twoLinkXml)
  const [angles, change] = useState<Vec2>([30, 60])
  const [first, second] = angles
  const pose = useMemo(
    () => sim && inspectPose(mj, sim, angles),
    [mj, sim, angles]
  )
  const rows = useCallback(
    () => (sim ? jointSweep(mj, sim, first) : []),
    [mj, sim, first]
  )
  if (!pose) return null
  return (
    <>
      <Arm pose={pose} />
      <div className="mj-row">
        <button type="button" onClick={() => change([30, 60])}>
          처음으로
        </button>
        <button type="button" onClick={() => change([230, 0])}>
          원판 A
        </button>
        <button type="button" onClick={() => change([170, 60])}>
          원판 B
        </button>
        <button type="button" onClick={() => change([260, 60])}>
          원판 C
        </button>
      </div>
      <div className="mj-sliders">
        {angles.map((angle, i) => (
          <label key={i}>
            joint {i + 1} 각도 {angle}°
            <input
              type="range"
              min={0}
              max={360}
              step={angleStep}
              value={angle}
              aria-label={`joint ${i + 1} 각도`}
              aria-valuetext={angle + "°"}
              onChange={(e) =>
                change(
                  i === 0
                    ? [e.currentTarget.valueAsNumber, angles[1]]
                    : [angles[0], e.currentTarget.valueAsNumber]
                )
              }
            />
          </label>
        ))}
      </div>
      <LessonData
        title="joint 2를 한 바퀴 돌리면 원판과의 간격이 어떻게 변할까요?"
        description={`joint 1을 ${first}°에 고정합니다. 세 원판과의 간격 중 가장 작은 값이 음수이면 팔이 원판과 겹칩니다.`}
        columns={sweepColumns}
        rows={rows}
        step={second / angleStep}
        onSeek={(i) => change([first, i * angleStep])}
        highlight="min"
      />
    </>
  )
}

function Edges({ mj }: Engine) {
  const sim = useMjModel(mj, twoLinkXml)
  const [mode, setMode] = useState<Connectivity>(8)
  const route = useMemo(
    () => (sim ? edgeSamples(mode).map((q) => inspectPose(mj, sim, q)) : []),
    [mj, sim, mode]
  )
  const rows = useMemo(() => route.map(edgeRow), [route])
  const { step, controls, reset, setStep } = usePlayback(
    Math.max(0, route.length - 1),
    0.35
  )
  const pose = route[step]
  if (!pose) return null
  return (
    <>
      <div className="mj-row">
        {([8, 4] as const).map((n) => (
          <button
            type="button"
            key={n}
            aria-pressed={mode === n}
            onClick={() => {
              setMode(n)
              reset()
            }}
          >
            {n}방향 A*
          </button>
        ))}
      </div>
      <Arm pose={pose} zoom />
      {controls}
      <svg
        className="mj-plot"
        viewBox="0 0 320 32"
        role="img"
        aria-label={`출발부터 도착까지 검사한 ${route.length}개 자세 중 ${route.filter((p) => p.collision).length}개에서 충돌합니다.`}
      >
        {route.map((p, i) => {
          const width = 310 / route.length
          return (
            <rect
              key={i}
              x={svgNum(6 + i * width)}
              y="6"
              width={svgNum(width - 2)}
              height="20"
              rx="2"
              fill={
                p.collision
                  ? red
                  : "color-mix(in srgb, var(--study-blue) 40%, var(--study-bg))"
              }
              stroke={i === step ? "var(--study-ink)" : "none"}
              strokeWidth="3"
            />
          )
        })}
      </svg>
      <div>출발부터 도착까지 · 빨간 칸은 충돌, 테두리는 현재 자세입니다.</div>
      <LessonData
        title="출발과 도착 사이에 팔이 원판에 닿을까요?"
        description="출발 자세가 0번입니다. 움직이는 joint의 각도를 1°씩 바꿔 가며 세 원판과의 간격을 잽니다. 가장 작은 간격이 0 이하면 충돌입니다."
        columns={edgeColumns}
        rows={rows}
        step={step}
        onSeek={setStep}
        highlight="min"
      />
    </>
  )
}

function Corridor({ mj }: Engine) {
  const sim = useMjModel(mj, sliderXml)
  const [damping, setDamping] = useState(1)
  const frames = useMemo(
    () => (sim ? fieldMotion(mj, sim, damping) : []),
    [mj, sim, damping]
  )
  const rows = useMemo(() => frames.map(fieldRow), [frames])
  const { step, controls, reset, setStep } = usePlayback(
    Math.max(0, frames.length - 1),
    0.1
  )
  const frame = frames[step]
  if (!frame) return null
  const { x, velocity, time, force } = frame
  const horizontal = (v: number) => svgNum(18 + 23 * v)
  const height = (v: number) => svgNum(250 - 10 * v)
  return (
    <>
      <svg
        className="mj-plot"
        viewBox="0 0 320 275"
        role="img"
        aria-label={`${time.toFixed(1)}초에 통로를 지나는 점의 위치와 이동 기록, x = ${x.toFixed(3)} m`}
      >
        <path d="M18 60H300" stroke="var(--study-line)" strokeDasharray="3 3" />
        {[-1, 1].map((sign) => (
          <circle
            key={sign}
            {...svgCircle(
              [horizontal(fieldCenterX), 60 + 23 * sign * (fieldRadius + 0.3)],
              23 * fieldRadius
            )}
            fill="var(--study-orange-soft)"
            stroke="var(--study-orange)"
          />
        ))}
        <circle
          cx={horizontal(fieldGoalX)}
          cy="60"
          r="9"
          stroke="var(--study-green)"
          strokeWidth="3"
          fill="none"
        />
        <circle cx={horizontal(x)} cy="60" r="6" fill={blue} />
        <path d="M41 124V250H305" fill="none" stroke="var(--study-line)" />
        {[fieldCenterX, fieldGoalX].map((level, i) => (
          <g
            key={level}
            fill={i ? "var(--study-green)" : "var(--study-orange)"}
          >
            <path
              d={`M41 ${height(level)}H305`}
              stroke={i ? "var(--study-green)" : "var(--study-orange)"}
              strokeDasharray="4 3"
            />
            <text x="34" y={height(level) + 5} fontSize="14" textAnchor="end">
              {level}
            </text>
          </g>
        ))}
        <g fontSize="14" fill="var(--study-ink)">
          <text x={horizontal(fieldGoalX)} y="39" textAnchor="middle">
            목표
          </text>
          <text x="4" y="127">
            x (m)
          </text>
          <text x="36" y="268">
            0
          </text>
          <text x="305" y="268" textAnchor="end">
            12초
          </text>
        </g>
        <polyline
          points={svgPoints(
            frames
              .slice(0, step + 1)
              .map((f) => [41 + 22 * f.time, height(f.x)])
          )}
          stroke={blue}
          strokeWidth="2.5"
          fill="none"
        />
        <circle {...svgCircle([41 + 22 * time, height(x)], 4)} fill={blue} />
      </svg>
      <div className="mj-readout">
        <strong>
          {time.toFixed(1)}초 · x = {x.toFixed(3)} m
        </strong>
        <div>속도 {velocity.toFixed(3)} m/s</div>
        <div>필드의 힘 {force.toFixed(3)} N</div>
      </div>
      {controls}
      <div className="mj-sliders">
        <label>
          감쇠 계수 B = {damping.toFixed(1)} N·s/m
          <input
            type="range"
            aria-label="감쇠 계수 B"
            min={0.2}
            max={1}
            step={0.1}
            value={damping}
            onChange={(e) => {
              setDamping(e.currentTarget.valueAsNumber)
              reset()
            }}
          />
        </label>
      </div>
      <LessonData
        title="물체가 오른쪽으로 가장 빠르게 움직이는 때는 언제일까요?"
        description="속도가 양수이면 오른쪽, 음수이면 왼쪽으로 움직입니다. 전체 표의 힘은 감쇠력을 제외한 필드의 힘입니다."
        columns={fieldColumns}
        rows={rows}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}

export default function Planning({ mj, lesson }: Engine & { lesson: string }) {
  if (lesson === "configuration-space-topology") return <Contacts mj={mj} />
  if (lesson === "grid-search-heuristics") return <Edges mj={mj} />
  return <Corridor mj={mj} />
}
