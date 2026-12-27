"use client"

import type { MainModule } from "@mujoco/mujoco"
import {
  CSPACE_OBSTACLES,
  TWO_LINK_ARM,
  type Vec2,
} from "@workspace/kinematics"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import { radius } from "./mj-opennav-model"
import {
  pathMotion,
  pathMotionXml,
  pathSampleSeconds,
  trackPoint,
} from "./mj-path-motion-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue as fmt } from "./sample-data"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

function names(lesson: string) {
  if (lesson === "opennav") return ["기존 길", "우회하기"]
  if (lesson === "grid-search-heuristics") return ["대각선", "한 번 꺾기"]
  return ["경계 통과", "긴 회전"]
}

export default function PathMotion({
  mj,
  lesson,
}: {
  mj: MainModule
  lesson: string
}) {
  const [alternative, choose] = useState(false)
  const sim = useMjModel(mj, pathMotionXml(lesson))
  const trial = useMemo(
    () => sim && pathMotion(mj, sim, lesson, alternative),
    [mj, sim, lesson, alternative]
  )
  const { step, controls, setStep, reset, playing } = usePlayback(
    trial ? trial.frames.length - 1 : 0,
    pathSampleSeconds
  )
  if (!trial) return null
  const { frames, hit, trail } = trial
  const f = frames[step]!
  const base = lesson === "opennav"
  const close = lesson === "grid-search-heuristics"
  const scale = base ? 30 : close ? 107 : 58
  const origin: Vec2 = base ? [10, 245] : close ? [255, 53] : [160, 135]
  const project = ([x, y]: Vec2): Vec2 => [
    origin[0] + scale * x,
    origin[1] - scale * y,
  ]
  const toDisplay = (q: number) => (base ? q : (q * 180) / Math.PI)
  const pair = ([x, y]: Vec2) =>
    `(${fmt(toDisplay(x), 2)}, ${fmt(toDisplay(y), 2)}) ${base ? "m" : "°"}`
  const actual = pair(f.actual)
  const status = f.braking ? "접촉 후 제동" : "경로 추종"
  const color = f.braking ? "var(--study-red)" : "var(--study-blue)"
  const tip = project(f.tip)
  const [x, y] = base ? ["x", "y"] : ["joint 1", "joint 2"]
  const unit = base ? "m" : "°"
  return (
    <section
      aria-label="명령과 실제 운동 비교"
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr)",
        gap: "0.6rem",
      }}
    >
      <div className="mj-row" role="group" aria-label="운동 경로 선택">
        {names(lesson).map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={alternative === (i === 1)}
            onClick={() => {
              reset()
              choose(i === 1)
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div>
        점선은 계획한 {base ? "로봇 중심" : "End-effector"} 경로입니다. 빈 원은
        명령 위치, 실선은 실제 궤적입니다.
      </div>
      <svg
        className="mj-plot"
        viewBox="0 0 320 266"
        fill="var(--study-ink)"
        fontSize="14"
        role="img"
        aria-label={`${fmt(f.t, 3)}초 · ${status} · 명령 ${pair(f.target)} · 실제 ${actual}`}
      >
        {base ? (
          <g textAnchor="middle">
            <rect
              x="10"
              y="35"
              width="300"
              height="210"
              fill="var(--study-panel)"
            />
            <rect
              x="130"
              y="95"
              width="60"
              height="90"
              fill="var(--study-blue-soft)"
              stroke="var(--study-blue)"
            />
            <text x="160" y="146">
              선반
            </text>
            <rect
              x="130"
              y="65"
              width="30"
              height="30"
              fill="color-mix(in srgb, var(--study-orange) 47%, var(--study-bg))"
              stroke="var(--study-orange)"
            />
            <text x="145" y="57">
              카트
            </text>
            <text x="55" y="134">
              출발
            </text>
            <text x="265" y="134">
              도착
            </text>
          </g>
        ) : (
          CSPACE_OBSTACLES.map((disk) => {
            const center = project([disk.x, disk.y])
            return (
              <g key={disk.name}>
                <circle
                  {...svgCircle(center, scale * disk.r)}
                  fill="color-mix(in srgb, var(--study-orange) 32%, var(--study-bg))"
                  stroke="var(--study-orange)"
                />
                <text
                  x={svgNum(center[0])}
                  y={svgNum(center[1] + 5)}
                  textAnchor="middle"
                >
                  {disk.name}
                </text>
              </g>
            )
          })
        )}
        <polyline
          points={svgPoints(trail.map(project))}
          fill="none"
          stroke="var(--study-green)"
          strokeDasharray="5 3"
          strokeWidth="3"
        />
        <polyline
          points={svgPoints(
            frames.slice(0, step + 1).map((r) => project(r.tip))
          )}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
        />
        {f.elbow && (
          <>
            <polyline
              points={svgPoints([origin, project(f.elbow), tip])}
              stroke={color}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              strokeWidth={svgNum(2 * scale * TWO_LINK_ARM.linkRadius)}
            />
            <circle
              {...svgCircle(origin, 5)}
              fill="var(--study-bg)"
              stroke="var(--study-ink)"
              strokeWidth="2"
            />
            <circle
              {...svgCircle(project(f.elbow), 4)}
              fill="var(--study-bg)"
              stroke="var(--study-ink)"
              strokeWidth="2"
            />
          </>
        )}
        <circle {...svgCircle(tip, base ? scale * radius : 4)} fill={color} />
        <circle
          {...svgCircle(
            project(trackPoint(base, f.target)),
            base ? scale * radius : 6
          )}
          fill="none"
          stroke="var(--study-green)"
          strokeWidth="2"
        />
        <text x="12" y="21">
          {fmt(f.t, 3)}초
        </text>
        <text x="308" y="21" textAnchor="end" fill={color}>
          {status}
        </text>
      </svg>
      {controls}
      <div
        className="mj-readout"
        role="status"
        aria-live={playing ? "off" : "polite"}
      >
        <strong>
          {fmt(f.t, 3)}초 · {status}
        </strong>
        <div>
          {f.braking ? "마지막 명령" : "명령"} {pair(f.target)}
        </div>
        <div>실제 {actual}</div>
        <div>
          {f.obstacle}까지 간격 {fmt(f.gap, 4)} m
        </div>
      </div>
      {hit >= 0 && (
        <div className="mj-row">
          <button type="button" onClick={() => setStep(hit)}>
            첫 접촉
          </button>
          {frames[hit]!.obstacle} · {fmt(frames[hit]!.t, 3)}초
        </div>
      )}
      <LessonData
        title="위치 명령과 실제 운동"
        description="가장 가까운 장애물과의 간격을 살펴보세요. 음수는 접촉면이 눌린 깊이만큼 겹쳤다는 뜻입니다."
        columns={[
          { label: "시간", unit: "s", digits: 3 },
          { label: "간격", unit: "m", digits: 4 },
          ...["명령", "실제"].flatMap((label) =>
            [x, y].map((axis) => ({
              label: label + " " + axis,
              unit,
              digits: 3,
            }))
          ),
        ]}
        rows={frames.map((r) => [
          r.t,
          r.gap,
          ...r.target.map(toDisplay),
          ...r.actual.map(toDisplay),
        ])}
        step={step}
        onSeek={setStep}
        highlight="min"
      />
    </section>
  )
}
