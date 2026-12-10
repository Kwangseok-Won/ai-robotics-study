"use client"

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"

import {
  DECK_DWA,
  DECK_DWA_SCENE,
  DWA_STRAIGHT_EPS,
  advanceUnicycle,
  arcDistanceToContact,
  brakingDistance,
  circlePoints,
  dwaCycle,
  dwaDecide,
  dwaLinspace,
  dwaRollout,
  stoppableSpeed,
  wrapAngle,
  type DwaCandidate,
  type DwaPose,
  type DwaResult,
  type DwaRobot,
  type DwaState,
  type Vec2,
} from "@workspace/kinematics"

import { svgCircle, svgLine, svgNum, svgPoints, svgViewBox } from "./svg-number"

/* --------------------------------- Settings --------------------------------- */

interface Settings {
  v0: number
  w0: number
  period: number
  accV: number
  accW: number
  horizon: number
  pillarY: number
}

/** The situation of page 81 and of b09_dwa_fan.py. */
const DEFAULTS: Settings = {
  v0: DECK_DWA_SCENE.v0,
  w0: DECK_DWA_SCENE.w0,
  period: DECK_DWA.period,
  accV: DECK_DWA.accV,
  accW: DECK_DWA.accW,
  horizon: DECK_DWA.horizon,
  pillarY: DECK_DWA_SCENE.pillarCenter[1],
}

const GOAL = DECK_DWA_SCENE.goal
const PILLAR_X = DECK_DWA_SCENE.pillarCenter[0]
const PILLAR_R = DECK_DWA_SCENE.pillarRadius
const ARRIVE_RADIUS = 0.1
const DEG_PER_RAD = 180 / Math.PI
const PLAY_MS = 300

type Stage = 1 | 2 | 3

const STAGES: { stage: Stage; label: string; note: string }[] = [
  {
    stage: 1,
    label: "① 윈도와 후보",
    note: "교안 81쪽의 그림입니다. 노란 동적 윈도 안에 후보를 격자로 놓고, 후보마다 같은 (v, ω)로 1.5초 굴려 본 궤적을 Scene에 그립니다.",
  },
  {
    stage: 2,
    label: "② 버리기",
    note: "굴려 본 궤적이 기둥에 닿거나, 빠르기에 비해 기둥 가까이 스치는 후보를 버립니다(교안 82, 83쪽).",
  },
  {
    stage: 3,
    label: "③ 고르기",
    note: "남은 후보에 점수를 매겨 가장 높은 후보를 다음 제어 주기의 명령으로 냅니다(교안 82, 84쪽).",
  },
]

/* ------------------------------ Number formats ------------------------------ */

const HALF_UNIT = [0.5, 0.05, 0.005, 0.0005, 0.00005]

/** Fixed decimals without a "-0"; ∞ for an infinite value. */
function fmt(value: number, digits = 3): string {
  if (Number.isNaN(value)) return "NaN"
  if (!Number.isFinite(value)) return value > 0 ? "∞" : "-∞"
  const v = Math.abs(value) < (HALF_UNIT[digits] ?? 0) ? 0 : value
  return v.toFixed(digits)
}

/** The path that a constant (v, ω) draws. */
function arcShape(v: number, w: number): string {
  if (v <= 0) return w === 0 ? "멈춤" : "제자리에서 돎"
  if (Math.abs(w) < DWA_STRAIGHT_EPS) return "곧은 선"
  return `반지름 ${fmt(Math.abs(v / w), 2)} m인 원, ${w > 0 ? "왼쪽" : "오른쪽"}으로 돎`
}

function status(c: DwaCandidate): "ok" | "hit" | "near" {
  if (c.collides) return "hit"
  return c.feasible ? "ok" : "near"
}

const FATE = {
  ok: "남김",
  hit: "버림: 닿음",
  near: "버림: 빠르기에 비해 가까움",
} as const

/** Accessible name of a candidate point: its command and, from stage 2, its fate. */
function candidateLabel(
  c: DwaCandidate,
  stage: Stage,
  isBest: boolean
): string {
  const command = `후보 v ${fmt(c.v)} m/s, ω ${fmt(c.w)} rad/s`
  if (stage === 1) return command
  return `${command}, ${isBest ? "고른 후보" : FATE[status(c)]}`
}

/** Arrow keys move the inspected candidate: up is a faster v, right a larger ω. */
const ARROW_STEP: Readonly<Record<string, readonly [number, number]>> = {
  ArrowUp: [1, 0],
  ArrowDown: [-1, 0],
  ArrowRight: [0, 1],
  ArrowLeft: [0, -1],
}

/* ---------------------------------- Slider ---------------------------------- */

function Slider({
  id,
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  id: string
  label: ReactNode
  value: number
  min: number
  max: number
  step: number
  display: ReactNode
  onChange: (value: number) => void
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => {
          const v = Number(e.target.value)
          if (Number.isFinite(v)) onChange(Math.max(min, Math.min(max, v)))
        }}
      />
      <output htmlFor={id}>{display}</output>
      <style jsx>{`
        .field {
          display: grid;
          grid-template-columns: minmax(7.5rem, auto) minmax(0, 1fr) 5.75rem;
          gap: 0.5rem;
          align-items: center;
          margin: 0.3rem 0;
        }
        input {
          width: 100%;
          margin: 0;
          accent-color: var(--dwa-accent);
        }
        output {
          text-align: right;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        @container (max-width: 420px) {
          .field {
            grid-template-columns: minmax(0, 1fr) 5.75rem;
          }
          label {
            grid-column: 1 / -1;
          }
        }
      `}</style>
    </div>
  )
}

/* ----------------------------- Velocity space ------------------------------ */

const VEL = { left: 46, top: 14, width: 300, height: 170 }
const VEL_VIEWBOX = svgViewBox(0, 0, 360, 228)

function VelocitySpace({
  robot,
  stage,
  zoom,
  current,
  decision,
  selected,
  onSelect,
}: {
  robot: DwaRobot
  stage: Stage
  zoom: boolean
  current: { v: number; w: number }
  decision: DwaResult
  selected: DwaCandidate
  onSelect: (c: DwaCandidate) => void
}) {
  const win = decision.window
  const padW = Math.max(0.12 * (win.wHi - win.wLo), 0.02)
  const padV = Math.max(0.12 * (win.vHi - win.vLo), 0.01)
  const d = zoom
    ? {
        wMin: win.wLo - padW,
        wMax: win.wHi + padW,
        vMin: win.vLo - padV,
        vMax: win.vHi + padV,
      }
    : {
        wMin: -robot.wMax,
        wMax: robot.wMax,
        vMin: robot.vMin,
        vMax: robot.vMax,
      }
  const X = (w: number) =>
    VEL.left + ((w - d.wMin) / (d.wMax - d.wMin)) * VEL.width
  const Y = (v: number) =>
    VEL.top + ((d.vMax - v) / (d.vMax - d.vMin)) * VEL.height
  const clipW = (w: number) => Math.max(d.wMin, Math.min(d.wMax, w))
  const clipV = (v: number) => Math.max(d.vMin, Math.min(d.vMax, v))
  const rect = (w0: number, w1: number, v0: number, v1: number) => {
    const x0 = X(clipW(w0))
    const x1 = X(clipW(w1))
    const y0 = Y(clipV(v1))
    const y1 = Y(clipV(v0))
    return {
      x: svgNum(x0),
      y: svgNum(y0),
      width: svgNum(x1 - x0),
      height: svgNum(y1 - y0),
    }
  }
  const bottom = VEL.top + VEL.height
  const wTicks = zoom
    ? [win.wLo, current.w, win.wHi]
    : [-1.5, -1, -0.5, 0, 0.5, 1, 1.5]
  const vTicks = zoom
    ? [win.vLo, current.v, win.vHi]
    : [0, 0.1, 0.2, 0.3, 0.4, 0.5]
  const dot = zoom ? 4.2 : 2.1
  // Points on one line through (ω, v) = (0, 0) share the radius v / ω.
  let sameRadius: ReturnType<typeof svgLine> | null = null
  if (!zoom && selected.v > 0) {
    const tV = robot.vMax / selected.v
    const tW =
      Math.abs(selected.w) < DWA_STRAIGHT_EPS
        ? Infinity
        : robot.wMax / Math.abs(selected.w)
    const t = Math.min(tV, tW)
    sameRadius = svgLine([X(0), Y(0)], [X(t * selected.w), Y(t * selected.v)])
  }
  const diamond = (w: number, v: number, s: number) =>
    svgPoints([
      [X(w), Y(v) - s],
      [X(w) + s, Y(v)],
      [X(w), Y(v) + s],
      [X(w) - s, Y(v)],
    ])
  const best =
    stage === 3 && decision.best >= 0
      ? decision.candidates[decision.best]
      : undefined
  // Only the inspected point is in the tab order; the arrow keys move it, and
  // the point that becomes inspected takes the focus (roving tabindex).
  const svgRef = useRef<SVGSVGElement>(null)
  const focusNext = useRef<number | null>(null)
  useEffect(() => {
    if (focusNext.current === null) return
    svgRef.current
      ?.querySelector<SVGGElement>(`[data-cand="${focusNext.current}"]`)
      ?.focus()
    focusNext.current = null
  }, [selected.iv, selected.iw])
  const onCandKey = (c: DwaCandidate) => (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      onSelect(c)
      return
    }
    const step = ARROW_STEP[e.key]
    if (!step) return
    e.preventDefault()
    const iv = Math.max(0, Math.min(robot.nV - 1, c.iv + step[0]))
    const iw = Math.max(0, Math.min(robot.nW - 1, c.iw + step[1]))
    const next = decision.candidates.find((k) => k.iv === iv && k.iw === iw)
    if (!next || next.index === c.index) return
    focusNext.current = next.index
    onSelect(next)
  }
  return (
    <svg
      ref={svgRef}
      viewBox={VEL_VIEWBOX}
      role="group"
      aria-label={`속도 공간. 가로축은 각속도 ω, 세로축은 선속도 v입니다. 로봇이 낼 수 있는 전체, 동적 윈도, 윈도 안의 후보 ${decision.candidates.length}개, 지금 속도를 그립니다. 후보 점은 눌러서 고르고, 화살표 키로 옆 후보로 옮겨 갈 수 있습니다.`}
    >
      <rect
        {...rect(-robot.wMax, robot.wMax, robot.vMin, robot.vMax)}
        className="vs"
      />
      <rect {...rect(win.wLo, win.wHi, win.vLo, win.vHi)} className="vd" />
      <line
        {...svgLine([VEL.left, bottom], [VEL.left + VEL.width, bottom])}
        className="axis"
      />
      <line
        {...svgLine([VEL.left, VEL.top], [VEL.left, bottom])}
        className="axis"
      />
      {wTicks.map((w, i) => (
        <g key={`w${i}`}>
          <line
            {...svgLine([X(w), bottom], [X(w), bottom + 4])}
            className="axis"
          />
          <text
            x={svgNum(X(w))}
            y={svgNum(bottom + 15)}
            className="tick"
            textAnchor="middle"
          >
            {fmt(w, zoom ? 3 : 1)}
          </text>
        </g>
      ))}
      {vTicks.map((v, i) => (
        <g key={`v${i}`}>
          <line
            {...svgLine([VEL.left - 4, Y(v)], [VEL.left, Y(v)])}
            className="axis"
          />
          <text
            x={svgNum(VEL.left - 6)}
            y={svgNum(Y(v) + 3.5)}
            className="tick"
            textAnchor="end"
          >
            {fmt(v, zoom ? 3 : 1)}
          </text>
        </g>
      ))}
      <text
        x={svgNum(VEL.left + VEL.width / 2)}
        y={svgNum(bottom + 32)}
        className="title"
        textAnchor="middle"
      >
        각속도 ω (rad/s), +는 왼쪽으로 돎
      </text>
      <text
        x={12}
        y={svgNum(VEL.top + VEL.height / 2)}
        className="title"
        textAnchor="middle"
        transform={`rotate(-90 12 ${svgNum(VEL.top + VEL.height / 2)})`}
      >
        선속도 v (m/s)
      </text>
      {!zoom && (
        <>
          <text
            x={svgNum(X(-robot.wMax) + 5)}
            y={svgNum(Y(robot.vMin) - 6)}
            className="label vs-label"
          >
            V
            <tspan className="sub" dy="3">
              s
            </tspan>
          </text>
          <text
            x={svgNum(X(clipW(win.wHi)) + 4)}
            y={svgNum(Y(clipV(win.vHi)) + 10)}
            className="label vd-label"
          >
            V
            <tspan className="sub" dy="3">
              d
            </tspan>
          </text>
        </>
      )}
      {sameRadius && <line {...sameRadius} className="same-radius" />}
      {decision.candidates.map((c) => {
        const s = stage === 1 ? "plain" : status(c)
        const x = X(c.w)
        const y = Y(c.v)
        const inspected = c.iv === selected.iv && c.iw === selected.iw
        return (
          <g
            key={c.index}
            className={`cand ${s}`}
            role="button"
            tabIndex={inspected ? 0 : -1}
            aria-pressed={inspected}
            aria-label={candidateLabel(c, stage, c.index === best?.index)}
            data-cand={c.index}
            onClick={() => onSelect(c)}
            onKeyDown={onCandKey(c)}
          >
            <circle
              {...svgCircle([x, y], dot + (zoom ? 3.5 : 1.5))}
              className="hit-area"
            />
            {s === "hit" ? (
              <>
                <line {...svgLine([x - dot, y - dot], [x + dot, y + dot])} />
                <line {...svgLine([x - dot, y + dot], [x + dot, y - dot])} />
              </>
            ) : (
              <circle {...svgCircle([x, y], dot)} />
            )}
          </g>
        )
      })}
      {best && (
        <circle
          {...svgCircle([X(best.w), Y(best.v)], dot + 3.2)}
          className="best-ring"
        />
      )}
      <circle
        {...svgCircle([X(selected.w), Y(selected.v)], dot + (zoom ? 6.5 : 5))}
        className="pick-ring"
      />
      <polygon
        points={diamond(current.w, current.v, zoom ? 6 : 4.5)}
        className="now"
      />
      {zoom && (
        <text
          x={svgNum(X(current.w) + 8)}
          y={svgNum(Y(current.v) - 7)}
          className="label now-label"
        >
          지금
        </text>
      )}
    </svg>
  )
}

/* ---------------------------------- World ----------------------------------- */

const WORLD = { xMin: -0.5, xMax: 2.8, yMin: -1.1, yMax: 1.1, scale: 100 }
const WX = (x: number) => (x - WORLD.xMin) * WORLD.scale
const WY = (y: number) => (WORLD.yMax - y) * WORLD.scale
const WORLD_VIEWBOX = svgViewBox(
  0,
  0,
  (WORLD.xMax - WORLD.xMin) * WORLD.scale,
  (WORLD.yMax - WORLD.yMin) * WORLD.scale
)

function pathAttr(start: DwaPose, path: readonly DwaPose[]): string {
  return svgPoints(
    [start, ...path].map((p): [number, number] => [WX(p[0]), WY(p[1])])
  )
}

function World({
  robot,
  stage,
  pose,
  trail,
  decision,
  selected,
  obstacles,
  pillarY,
  showGray,
  contact,
}: {
  robot: DwaRobot
  stage: Stage
  pose: DwaPose
  trail: readonly DwaPose[]
  decision: DwaResult
  selected: DwaCandidate
  obstacles: readonly Vec2[]
  pillarY: number
  showGray: boolean
  contact: number
}) {
  const gray = useMemo(() => {
    if (!showGray) return []
    // The gray fan of b09_dwa_fan.py: v 0 ... 0.5 in 6 steps, ω -1.5 ... 1.5 in 13 steps.
    const vs = dwaLinspace(0, robot.vMax, 6)
    const ws = dwaLinspace(-robot.wMax, robot.wMax, 13)
    const out: string[] = []
    for (const w of ws)
      for (const v of vs)
        out.push(pathAttr(pose, dwaRollout(robot, pose, v, w)))
    return out
  }, [robot, pose, showGray])
  // Where the inspected rollout comes closest to an obstacle point.
  let near: { at: DwaPose; to: Vec2 } | null = null
  let nearest = Infinity
  for (const p of selected.path) {
    for (const o of decision.used) {
      const dx = p[0] - o[0]
      const dy = p[1] - o[1]
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < nearest) {
        nearest = dist
        near = { at: p, to: o }
      }
    }
  }
  const end = selected.path[selected.path.length - 1] ?? pose
  const best =
    stage === 3 && decision.best >= 0
      ? decision.candidates[decision.best]
      : undefined
  const arc =
    stage >= 2 && Number.isFinite(contact) && selected.v > 0
      ? Array.from({ length: 49 }, (_, k) =>
          advanceUnicycle(
            pose,
            selected.v,
            selected.w,
            ((contact / selected.v) * k) / 48
          )
        )
      : null
  const contactAt = arc ? arc[arc.length - 1] : undefined
  const heading: Vec2 = [
    pose[0] + 0.3 * Math.cos(pose[2]),
    pose[1] + 0.3 * Math.sin(pose[2]),
  ]
  return (
    <svg
      viewBox={WORLD_VIEWBOX}
      role="img"
      aria-label="위에서 본 Scene. 로봇, 기둥, 목표점과 후보마다 굴려 본 궤적을 그립니다. x축은 로봇이 처음 보는 방향, y축은 그 왼쪽이고 격자 한 칸은 0.5 m입니다."
    >
      {[0, 0.5, 1, 1.5, 2, 2.5].map((x) => (
        <line
          key={`gx${x}`}
          {...svgLine([WX(x), WY(WORLD.yMax)], [WX(x), WY(WORLD.yMin)])}
          className="grid"
        />
      ))}
      {[-1, -0.5, 0, 0.5, 1].map((y) => (
        <line
          key={`gy${y}`}
          {...svgLine([WX(WORLD.xMin), WY(y)], [WX(WORLD.xMax), WY(y)])}
          className="grid"
        />
      ))}
      {[0, 1, 2].map((x) => (
        <text
          key={`tx${x}`}
          x={svgNum(WX(x) + 3)}
          y={svgNum(WY(WORLD.yMin) - 4)}
          className="tick"
        >
          {x} m
        </text>
      ))}
      {gray.map((points, i) => (
        <polyline key={`g${i}`} points={points} className="ray gray" />
      ))}
      <circle
        {...svgCircle(
          [WX(PILLAR_X), WY(pillarY)],
          (PILLAR_R + robot.bodyRadius) * WORLD.scale
        )}
        className="inflated"
      />
      <circle
        {...svgCircle([WX(PILLAR_X), WY(pillarY)], PILLAR_R * WORLD.scale)}
        className="pillar"
      />
      {obstacles.map((o, i) => (
        <circle
          key={`o${i}`}
          {...svgCircle([WX(o[0]), WY(o[1])], 1.3)}
          className="obstacle-point"
        />
      ))}
      {decision.candidates.map((c) => (
        <polyline
          key={c.index}
          points={pathAttr(pose, c.path)}
          className={`ray ${stage === 1 ? "plain" : status(c)}`}
        />
      ))}
      {best && (
        <polyline points={pathAttr(pose, best.path)} className="ray best" />
      )}
      <polyline points={pathAttr(pose, selected.path)} className="ray pick" />
      {arc && (
        <polyline
          points={svgPoints(
            arc.map((p): [number, number] => [WX(p[0]), WY(p[1])])
          )}
          className="arc"
        />
      )}
      {contactAt && (
        <>
          <circle
            {...svgCircle(
              [WX(contactAt[0]), WY(contactAt[1])],
              robot.bodyRadius * WORLD.scale
            )}
            className="contact-body"
          />
          <circle
            {...svgCircle([WX(contactAt[0]), WY(contactAt[1])], 2.5)}
            className="contact-dot"
          />
        </>
      )}
      {stage >= 2 && near && (
        <>
          <circle
            {...svgCircle(
              [WX(near.at[0]), WY(near.at[1])],
              robot.bodyRadius * WORLD.scale
            )}
            className="near-body"
          />
          <line
            {...svgLine(
              [WX(near.at[0]), WY(near.at[1])],
              [WX(near.to[0]), WY(near.to[1])]
            )}
            className="near-line"
          />
        </>
      )}
      {stage === 3 && (
        <line
          {...svgLine([WX(end[0]), WY(end[1])], [WX(GOAL[0]), WY(GOAL[1])])}
          className="to-goal"
        />
      )}
      <rect
        x={svgNum(WX(end[0]) - 3)}
        y={svgNum(WY(end[1]) - 3)}
        width={6}
        height={6}
        className="end"
      />
      {trail.length > 1 && (
        <polyline
          points={svgPoints(
            trail.map((p): [number, number] => [WX(p[0]), WY(p[1])])
          )}
          className="trail"
        />
      )}
      <circle {...svgCircle([WX(GOAL[0]), WY(GOAL[1])], 7)} className="goal" />
      <line
        {...svgLine(
          [WX(GOAL[0]) - 7, WY(GOAL[1])],
          [WX(GOAL[0]) + 7, WY(GOAL[1])]
        )}
        className="goal"
      />
      <line
        {...svgLine(
          [WX(GOAL[0]), WY(GOAL[1]) - 7],
          [WX(GOAL[0]), WY(GOAL[1]) + 7]
        )}
        className="goal"
      />
      <circle
        {...svgCircle(
          [WX(pose[0]), WY(pose[1])],
          robot.bodyRadius * WORLD.scale
        )}
        className="robot"
      />
      <line
        {...svgLine(
          [WX(pose[0]), WY(pose[1])],
          [WX(heading[0]), WY(heading[1])]
        )}
        className="robot-heading"
      />
    </svg>
  )
}

/* ---------------------------------- Widget ---------------------------------- */

function initialState(s: Settings): DwaState {
  return { cycle: 0, pose: DECK_DWA_SCENE.start, v: s.v0, w: s.w0 }
}

/**
 * Lesson 7: the velocity-space figure of page 81 of the learner's deck (Vs, the
 * dynamic window Vd, the 7 × 15 candidates and the current velocity) linked to the
 * rollouts of the same candidates in the scene of b09_dwa_fan.py. Three stages
 * follow the deck: the window and its candidates, the discard test of the book's
 * DWA module, and the score. The inspected candidate also shows the paper's
 * dist(v, ω), and the step and play buttons repeat the decision every period.
 */
export function DynamicWindowApproach() {
  const id = useId()
  const [settings, setSettings] = useState<Settings>(DEFAULTS)
  const [trail, setTrail] = useState<DwaState[]>(() => [initialState(DEFAULTS)])
  const [pick, setPick] = useState<{ iv: number; iw: number } | null>(null)
  const [stage, setStage] = useState<Stage>(1)
  const [zoom, setZoom] = useState(false)
  const [showGray, setShowGray] = useState(true)
  const [playing, setPlaying] = useState(false)

  const robot = useMemo<DwaRobot>(
    () => ({
      ...DECK_DWA,
      period: settings.period,
      accV: settings.accV,
      accW: settings.accW,
      horizon: settings.horizon,
    }),
    [settings.period, settings.accV, settings.accW, settings.horizon]
  )
  const obstacles = useMemo(
    () =>
      circlePoints(
        [PILLAR_X, settings.pillarY],
        PILLAR_R,
        DECK_DWA_SCENE.pillarPoints
      ),
    [settings.pillarY]
  )
  const state = trail[trail.length - 1]!
  const decision = useMemo(
    () => dwaDecide(robot, state.pose, state.v, state.w, GOAL, obstacles),
    [robot, state, obstacles]
  )
  const selected =
    decision.candidates[
      pick
        ? Math.min(pick.iw, robot.nW - 1) * robot.nV +
          Math.min(pick.iv, robot.nV - 1)
        : Math.max(decision.best, 0)
    ]!
  const contact = arcDistanceToContact(
    state.pose,
    selected.v,
    selected.w,
    decision.used,
    robot.bodyRadius
  )
  const paperDiscarded = useMemo(
    () =>
      decision.candidates.filter(
        (c) =>
          !(
            c.v <=
            stoppableSpeed(
              arcDistanceToContact(
                state.pose,
                c.v,
                c.w,
                decision.used,
                robot.bodyRadius
              ),
              robot.accV
            )
          )
      ).length,
    [decision, state.pose, robot]
  )
  const gdx = state.pose[0] - GOAL[0]
  const gdy = state.pose[1] - GOAL[1]
  const arrived = Math.sqrt(gdx * gdx + gdy * gdy) < ARRIVE_RADIUS

  const step = (count: number) => {
    setPick(null)
    setTrail((t) => {
      const out = [...t]
      for (let k = 0; k < count; k++) {
        const cur = out[out.length - 1]!
        const dx = cur.pose[0] - GOAL[0]
        const dy = cur.pose[1] - GOAL[1]
        if (Math.sqrt(dx * dx + dy * dy) < ARRIVE_RADIUS) break
        out.push(dwaCycle(robot, cur, GOAL, obstacles).next)
      }
      return out
    })
  }

  useEffect(() => {
    if (!playing) return
    if (arrived) {
      setPlaying(false)
      return
    }
    // step reads only robot and obstacles, which are dependencies here.
    const timer = setInterval(() => step(1), PLAY_MS)
    return () => clearInterval(timer)
  }, [playing, arrived, robot, obstacles]) // eslint-disable-line react-hooks/exhaustive-deps

  const change = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch }
    setSettings(next)
    setTrail([initialState(next)])
    setPick(null)
    setPlaying(false)
  }

  const win = decision.window
  const discarded = decision.collisions + decision.tooClose
  const best =
    decision.best >= 0 ? decision.candidates[decision.best] : undefined
  const brake = brakingDistance(selected.v, robot.accV)
  const limit = stoppableSpeed(selected.clearance, robot.accV)
  const T = robot.period
  const verdict = selected.collides
    ? `버림: ${fmt(robot.horizon, 1)}초 안에 몸이 기둥에 닿습니다(여유 거리 ${fmt(selected.clearance)} m ≤ 0).`
    : selected.feasible
      ? `남김: v ${fmt(selected.v)} ≤ √(2 × ${fmt(robot.accV, 2)} × ${fmt(selected.clearance)}) = ${fmt(limit)}. 제동 거리 ${fmt(brake)} m가 여유 거리보다 짧습니다.`
      : `버림: v ${fmt(selected.v)} > √(2 × ${fmt(robot.accV, 2)} × ${fmt(selected.clearance)}) = ${fmt(limit)}. 제동 거리 ${fmt(brake)} m가 여유 거리보다 깁니다.`
  const paperVerdict = Number.isFinite(contact)
    ? `${fmt(contact)} m. 제동 거리 ${fmt(brake)} m가 ${brake <= contact ? "더 짧아서 남깁니다" : "더 길어서 버립니다"}.`
    : "∞. 원(또는 직선)을 끝까지 따라가도 닿지 않아서 남깁니다."
  const statusText = arrived
    ? `${state.cycle}번째 주기(${fmt(state.cycle * T, 1)}초)에 목표점 ${ARRIVE_RADIUS} m 안에 들어왔습니다.`
    : stage === 1
      ? `동적 윈도 v ${fmt(win.vLo)} ~ ${fmt(win.vHi)} m/s, ω ${fmt(win.wLo)} ~ ${fmt(win.wHi)} rad/s 안의 후보 ${decision.candidates.length}개를 ${fmt(robot.horizon, 1)}초씩 굴려 봅니다.`
      : stage === 2
        ? `후보 ${decision.candidates.length}개 가운데 ${discarded}개를 버리고 ${decision.candidates.length - discarded}개를 남겼습니다.`
        : decision.blocked
          ? `후보 ${decision.candidates.length}개를 모두 버렸습니다. 교안 코드는 이때 v 0, ω 0을 냅니다.`
          : `남은 ${decision.candidates.length - discarded}개 가운데 점수가 가장 높은 v ${fmt(decision.command.v)} m/s, ω ${fmt(decision.command.w)} rad/s를 냅니다.`

  return (
    <figure
      className="dwa-root"
      aria-label="동적 윈도 방식(DWA)에서 속도 공간의 후보와 그 궤적을 함께 보는 실습"
    >
      <div className="stages" role="group" aria-label="보기 단계">
        {STAGES.map((s) => (
          <button
            key={s.stage}
            type="button"
            className="choice"
            aria-pressed={stage === s.stage}
            onClick={() => setStage(s.stage)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <p className="note">{STAGES[stage - 1]!.note}</p>
      <p className="status" aria-live="polite">
        {statusText}
      </p>
      <div className="layout">
        <section className="panel">
          <div className="panel-head">
            <span className="panel-title">속도 공간 (교안 81쪽의 그림)</span>
            <button
              type="button"
              className="choice"
              aria-pressed={zoom}
              onClick={() => setZoom((z) => !z)}
            >
              {zoom ? "전체 보기" : "윈도 확대"}
            </button>
          </div>
          <VelocitySpace
            robot={robot}
            stage={stage}
            zoom={zoom}
            current={{ v: state.v, w: state.w }}
            decision={decision}
            selected={selected}
            onSelect={(c) => setPick({ iv: c.iv, iw: c.iw })}
          />
          <ul className="legend">
            <li>
              <span className="swatch vs" /> 로봇이 낼 수 있는 전체 V
              <sub>s</sub>
            </li>
            <li>
              <span className="swatch vd" /> 동적 윈도 V<sub>d</sub>
            </li>
            <li>
              <span className="mark now" /> 지금 속도(교안의 빨간 점)
            </li>
            {stage === 1 ? (
              <li>
                <span className="mark plain" /> 후보
              </li>
            ) : (
              <>
                <li>
                  <span className="mark ok" /> 남긴 후보
                </li>
                <li>
                  <span className="mark hit">×</span> 버림: 닿음
                </li>
                <li>
                  <span className="mark near" /> 버림: 빠르기에 비해 가까움
                </li>
              </>
            )}
            {stage === 3 && (
              <li>
                <span className="mark best" /> 고른 후보
              </li>
            )}
            <li>
              <span className="mark pick" /> 살펴보는 후보(점을 누르면 바뀜)
            </li>
            {!zoom && (
              <li>
                <span className="line same" /> 살펴보는 후보와 반지름 v/ω가 같은
                점들
              </li>
            )}
          </ul>
        </section>
        <section className="panel">
          <div className="panel-head">
            <span className="panel-title">
              위에서 본 Scene (교안 84쪽의 그림)
            </span>
          </div>
          <World
            robot={robot}
            stage={stage}
            pose={state.pose}
            trail={trail.map((s) => s.pose)}
            decision={decision}
            selected={selected}
            obstacles={obstacles}
            pillarY={settings.pillarY}
            showGray={showGray}
            contact={contact}
          />
          <ul className="legend">
            {showGray && (
              <li>
                <span className="line gray" /> 가속도 한계를 무시하면 고를 수
                있었던 궤적
              </li>
            )}
            {stage === 1 ? (
              <li>
                <span className="line plain" /> 윈도 안의 후보를 굴려 본 궤적
              </li>
            ) : (
              <>
                <li>
                  <span className="line ok" /> 남긴 후보
                </li>
                <li>
                  <span className="line hit" /> 버림: 닿음
                </li>
                <li>
                  <span className="line near" /> 버림: 가까움
                </li>
              </>
            )}
            {stage === 3 && (
              <li>
                <span className="line best" /> 고른 궤적
              </li>
            )}
            <li>
              <span className="line pick" /> 살펴보는 후보
            </li>
            <li>
              <span className="line inflated" /> 로봇 중심이 들어가면 몸이 닿는
              원
            </li>
            {trail.length > 1 && (
              <li>
                <span className="line trail" /> 지나온 길
              </li>
            )}
          </ul>
        </section>
      </div>

      <div className="readouts">
        <dl className="readout">
          <dt>지금 속도</dt>
          <dd>
            v {fmt(state.v)} m/s, ω {fmt(state.w)} rad/s
          </dd>
          <dt>v의 범위</dt>
          <dd>
            max(0, {fmt(state.v)} − {fmt(robot.accV, 2)} × {fmt(T, 2)}) ~
            min(0.5, {fmt(state.v)} + {fmt(robot.accV, 2)} × {fmt(T, 2)}) ={" "}
            {fmt(win.vLo)} ~ {fmt(win.vHi)} m/s
          </dd>
          <dt>ω의 범위</dt>
          <dd>
            max(−1.5, {fmt(state.w)} − {fmt(robot.accW, 1)} × {fmt(T, 2)}) ~
            min(1.5, {fmt(state.w)} + {fmt(robot.accW, 1)} × {fmt(T, 2)}) ={" "}
            {fmt(win.wLo)} ~ {fmt(win.wHi)} rad/s
          </dd>
          <dt>후보</dt>
          <dd>
            {robot.nV} × {robot.nW} = {decision.candidates.length}개, v 간격{" "}
            {fmt((win.vHi - win.vLo) / (robot.nV - 1), 4)} m/s, ω 간격{" "}
            {fmt((win.wHi - win.wLo) / (robot.nW - 1), 4)} rad/s
          </dd>
          {stage >= 2 && (
            <>
              <dt>버린 후보</dt>
              <dd>
                {discarded}개 (닿음 {decision.collisions}, 빠르기에 비해 가까움{" "}
                {decision.tooClose})
              </dd>
              <dt>논문의 식 (14)로 버릴 후보</dt>
              <dd>{paperDiscarded}개</dd>
            </>
          )}
          {stage === 3 && (
            <>
              <dt>고른 명령</dt>
              <dd>
                {best
                  ? `v ${fmt(best.v)} m/s, ω ${fmt(best.w)} rad/s (${arcShape(best.v, best.w)})`
                  : "없음. v 0, ω 0을 냅니다."}
              </dd>
            </>
          )}
          <dt>주기</dt>
          <dd>
            {state.cycle}번째 ({fmt(state.cycle * T, 1)}초)
          </dd>
          <dt>로봇 자세</dt>
          <dd>
            x {fmt(state.pose[0])} m, y {fmt(state.pose[1])} m, φ{" "}
            {fmt(wrapAngle(state.pose[2]) * DEG_PER_RAD, 1)}°
          </dd>
        </dl>
        <dl className="readout">
          <dt>살펴보는 후보</dt>
          <dd>
            v {fmt(selected.v)} m/s, ω {fmt(selected.w)} rad/s (v{" "}
            {selected.iv + 1}번째, ω {selected.iw + 1}번째)
          </dd>
          <dt>궤적 모양</dt>
          <dd>{arcShape(selected.v, selected.w)}</dd>
          <dt>{fmt(robot.horizon, 1)}초 동안 가는 길이</dt>
          <dd>{fmt(selected.v * robot.horizon)} m</dd>
          {stage >= 2 && (
            <>
              <dt>가장 가까울 때의 여유 거리</dt>
              <dd>{fmt(selected.clearance)} m</dd>
              <dt>제동 거리 v²/(2a)</dt>
              <dd>{fmt(brake)} m</dd>
              <dt>교안 코드의 판정</dt>
              <dd className={selected.feasible ? "ok-text" : "bad-text"}>
                {verdict}
              </dd>
              <dt>논문의 dist(v, ω)</dt>
              <dd>{paperVerdict}</dd>
            </>
          )}
          {stage === 3 && (
            <>
              <dt>끝점에서 목표점까지</dt>
              <dd>{fmt(selected.endDistance)} m</dd>
              <dt>점수</dt>
              <dd>
                {fmt(selected.goalTerm)} + {fmt(selected.clearanceTerm)} +{" "}
                {fmt(selected.speedTerm)} = {fmt(selected.rawScore)}
                {selected.feasible ? "" : " (버린 후보라서 고르지 않음)"}
              </dd>
            </>
          )}
        </dl>
      </div>

      <fieldset className="controls">
        <legend>움직여 보기</legend>
        <div className="buttons">
          <button
            type="button"
            className="choice"
            disabled={arrived || playing}
            onClick={() => step(1)}
          >
            한 주기 진행 ({fmt(T, 2)}초)
          </button>
          <button
            type="button"
            className="choice"
            aria-pressed={playing}
            disabled={arrived}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? "멈춤" : "계속 진행"}
          </button>
          <button
            type="button"
            className="choice"
            onClick={() => {
              setPlaying(false)
              setPick(null)
              setTrail([initialState(settings)])
            }}
          >
            처음으로
          </button>
          <button
            type="button"
            className="choice"
            aria-pressed={pick === null}
            onClick={() => setPick(null)}
          >
            고른 후보 살펴보기
          </button>
        </div>
        <label className="check">
          <input
            type="checkbox"
            checked={showGray}
            onChange={(e) => setShowGray(e.target.checked)}
          />
          가속도 한계를 무시하면 고를 수 있었던 궤적(회색)도 그리기
        </label>
        <p className="group">살펴볼 후보</p>
        <Slider
          id={`${id}-iv`}
          label="v 번호(아래부터)"
          value={selected.iv + 1}
          min={1}
          max={robot.nV}
          step={1}
          display={`${selected.iv + 1} / ${robot.nV}`}
          onChange={(v) => setPick({ iv: Math.round(v) - 1, iw: selected.iw })}
        />
        <Slider
          id={`${id}-iw`}
          label="ω 번호(왼쪽부터)"
          value={selected.iw + 1}
          min={1}
          max={robot.nW}
          step={1}
          display={`${selected.iw + 1} / ${robot.nW}`}
          onChange={(w) => setPick({ iv: selected.iv, iw: Math.round(w) - 1 })}
        />
        <p className="group">
          처음 상태와 로봇의 한계(바꾸면 처음 상태로 돌아갑니다)
        </p>
        <Slider
          id={`${id}-v0`}
          label="처음 선속도 v"
          value={settings.v0}
          min={0}
          max={0.5}
          step={0.05}
          display={`${fmt(settings.v0, 2)} m/s`}
          onChange={(v0) => change({ v0 })}
        />
        <Slider
          id={`${id}-w0`}
          label="처음 각속도 ω"
          value={settings.w0}
          min={-1.5}
          max={1.5}
          step={0.1}
          display={`${fmt(settings.w0, 1)} rad/s`}
          onChange={(w0) => change({ w0 })}
        />
        <Slider
          id={`${id}-dt`}
          label="제어 주기 Δt"
          value={settings.period}
          min={0.05}
          max={0.5}
          step={0.05}
          display={`${fmt(settings.period, 2)} s`}
          onChange={(period) => change({ period })}
        />
        <Slider
          id={`${id}-av`}
          label="선가속도 한계"
          value={settings.accV}
          min={0.25}
          max={3}
          step={0.25}
          display={`${fmt(settings.accV, 2)} m/s²`}
          onChange={(accV) => change({ accV })}
        />
        <Slider
          id={`${id}-aw`}
          label="각가속도 한계"
          value={settings.accW}
          min={0.5}
          max={6}
          step={0.5}
          display={`${fmt(settings.accW, 1)} rad/s²`}
          onChange={(accW) => change({ accW })}
        />
        <Slider
          id={`${id}-T`}
          label="굴려 보는 시간"
          value={settings.horizon}
          min={0.5}
          max={3}
          step={0.5}
          display={`${fmt(settings.horizon, 1)} s`}
          onChange={(horizon) => change({ horizon })}
        />
        <Slider
          id={`${id}-py`}
          label="기둥 중심의 y"
          value={settings.pillarY}
          min={-0.3}
          max={0.3}
          step={0.05}
          display={`${fmt(settings.pillarY, 2)} m`}
          onChange={(pillarY) => change({ pillarY })}
        />
        <button
          type="button"
          className="choice"
          onClick={() => change(DEFAULTS)}
        >
          교안 81쪽의 값으로
        </button>
      </fieldset>
      <style jsx>{`
        .dwa-root {
          --dwa-border: color-mix(in srgb, currentColor 18%, transparent);
          --dwa-muted: color-mix(in srgb, currentColor 70%, transparent);
          --dwa-faint: color-mix(in srgb, currentColor 22%, transparent);
          --dwa-surface: color-mix(in srgb, currentColor 4%, transparent);
          --dwa-accent: #2563eb;
          --dwa-vs: #0f766e;
          --dwa-vd: #eab308;
          --dwa-ok: #16a34a;
          --dwa-hit: #dc2626;
          --dwa-near: #d97706;
          --dwa-best: #2563eb;
          --dwa-pillar: #64748b;
          --dwa-robot: #7c3aed;
          --dwa-goal: #be123c;
          container-type: inline-size;
          margin: 1.5rem 0;
          padding: 1rem;
          border: 1px solid var(--dwa-border);
          border-radius: 0.75rem;
          background: var(--dwa-surface);
          font-size: 0.9rem;
          word-break: keep-all;
          overflow-wrap: anywhere;
        }
        :global(.dark) .dwa-root,
        :global([data-theme="dark"]) .dwa-root {
          --dwa-accent: #60a5fa;
          --dwa-vs: #2dd4bf;
          --dwa-vd: #facc15;
          --dwa-ok: #4ade80;
          --dwa-hit: #f87171;
          --dwa-near: #fbbf24;
          --dwa-best: #60a5fa;
          --dwa-pillar: #94a3b8;
          --dwa-robot: #a78bfa;
          --dwa-goal: #fb7185;
        }
        .stages {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
        }
        .note {
          margin: 0.5rem 0 0.25rem;
          color: var(--dwa-muted);
          font-size: 0.85rem;
        }
        .status {
          margin: 0 0 0.75rem;
          font-weight: 600;
        }
        .layout,
        .readouts {
          display: grid;
          gap: 1rem;
          grid-template-columns: minmax(0, 1fr);
        }
        @container (min-width: 720px) {
          .layout,
          .readouts {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: start;
          }
        }
        .readouts {
          margin-top: 1rem;
        }
        .panel {
          min-width: 0;
        }
        .panel-head {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.4rem;
          margin-bottom: 0.35rem;
        }
        .panel-title {
          font-weight: 600;
        }
        .panel :global(svg) {
          display: block;
          width: 100%;
          height: auto;
          border: 1px solid var(--dwa-border);
          border-radius: 0.5rem;
          background: color-mix(in srgb, currentColor 2%, transparent);
        }
        .panel :global(.vs) {
          fill: color-mix(in srgb, var(--dwa-vs) 10%, transparent);
          stroke: var(--dwa-vs);
          stroke-width: 1.5;
        }
        .panel :global(.vd) {
          fill: color-mix(in srgb, var(--dwa-vd) 45%, transparent);
          stroke: color-mix(in srgb, var(--dwa-vd) 75%, currentColor);
          stroke-width: 1.2;
        }
        .panel :global(.axis) {
          stroke: var(--dwa-muted);
          stroke-width: 1;
        }
        .panel :global(.tick) {
          fill: var(--dwa-muted);
          font-size: 10px;
        }
        .panel :global(.title) {
          fill: var(--dwa-muted);
          font-size: 11px;
        }
        .panel :global(.label) {
          font-size: 12px;
          font-weight: 600;
        }
        .panel :global(.sub) {
          font-size: 9px;
        }
        .panel :global(.vs-label) {
          fill: var(--dwa-vs);
        }
        .panel :global(.vd-label) {
          fill: color-mix(in srgb, var(--dwa-vd) 55%, currentColor);
        }
        .panel :global(.now-label) {
          fill: currentColor;
        }
        .panel :global(.same-radius) {
          stroke: var(--dwa-muted);
          stroke-width: 1;
          stroke-dasharray: 3 3;
        }
        .panel :global(.cand) {
          cursor: pointer;
        }
        .panel :global(.cand:focus) {
          outline: none;
        }
        .panel :global(.cand:focus-visible .hit-area) {
          stroke: var(--dwa-accent);
          stroke-width: 2;
        }
        .panel :global(.hit-area) {
          fill: transparent;
          stroke: none;
        }
        .panel :global(.cand.plain circle:not(.hit-area)) {
          fill: currentColor;
        }
        .panel :global(.cand.ok circle:not(.hit-area)) {
          fill: var(--dwa-ok);
        }
        .panel :global(.cand.near circle:not(.hit-area)) {
          fill: none;
          stroke: var(--dwa-near);
          stroke-width: 1.2;
        }
        .panel :global(.cand.hit line) {
          stroke: var(--dwa-hit);
          stroke-width: 1.2;
        }
        .panel :global(.best-ring) {
          fill: none;
          stroke: var(--dwa-best);
          stroke-width: 2;
        }
        .panel :global(.pick-ring) {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.2;
          stroke-dasharray: 2 2;
        }
        .panel :global(.now) {
          fill: currentColor;
          stroke: var(--dwa-vd);
          stroke-width: 1;
        }
        .panel :global(.grid) {
          stroke: var(--dwa-faint);
          stroke-width: 0.6;
        }
        .panel :global(.ray) {
          fill: none;
          stroke-width: 1;
          stroke-linejoin: round;
        }
        .panel :global(.ray.gray) {
          stroke: color-mix(in srgb, currentColor 20%, transparent);
          stroke-width: 0.7;
        }
        .panel :global(.ray.plain) {
          stroke: color-mix(in srgb, currentColor 55%, transparent);
        }
        .panel :global(.ray.ok) {
          stroke: var(--dwa-ok);
        }
        .panel :global(.ray.hit) {
          stroke: var(--dwa-hit);
        }
        .panel :global(.ray.near) {
          stroke: var(--dwa-near);
        }
        .panel :global(.ray.best) {
          stroke: var(--dwa-best);
          stroke-width: 3;
        }
        .panel :global(.ray.pick) {
          stroke: currentColor;
          stroke-width: 1.6;
          stroke-dasharray: 4 3;
        }
        .panel :global(.arc) {
          fill: none;
          stroke: var(--dwa-muted);
          stroke-width: 1;
          stroke-dasharray: 1 3;
        }
        .panel :global(.contact-body) {
          fill: none;
          stroke: var(--dwa-hit);
          stroke-width: 1;
          stroke-dasharray: 2 2;
        }
        .panel :global(.contact-dot) {
          fill: var(--dwa-hit);
        }
        .panel :global(.near-body) {
          fill: none;
          stroke: currentColor;
          stroke-width: 0.8;
          stroke-dasharray: 2 2;
        }
        .panel :global(.near-line) {
          stroke: var(--dwa-near);
          stroke-width: 1.5;
        }
        .panel :global(.to-goal) {
          stroke: var(--dwa-goal);
          stroke-width: 0.8;
          stroke-dasharray: 2 3;
        }
        .panel :global(.end) {
          fill: currentColor;
        }
        .panel :global(.pillar) {
          fill: color-mix(in srgb, var(--dwa-pillar) 55%, transparent);
          stroke: var(--dwa-pillar);
        }
        .panel :global(.inflated) {
          fill: none;
          stroke: var(--dwa-pillar);
          stroke-width: 1;
          stroke-dasharray: 5 3;
        }
        .panel :global(.obstacle-point) {
          fill: currentColor;
        }
        .panel :global(.trail) {
          fill: none;
          stroke: var(--dwa-robot);
          stroke-width: 2;
        }
        .panel :global(.goal) {
          fill: none;
          stroke: var(--dwa-goal);
          stroke-width: 1.5;
        }
        .panel :global(.robot) {
          fill: color-mix(in srgb, var(--dwa-robot) 22%, transparent);
          stroke: var(--dwa-robot);
          stroke-width: 1.5;
        }
        .panel :global(.robot-heading) {
          stroke: var(--dwa-robot);
          stroke-width: 2;
        }
        .legend {
          display: flex;
          flex-wrap: wrap;
          gap: 0.25rem 0.9rem;
          margin: 0.45rem 0 0;
          padding: 0;
          list-style: none;
          font-size: 0.8rem;
          color: var(--dwa-muted);
        }
        .legend li {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          margin: 0;
        }
        .swatch {
          display: inline-block;
          width: 0.9rem;
          height: 0.7rem;
          border-radius: 0.15rem;
        }
        .swatch.vs {
          background: color-mix(in srgb, var(--dwa-vs) 20%, transparent);
          border: 1px solid var(--dwa-vs);
        }
        .swatch.vd {
          background: color-mix(in srgb, var(--dwa-vd) 60%, transparent);
          border: 1px solid var(--dwa-vd);
        }
        .mark {
          display: inline-block;
          width: 0.6rem;
          height: 0.6rem;
          border-radius: 50%;
          line-height: 0.6rem;
          text-align: center;
        }
        .mark.now {
          border-radius: 0;
          transform: rotate(45deg) scale(0.8);
          background: currentColor;
        }
        .mark.plain {
          background: currentColor;
          transform: scale(0.7);
        }
        .mark.ok {
          background: var(--dwa-ok);
        }
        .mark.hit {
          width: auto;
          height: auto;
          border-radius: 0;
          color: var(--dwa-hit);
          font-weight: 700;
        }
        .mark.near {
          border: 1.5px solid var(--dwa-near);
        }
        .mark.best {
          border: 2px solid var(--dwa-best);
        }
        .mark.pick {
          border: 1.5px dashed currentColor;
        }
        .line {
          display: inline-block;
          width: 1.2rem;
          height: 0;
          border-top: 2px solid currentColor;
        }
        .line.same {
          border-top: 1px dashed currentColor;
        }
        .line.gray {
          border-top-color: color-mix(in srgb, currentColor 30%, transparent);
        }
        .line.plain {
          border-top-color: color-mix(in srgb, currentColor 55%, transparent);
        }
        .line.ok {
          border-top-color: var(--dwa-ok);
        }
        .line.hit {
          border-top-color: var(--dwa-hit);
        }
        .line.near {
          border-top-color: var(--dwa-near);
        }
        .line.best {
          border-top: 3px solid var(--dwa-best);
        }
        .line.pick {
          border-top: 2px dashed currentColor;
        }
        .line.inflated {
          border-top: 2px dashed var(--dwa-pillar);
        }
        .line.trail {
          border-top-color: var(--dwa-robot);
        }
        .readout {
          display: grid;
          grid-template-columns: minmax(7rem, auto) minmax(0, 1fr);
          gap: 0.3rem 0.75rem;
          margin: 0;
          padding: 0.6rem 0.75rem;
          border: 1px solid var(--dwa-border);
          border-radius: 0.5rem;
          min-width: 0;
        }
        .readout dt {
          color: var(--dwa-muted);
        }
        .readout dd {
          margin: 0;
          font-variant-numeric: tabular-nums;
          min-width: 0;
        }
        .ok-text {
          color: var(--dwa-ok);
        }
        .bad-text {
          color: var(--dwa-hit);
        }
        @container (max-width: 420px) {
          .readout {
            grid-template-columns: minmax(0, 1fr);
          }
          .readout dd {
            margin-bottom: 0.35rem;
          }
        }
        .controls {
          margin: 1rem 0 0;
          padding: 0.6rem 0.75rem;
          border: 1px solid var(--dwa-border);
          border-radius: 0.5rem;
          min-width: 0;
        }
        legend {
          padding: 0 0.25rem;
          font-weight: 600;
        }
        .buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
          margin-bottom: 0.4rem;
        }
        .choice {
          padding: 0.25rem 0.6rem;
          border: 1px solid var(--dwa-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          font-size: 0.85rem;
          cursor: pointer;
        }
        .choice:disabled {
          opacity: 0.5;
          cursor: default;
        }
        .choice[aria-pressed="true"] {
          border-color: var(--dwa-accent);
          background: color-mix(in srgb, var(--dwa-accent) 16%, transparent);
          font-weight: 600;
        }
        .check {
          display: flex;
          gap: 0.5rem;
          align-items: flex-start;
          margin: 0.4rem 0;
          font-size: 0.85rem;
        }
        .check input {
          margin-top: 0.2rem;
          accent-color: var(--dwa-accent);
        }
        .group {
          margin: 0.8rem 0 0.2rem;
          font-weight: 600;
          font-size: 0.85rem;
        }
      `}</style>
    </figure>
  )
}
