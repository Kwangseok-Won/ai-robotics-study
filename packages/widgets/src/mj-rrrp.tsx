"use client"

import { lazy, useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import {
  degToRad,
  planar3rJointPoints,
  radToDeg,
  type RrrpJoints,
  type Vec2,
  type Vec3,
} from "@workspace/kinematics"
import { useMjModel, usePlayback } from "./mj-shared"
import {
  at,
  frameSeconds,
  gapMm,
  lastFrame,
  lowerAt,
  reach,
  reachSamples,
  simulate,
  targets,
  xml,
  type Frame,
} from "./mj-rrrp-model"
import { LessonData } from "./lesson-data"
import { ModelToggle } from "./model-toggle"
import { svgCircle, svgNum, svgPoints } from "./svg-number"
import { ARM, scene } from "./yolo-arm-data"

const Scene = lazy(() => import("./mj-rrrp-scene"))
const reachColumns = [
  { label: "시간", unit: "초", digits: 2 },
  { label: "중심 거리", unit: "mm", digits: 1 },
  { label: "목표 거리", unit: "mm", digits: 1 },
  { label: "높이", unit: "mm", digits: 1 },
  { label: "θ4", unit: "mm", digits: 1 },
]
const coords = (p: Vec3) =>
  "(" +
  p.map((n) => (Math.abs(n) < 0.00005 ? 0 : n).toFixed(4)).join(", ") +
  ") m"

// Match the existing detection plot: +x up, +y left. The height scale is enlarged.
const plan = ([x, y]: Vec2 | Vec3): Vec2 => [124 - 170 * y, 158 - 170 * x]
const height = (z: number) => svgNum(245 - z * 1000)
const links = ([a, b, c]: RrrpJoints) =>
  planar3rJointPoints(ARM.lengths, [a, b, c]).map(plan)

function Diagram({
  frames,
  step,
  goal,
  command,
}: {
  frames: Frame[]
  step: number
  goal: Vec3
  command?: RrrpJoints
}) {
  const { tip, joints } = frames[step]!
  const arm = links(joints)
  const z = height(tip[2])
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 340 282"
      role="img"
      aria-label={`RRRP 로봇 팔을 위에서 본 모습과 End-effector 높이. 현재 ${coords(tip)}, 목표 ${coords(goal)}`}
    >
      <rect width="340" height="282" rx="12" fill="var(--study-bg)" />
      <g fill="var(--study-ink)" fontSize="14">
        <text x="10" y="23">
          +x ↑
        </text>
        <text x="10" y="42">
          +y ←
        </text>
        <text x="260" y="23">
          높이 (mm)
        </text>
        <text x="284" y="80">
          170
        </text>
        <text x="284" y="250">
          0
        </text>
      </g>
      <rect
        x="56"
        y="13.5"
        width="136"
        height="153"
        rx="4"
        fill="var(--study-orange-soft)"
        stroke="color-mix(in srgb, var(--study-orange) 67%, var(--study-bg))"
      />
      <circle
        {...svgCircle(plan([0, 0]), reach * 170)}
        fill="none"
        stroke="var(--study-muted)"
        strokeDasharray="4 4"
      />
      {scene.objects.map((obj) => (
        <circle
          key={obj.name}
          {...svgCircle(plan(obj.graspPoint), 5)}
          fill="color-mix(in srgb, var(--study-orange) 47%, var(--study-bg))"
        />
      ))}
      {command && (
        <polyline
          points={svgPoints(links(command))}
          fill="none"
          stroke="var(--study-orange)"
          strokeDasharray="5 3"
          strokeWidth="2.5"
        />
      )}
      <polyline
        points={svgPoints(frames.slice(0, step + 1).map((f) => plan(f.tip)))}
        fill="none"
        stroke="var(--study-green)"
        strokeWidth="2.5"
      />
      <polyline
        points={svgPoints(arm)}
        fill="none"
        stroke="var(--study-ink)"
        strokeWidth="10"
        strokeLinejoin="round"
      />
      <polyline
        points={svgPoints(arm)}
        fill="none"
        stroke="color-mix(in srgb, var(--study-blue) 40%, var(--study-bg))"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {arm.slice(0, 3).map((p, i) => (
        <circle
          key={i}
          {...svgCircle(p, i ? 5 : 8)}
          fill="var(--study-bg)"
          stroke="var(--study-ink)"
          strokeWidth="3"
        />
      ))}
      <path
        d="M250 75H280 M250 245H280"
        stroke="var(--study-muted)"
        strokeWidth="2"
      />
      <path
        d={`M265 40 V${z - 22} M251 ${z} v-22 h28 v22`}
        stroke="var(--study-ink)"
        strokeWidth="5"
        strokeLinejoin="round"
        fill="none"
      />
      <g fill="var(--study-blue)" stroke="var(--study-bg)" strokeWidth="1.5">
        <circle {...svgCircle(plan(tip), 5.5)} />
        <circle cx="265" cy={z} r="5.5" />
      </g>
      <g stroke="var(--study-orange)" fill="none" strokeWidth="2.5">
        <circle {...svgCircle(plan(goal), 9)} />
        <circle cx="265" cy={height(goal[2])} r="9" />
      </g>
    </svg>
  )
}

export default function Rrrp({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, xml)
  const [index, setIndex] = useState(0)
  const [elbow, setElbow] = useState<"righty" | "lefty">("righty")
  const [manual, setManual] = useState<RrrpJoints | null>(null)
  const target = targets[index]!
  const command =
    manual ?? target.solutions.find((s) => s.elbow === elbow)?.joints
  const goal = useMemo(
    () => (manual ? at(manual) : target.point),
    [manual, target]
  )
  const frames = useMemo(
    () => (sim ? simulate(mj, sim, command) : null),
    [mj, sim, command]
  )
  const rows = useMemo(
    () => (frames && command ? reachSamples(frames, goal, target.truth) : null),
    [frames, command, goal, target]
  )
  const { step, controls, reset, setStep } = usePlayback(
    lastFrame,
    frameSeconds
  )

  function choose(i: number, side: typeof elbow) {
    reset()
    setIndex(i)
    setElbow(side)
    setManual(null)
  }

  if (!frames) return null
  const current = command ? step : 0
  const { tip, joints } = frames[current]!
  return (
    <>
      <div className="mj-row">
        <label>
          YOLO 물체{" "}
          <select
            value={index}
            onChange={(e) => choose(Number(e.target.value), elbow)}
          >
            {targets.map((item, i) => (
              <option key={item.name} value={i}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <div className="mj-row" role="group" aria-label="팔꿈치 방향">
          {(["righty", "lefty"] as const).map((side) => (
            <button
              type="button"
              key={side}
              disabled={!command}
              aria-pressed={!manual && !!command && elbow === side}
              onClick={() => choose(index, side)}
            >
              {side}
            </button>
          ))}
        </div>
      </div>
      <Diagram frames={frames} step={current} goal={goal} command={command} />
      <ModelToggle>
        <Scene joints={joints} goal={goal} />
      </ModelToggle>
      {command ? (
        controls
      ) : (
        <div role="status">
          {target.name}의 추정 위치까지 수평거리는{" "}
          {Math.hypot(goal[0], goal[1]).toFixed(4)} m입니다. 팔을 펴도{" "}
          {reach.toFixed(2)} m여서 닿지 않습니다. 다른 물체를 고르세요.
        </div>
      )}
      <div className="mj-readout">
        <strong>
          {!command
            ? "접은 자세"
            : current < lowerAt
              ? "1. 팔 돌리기"
              : "2. 그리퍼 내리기"}{" "}
          · {(current * frameSeconds).toFixed(2)} s
        </strong>
        <div>● 현재 {coords(tip)}</div>
        <div>
          ○ {manual ? "직접 정한 목표" : "추정 위치"} {coords(goal)}
        </div>
        <div>현재 θ4 {(joints[3] * 1000).toFixed(1)} mm</div>
        <div>
          {manual ? "목표" : "추정 위치"}까지 {gapMm(tip, goal).toFixed(1)} mm
        </div>
        <div>물체 중심까지 {gapMm(tip, target.truth).toFixed(1)} mm</div>
      </div>
      {command && (
        <div className="mj-sliders">
          {command.map((v, i) => {
            const label = "목표 θ" + (i + 1)
            const value = i === 3 ? v * 1000 : radToDeg(v)
            const shown =
              i === 3 ? value.toFixed(0) + " mm" : value.toFixed(2) + "°"
            return (
              <label key={i}>
                {label} <b>{shown}</b>
                <input
                  type="range"
                  aria-label={label}
                  aria-valuetext={shown}
                  value={value}
                  min={i === 3 ? 0 : -180}
                  max={i === 3 ? ARM.toolHeight * 1000 : 180}
                  step={i === 3 ? 1 : "any"}
                  onChange={(e) => {
                    const next: RrrpJoints = [...command]
                    const n = e.currentTarget.valueAsNumber
                    next[i] = i === 3 ? n / 1000 : degToRad(n)
                    setManual(next)
                    setStep(lastFrame)
                  }}
                />
              </label>
            )
          })}
        </div>
      )}
      {rows && (
        <LessonData
          title="목표에 닿았을 때 물체 중심까지 얼마나 남나요?"
          description="End-effector에서 물체 중심까지의 거리를 0.02초마다 구합니다. 전체 표에서 목표까지의 거리와 비교하세요."
          columns={reachColumns}
          rows={rows}
          step={current}
          onSeek={setStep}
          highlight="min"
        />
      )}
    </>
  )
}
