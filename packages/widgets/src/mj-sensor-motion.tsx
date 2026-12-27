"use client"

import { useMemo } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"
import {
  sensorMotion,
  sensorMotionModels,
  type SensorFrame,
  type SensorLesson,
} from "./mj-sensor-motion-model"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const guide = "var(--study-grid)"
const fmt = (n: number) => formatValue(n, 2)
const titles = {
  "robot-vision": "공을 위로 던졌을 때",
  "polar-coordinates": "회전하는 거리 센서",
  "norm-softmax": "광선을 가로지르는 상자",
  "orb-slam": "카메라 한 대로 두 번 촬영하기",
  "rviz-gazebo": "전진하는 로봇의 광선 다섯 개",
  "tf-frames": "측정 시각을 놓친 지도",
  "hand-eye-calibration": "중력으로 흔들리는 손끝",
}

function reading(p: SensorFrame) {
  switch (p.kind) {
    case "robot-vision":
      return `깊이 ${fmt(p.x)} m · 높이 ${fmt(p.z)} m · 이미지 (${fmt(p.u)}, ${fmt(p.v)}) px`
    case "polar-coordinates":
      return `각도 ${fmt(p.angle)}° · 거리 ${formatValue(p.distance, 4)} m · ${p.x < 2 ? "상자" : "벽"} 검출`
    case "norm-softmax":
      return `상자 중심 y = ${fmt(p.boxY)} m · 거리 ${fmt(p.distance)} m · 한 번의 관측으로 구한 점유 확률 ${fmt(p.probability)}`
    case "orb-slam":
      return `옆 이동 ${fmt(100 * p.baseline)} cm · 현재 u = ${fmt(p.u)} px · 시차 ${fmt(p.shift)} px · 깊이 ${p.depth === null ? "미정" : fmt(p.depth) + " m"}`
    case "rviz-gazebo":
      return `센서 x = ${fmt(p.sensor)} m · 정면 ${fmt(p.rays[2]!.range)} m · 30° 방향 ${formatValue(p.rays[4]!.range, 4)} m`
    case "tf-frames":
      return `센서 x = ${fmt(p.sensor)} m · 정면 ${fmt(p.range)} m · 현재 거리로 찾은 벽 x = ${fmt(p.live)} m · 첫 거리로 찾은 벽 x = ${fmt(p.stale)} m`
    case "hand-eye-calibration":
      return `손끝의 월드 좌표 (${fmt(100 * p.x)}, ${fmt(100 * p.travel)}, ${fmt(100 * p.z)}) cm · 카메라 기준 x = ${fmt(100 * p.offset)} cm`
  }
}

type Point = readonly [number, number]
function View({ p, history }: { p: SensorFrame; history: SensorFrame[] }) {
  if (p.kind === "robot-vision") {
    const side = (x: number, z: number): Point => [18 + 34 * x, 153 - 34 * z]
    const pixel = (u: number, v: number): Point => [175 + 0.2 * u, 65 + 0.2 * v]
    const camera = side(0, 0.8)
    const points = history.filter((f) => f.kind === "robot-vision")
    return (
      <>
        <text x="76" y="43">
          옆모습
        </text>
        <text x="239" y="43">
          이미지
        </text>
        <path d="M18 62V153H160" stroke={guide} fill="none" />
        <rect
          x="175"
          y="65"
          width="128"
          height="96"
          stroke={guide}
          fill="var(--study-panel)"
        />
        <path d="M239 65V161M175 113H303" stroke={guide} />
        <line
          {...svgLine(camera, side(p.x, p.z))}
          stroke={orange}
          strokeDasharray="4 3"
          strokeWidth="2"
        />
        <circle {...svgCircle(camera, 4)} fill={orange} />
        <polyline
          points={svgPoints(points.map((f) => side(f.x, f.z)))}
          stroke={blue}
          strokeWidth="2"
          fill="none"
        />
        <circle {...svgCircle(side(p.x, p.z), 5)} fill={blue} />
        <polyline
          points={svgPoints(points.map((f) => pixel(f.u, f.v)))}
          stroke={blue}
          strokeWidth="2"
          fill="none"
        />
        <circle {...svgCircle(pixel(p.u, p.v), 5)} fill={blue} />
        <text x="78" y="188">
          깊이 →
        </text>
        <text x="239" y="188">
          아래로 갈수록 v 증가
        </text>
      </>
    )
  }
  if (p.kind === "orb-slam") {
    const cam = (d: number) => svgNum(34 + 195 * d)
    const column = (u: number) => svgNum(183 + (u - 330) * 3.5)
    return (
      <>
        <text x="89" y="46">
          같은 표식
        </text>
        <path d="M34 144L112 60" stroke={guide} strokeWidth="3" />
        <line
          x1={cam(p.baseline)}
          x2="112"
          y1="144"
          y2="60"
          stroke={blue}
          strokeWidth="2"
        />
        <circle cx="112" cy="60" r="5" fill={orange} />
        <line
          x1="34"
          x2={cam(p.baseline)}
          y1="144"
          y2="144"
          stroke={orange}
          strokeWidth="3"
        />
        <rect
          x={svgNum(cam(p.baseline) - 9)}
          y="137"
          width="18"
          height="14"
          fill={blue}
          rx="3"
        />
        <text x="72" y="182">
          옆 이동 확대
        </text>
        <text x="237" y="46">
          이미지 가로 좌표
        </text>
        <path d="M183 132H288" stroke={guide} />
        {[330, 345, 360].map((u) => (
          <g key={u}>
            <path
              d={`M${column(u)} 68v72`}
              stroke={guide}
              strokeDasharray="3 4"
            />
            <text x={column(u)} y="156">
              {u}
            </text>
          </g>
        ))}
        <line
          x1={column(p.u)}
          y1="100"
          x2="288"
          y2="100"
          stroke={orange}
          strokeWidth="3"
        />
        <circle
          cx="288"
          cy="100"
          r="9"
          fill="none"
          stroke={orange}
          strokeWidth="2"
        />
        <circle cx={column(p.u)} cy="100" r="5" fill={blue} />
        <text x="240" y="182">
          처음과 지금 (px)
        </text>
      </>
    )
  }
  if (p.kind === "hand-eye-calibration") {
    const face = (x: number, z: number): Point => [89 + 580 * x, 104 - 580 * z]
    const points = history.filter((f) => f.kind === "hand-eye-calibration")
    const travel = svgNum(162 - 1160 * p.travel)
    return (
      <>
        <circle
          cx="89"
          cy="104"
          r="58"
          stroke={guide}
          fill="none"
          strokeDasharray="4 4"
        />
        <path d="M20 104H158M89 38V170M225 46V162" stroke={guide} />
        <polyline
          points={svgPoints(points.map((f) => face(f.x, f.z)))}
          stroke={orange}
          strokeWidth="2"
          fill="none"
        />
        <line
          {...svgLine(face(0, 0), face(p.x, p.z))}
          stroke={blue}
          strokeWidth="6"
        />
        <circle cx="89" cy="104" r="6" fill={blue} />
        <circle {...svgCircle(face(p.x, p.z), 7)} fill={orange} />
        <text x="89" y="189">
          x, z 방향에서 본 손끝
        </text>
        <line
          x1="225"
          y1="162"
          x2="225"
          y2={travel}
          stroke={blue}
          strokeWidth="3"
        />
        <circle cx="225" cy={travel} r="6" fill={blue} />
        <text x="265" y="50">
          10 cm
        </text>
        <text x="265" y="166">
          0 cm
        </text>
        <text x="244" y="189">
          카메라의 y 이동
        </text>
      </>
    )
  }

  // Top view in metres. For the two mobile robots y is relative to the
  // robot centreline. The five hits are taken from MuJoCo's rangefinders.
  const scan = p.kind !== "rviz-gazebo" && p.kind !== "tf-frames"
  const x = (u: number) => svgNum((scan ? 72 : 36) + 45 * u)
  const y = (v: number) => svgNum(111 - 45 * v)
  const sensor = x(scan ? 0 : p.sensor)
  const wall = x(scan ? 3 : 4)
  const hits = scan
    ? [p]
    : p.kind === "rviz-gazebo"
      ? p.rays
      : [{ x: p.live, y: 0 }]
  return (
    <>
      <line
        x1={wall}
        x2={wall}
        y1="27"
        y2="196"
        stroke="var(--study-muted)"
        strokeWidth="6"
      />
      <text x={wall + 38} y="42">
        벽 {scan ? 3 : 4} m
      </text>
      <path d={`M${x(0)} 111H${wall}`} stroke={guide} strokeDasharray="4 4" />
      {scan ? (
        <rect
          x={x(1.5)}
          y={y(p.boxY + 0.5)}
          width="22.5"
          height="45"
          fill="var(--study-blue-soft)"
          stroke={blue}
        />
      ) : (
        <rect
          x={svgNum(sensor - 28)}
          y="99"
          width="28"
          height="24"
          rx="4"
          fill="var(--study-blue-soft)"
          stroke={blue}
        />
      )}
      {hits.map((hit, i) => (
        <g key={i}>
          <line
            x1={sensor}
            y1="111"
            x2={x(hit.x)}
            y2={y(hit.y)}
            stroke={blue}
            strokeWidth="2"
          />
          <circle cx={x(hit.x)} cy={y(hit.y)} r="4" fill={orange} />
        </g>
      ))}
      <circle cx={sensor} cy="111" r="5" fill={blue} />
      {p.kind === "tf-frames" && (
        <>
          <path
            d={`M${sensor} 118V155H${x(p.stale)}`}
            stroke={orange}
            strokeDasharray="4 3"
            strokeWidth="2"
            fill="none"
          />
          <circle
            cx={x(p.stale)}
            cy="155"
            r="6"
            stroke={orange}
            strokeWidth="2"
            fill="none"
          />
          <text x="151" y="182" fill={orange}>
            첫 거리 사용
          </text>
        </>
      )}
    </>
  )
}

export default function SensorMotion({
  mj,
  lesson,
}: {
  mj: MainModule
  lesson: string
}) {
  const key = lesson as SensorLesson
  const sim = useMjModel(mj, sensorMotionModels[key])
  const frames = useMemo(
    () => (sim ? sensorMotion(mj, sim, key) : []),
    [mj, sim, key]
  )
  const { step, controls } = usePlayback(Math.max(0, frames.length - 1), 0.04)
  const p = frames[step]
  if (!p) return null
  const label = fmt(p.time) + "초 · " + reading(p)
  return (
    <>
      {controls}
      <svg
        className="mj-plot"
        viewBox="0 0 320 210"
        role="img"
        aria-label={titles[key] + " · " + label}
        fill="var(--study-ink)"
        textAnchor="middle"
        fontSize="13"
      >
        <text x="160" y="20" fontWeight="bold">
          {titles[key]}
        </text>
        <View p={p} history={frames.slice(0, step + 1)} />
      </svg>
      <div className="mj-readout" role="status">
        {label}
      </div>
    </>
  )
}
