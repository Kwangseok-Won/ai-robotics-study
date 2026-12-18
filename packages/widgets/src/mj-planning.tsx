"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import {
  CSPACE_OBSTACLES,
  TWO_LINK_ARM,
  fieldCenterX,
  fieldGoalX,
  fieldRadius,
  type Connectivity,
  type Vec2,
} from "@workspace/kinematics"
import { useMjModel, usePlayback } from "./mj-shared"
import {
  edgeSamples,
  fieldMotion,
  inspectPose,
  sliderXml,
  twoLinkXml,
} from "./mj-planning-model"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

const red = "#b7331e"
const blue = "#155cb1"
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
        <path d={`M0 ${origin[1]}h320 M${origin[0]} 0v280`} stroke="#b8cad9" />
        {CSPACE_OBSTACLES.map(({ x, y, r, name }, i) => {
          const center = xy([x, y])
          const hit = distances[i]! <= 0
          const stroke = hit ? 3 : 1.5
          return (
            <g key={name}>
              <circle
                {...svgCircle(center, r * scale - stroke / 2)}
                fill={hit ? "#ffc0ae" : "#fce2b3"}
                stroke={hit ? red : "#996020"}
                strokeWidth={stroke}
              />
              <text
                x={svgNum(center[0] - r * scale - 6)}
                y={svgNum(center[1] + 5)}
                textAnchor="end"
                fontWeight="bold"
                fontSize="15"
                fill={hit ? red : "#735221"}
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
            fill="#fff"
            stroke="#173350"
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

function Contacts({ mj }: Engine) {
  const sim = useMjModel(mj, twoLinkXml)
  const [angles, change] = useState<Vec2>([30, 60])
  const pose = useMemo(
    () => sim && inspectPose(mj, sim, angles),
    [mj, sim, angles]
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
              step={10}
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
  const { step, controls, reset } = usePlayback(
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
              fill={p.collision ? red : "#a1d4eb"}
              stroke={i === step ? "#172637" : "none"}
              strokeWidth="3"
            />
          )
        })}
      </svg>
      <div>출발부터 도착까지 · 빨간 칸은 충돌, 테두리는 현재 자세입니다.</div>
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
  const { step, controls, reset } = usePlayback(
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
        <path d="M18 60H300" stroke="#829dad" strokeDasharray="3 3" />
        {[-1, 1].map((sign) => (
          <circle
            key={sign}
            {...svgCircle(
              [horizontal(fieldCenterX), 60 + 23 * sign * (fieldRadius + 0.3)],
              23 * fieldRadius
            )}
            fill="#fce2b3"
            stroke="#996020"
          />
        ))}
        <circle
          cx={horizontal(fieldGoalX)}
          cy="60"
          r="9"
          stroke="#007969"
          strokeWidth="3"
          fill="none"
        />
        <circle cx={horizontal(x)} cy="60" r="6" fill={blue} />
        <path d="M41 124V250H305" fill="none" stroke="#8aa5b6" />
        {[fieldCenterX, fieldGoalX].map((level, i) => (
          <g key={level} fill={i ? "#007969" : "#996020"}>
            <path
              d={`M41 ${height(level)}H305`}
              stroke={i ? "#007969" : "#996020"}
              strokeDasharray="4 3"
            />
            <text x="34" y={height(level) + 5} fontSize="14" textAnchor="end">
              {level}
            </text>
          </g>
        ))}
        <g fontSize="14" fill="#173350">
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
    </>
  )
}

export default function Planning({ mj, lesson }: Engine & { lesson: string }) {
  if (lesson === "configuration-space-topology") return <Contacts mj={mj} />
  if (lesson === "grid-search-heuristics") return <Edges mj={mj} />
  return <Corridor mj={mj} />
}
