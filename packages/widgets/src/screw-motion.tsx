"use client"

import { useId, useState, type ReactNode } from "react"

import {
  degToRad,
  matrixExp6,
  maxAbsDiff,
  mul4,
  planar3rPoE,
  screwMotionGeometric,
  screwToAxis,
  translationAlong,
  vecToSe3,
  type Mat4,
  type Vec3,
  type Vec6,
} from "@workspace/kinematics"

import {
  arrowHead,
  fmt,
  fmtSmall,
  fmtVec,
  labelAt,
  MatrixView,
  pointsAttr,
  project,
  SliderRow,
  useOrbit,
  type P2,
  type View,
} from "./exp-shared"
import styles from "./exp-widgets.module.css"

const DEG = Math.PI / 180

function rotZ(deg: number, x: number, y: number): Mat4 {
  const c = Math.cos(deg * DEG)
  const s = Math.sin(deg * DEG)
  return [
    [c, -s, 0, x],
    [s, c, 0, y],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
}

const IDENTITY = rotZ(0, 0, 0)
/** Example 3.26 passes through q = ((5 + sqrt 3) / 2, (5 + sqrt 3) / 2); the book rounds it to 3.37. */
const A = (5 + Math.sqrt(3)) / 2
const LENGTHS: [number, number, number] = [1, 0.8, 0.4]

interface Preset {
  key: string
  label: string
  /** Rotation about a line (finite pitch) or pure translation (infinite pitch). */
  kind: "rotation" | "translation"
  q: Vec3
  /** Unit direction: the rotation axis, or the translation direction. */
  s: Vec3
  h: number
  start: Mat4
  startLabel: string
  target?: Mat4
  targetLabel?: string
  initial: number
  center: Vec3
  radius: number
  axisLength: number
  view: View
  /** Draw the planar 3R arm of lesson 1 (only meaningful with zero pitch). */
  arm?: boolean
}

const TOP_VIEW: View = { az: -70 * DEG, el: 55 * DEG }
const SIDE_VIEW: View = { az: 30 * DEG, el: 20 * DEG }

const PRESETS: Preset[] = [
  {
    key: "joint2",
    label: "수업 1의 joint 2",
    kind: "rotation",
    q: [1, 0, 0],
    s: [0, 0, 1],
    h: 0,
    start: rotZ(0, 2.2, 0),
    startLabel: "M",
    initial: 45,
    center: [1.1, 0.2, 0],
    radius: 1.6,
    axisLength: 0.4,
    view: TOP_VIEW,
    arm: true,
  },
  {
    key: "ex326",
    label: "예제 3.26",
    kind: "rotation",
    q: [A, A, 0],
    s: [0, 0, 1],
    h: 0,
    start: rotZ(30, 1, 2),
    startLabel: "{b}",
    target: rotZ(60, 2, 1),
    targetLabel: "{c}",
    initial: 0,
    center: [1.8, 1.8, 0],
    radius: 3.1,
    axisLength: 0.7,
    view: TOP_VIEW,
  },
  {
    key: "helix",
    label: "피치가 있는 스크류",
    kind: "rotation",
    q: [0.6, 0, 0],
    s: [0, 0, 1],
    h: 0.1,
    start: IDENTITY,
    startLabel: "{s}",
    initial: 360,
    center: [0.6, 0, 0.35],
    radius: 1.3,
    axisLength: 0.35,
    view: SIDE_VIEW,
  },
  {
    key: "translation",
    label: "순수한 평행이동",
    kind: "translation",
    q: [0, 0, 0],
    s: [0, 0.6, 0.8],
    h: Number.POSITIVE_INFINITY,
    start: IDENTITY,
    startLabel: "{s}",
    initial: 1,
    center: [0, 0.35, 0.5],
    radius: 1.3,
    axisLength: 0.35,
    view: SIDE_VIEW,
  },
]

const AXES = [
  { j: 0, line: styles.axisX, fill: styles.fillX },
  { j: 1, line: styles.axisY, fill: styles.fillY },
  { j: 2, line: styles.axisZ, fill: styles.fillZ },
] as const

const originOf = (t: Mat4): Vec3 => [t[0][3], t[1][3], t[2][3]]

function Frame({
  t,
  length,
  P,
  label,
  font,
  arrows,
  labelDistance = 1.2,
  className,
}: {
  t: Mat4
  length: number
  P: (p: Vec3) => P2
  label: string
  font: number
  arrows: boolean
  /** Label distance from the origin in font sizes, on the side away from the axes. */
  labelDistance?: number
  className?: string
}) {
  const o = originOf(t)
  const po = P(o)
  const tips = AXES.map(({ j }) =>
    P([
      o[0] + length * t[0][j],
      o[1] + length * t[1][j],
      o[2] + length * t[2][j],
    ])
  )
  // Put the label opposite the sum of the projected axis directions.
  let dx = 0
  let dy = 0
  for (const tip of tips) {
    const len = Math.hypot(tip[0] - po[0], tip[1] - po[1])
    if (len > 1e-9) {
      dx += (tip[0] - po[0]) / len
      dy += (tip[1] - po[1]) / len
    }
  }
  const dlen = Math.hypot(dx, dy)
  const ux = dlen > 1e-6 ? -dx / dlen : -Math.SQRT1_2
  const uy = dlen > 1e-6 ? -dy / dlen : Math.SQRT1_2
  return (
    <g className={className}>
      {AXES.map(({ j, line, fill }, i) => {
        const tip = tips[i]!
        return (
          <g key={j}>
            <line
              className={line}
              x1={po[0]}
              y1={po[1]}
              x2={tip[0]}
              y2={tip[1]}
            />
            {arrows && (
              <polygon
                className={fill}
                points={arrowHead(po, tip, font * 0.8)}
              />
            )}
          </g>
        )
      })}
      <text
        x={po[0] + ux * font * labelDistance}
        y={po[1] + uy * font * labelDistance}
        fontSize={font}
        textAnchor="middle"
        dominantBaseline="middle"
        className={styles.label}
      >
        {label}
      </text>
    </g>
  )
}

export function ScrewMotion() {
  const id = useId()
  const [presetIndex, setPresetIndex] = useState(0)
  const preset = PRESETS[presetIndex]!
  const orbit = useOrbit(preset.view)
  const [value, setValue] = useState(preset.initial)
  const [pitch, setPitch] = useState(preset.h)
  const [showTrail, setShowTrail] = useState(true)

  const isRotation = preset.kind === "rotation"
  const h = isRotation ? pitch : Number.POSITIVE_INFINITY
  const theta = isRotation ? value * DEG : value
  const screw: Vec6 = isRotation
    ? screwToAxis(preset.q, preset.s, pitch)
    : [0, 0, 0, preset.s[0], preset.s[1], preset.s[2]]
  const expAt = (t: number) =>
    matrixExp6(vecToSe3(screw.map((x) => x * t) as Vec6))
  const e = expAt(theta)
  const t = mul4(e, preset.start)
  const geometric = isRotation
    ? screwMotionGeometric(preset.q, preset.s, pitch, theta)
    : translationAlong(preset.s, theta)
  const diffGeometric = maxAbsDiff(e, geometric)

  function choose(index: number) {
    const next = PRESETS[index]!
    setPresetIndex(index)
    setValue(next.initial)
    setPitch(next.h)
    orbit.set(next.view)
  }

  const { center, radius } = preset
  const P = (p: Vec3) => project(p, orbit.view, center)
  const font = radius * 0.065

  // Path of the moving frame's origin while theta grows from 0.
  const steps = isRotation ? Math.max(2, Math.ceil(Math.abs(value) / 2)) : 1
  const trail = Array.from({ length: steps + 1 }, (_, k) =>
    P(originOf(mul4(expAt((theta * k) / steps), preset.start)))
  )

  // Floor grid on z = 0 around the scene center.
  const gridStep = radius > 2 ? 1 : 0.5
  const gridLines: [Vec3, Vec3][] = []
  const g0 = Math.ceil((-radius * 0.9) / gridStep) * gridStep
  for (let g = g0; g <= radius * 0.9 + 1e-9; g += gridStep) {
    gridLines.push([
      [center[0] + g, center[1] - radius * 0.9, 0],
      [center[0] + g, center[1] + radius * 0.9, 0],
    ])
    gridLines.push([
      [center[0] - radius * 0.9, center[1] + g, 0],
      [center[0] + radius * 0.9, center[1] + g, 0],
    ])
  }

  const ext = radius * 1.1
  const axisA = P([
    preset.q[0] - ext * preset.s[0],
    preset.q[1] - ext * preset.s[1],
    preset.q[2] - ext * preset.s[2],
  ])
  const axisB = P([
    preset.q[0] + ext * preset.s[0],
    preset.q[1] + ext * preset.s[1],
    preset.q[2] + ext * preset.s[2],
  ])
  const pq = P(preset.q)

  // Lesson 1: with theta1 = theta3 = 0 the arm is exp([S2] theta2) M.
  const armVisible = preset.arm === true && pitch === 0
  const armPoints: Vec3[] = [
    [0, 0, 0],
    [1, 0, 0],
    [1 + 0.8 * Math.cos(theta), 0.8 * Math.sin(theta), 0],
    originOf(t),
  ]

  const checks: { key: string; label: ReactNode; diff: number }[] = [
    {
      key: "geometry",
      label: (
        <>
          기하학으로 만든 운동과 e<sup>[S]θ</sup>의 최대 차이
        </>
      ),
      diff: diffGeometric,
    },
  ]
  if (preset.target) {
    checks.push({
      key: "target",
      label: `${preset.targetLabel}와 T의 최대 차이`,
      diff: maxAbsDiff(t, preset.target),
    })
  }
  if (armVisible) {
    checks.push({
      key: "lesson1",
      label: (
        <>
          수업 1의 지수 곱 공식(θ<sub>2</sub>만 움직임)과 T의 최대 차이
        </>
      ),
      diff: maxAbsDiff(t, planar3rPoE(LENGTHS, [0, theta, 0])),
    })
  }

  const unit = isRotation ? "도" : "m"
  const origin = originOf(t)

  return (
    <figure className={styles.root} aria-label="강체 운동의 행렬 지수 실습">
      <div className={styles.layout}>
        <div className={styles.stage}>
          <svg
            className={styles.canvas}
            viewBox={`${-radius} ${-radius} ${2 * radius} ${2 * radius}`}
            role="img"
            tabIndex={0}
            aria-label={`움직이는 좌표계의 원점 ${fmtVec(origin)}. 화살표 키로 시점을 돌릴 수 있습니다.`}
            {...orbit.handlers}
          >
            {gridLines.map(([a, b], i) => {
              const pa = P(a)
              const pb = P(b)
              return (
                <line
                  key={i}
                  className={styles.grid}
                  x1={pa[0]}
                  y1={pa[1]}
                  x2={pb[0]}
                  y2={pb[1]}
                />
              )
            })}

            {/* Fixed frame {s} at the origin. */}
            {preset.startLabel !== "{s}" && (
              <Frame
                t={IDENTITY}
                length={preset.axisLength}
                P={P}
                label="{s}"
                font={font}
                arrows={false}
                className={styles.ghost}
              />
            )}

            {/* Screw axis: the line through q along s (translation: its direction). */}
            <line
              className={styles.screwAxis}
              x1={axisA[0]}
              y1={axisA[1]}
              x2={axisB[0]}
              y2={axisB[1]}
            />
            <polygon
              className={styles.arrowDark}
              points={arrowHead(axisA, axisB, font * 0.8)}
            />
            {isRotation && (
              <>
                <circle
                  className={styles.point}
                  cx={pq[0]}
                  cy={pq[1]}
                  r={font * 0.25}
                />
                <text
                  x={pq[0] + font * 0.5}
                  y={pq[1] - font * 0.5}
                  fontSize={font}
                  className={styles.label}
                >
                  q
                </text>
              </>
            )}

            {armVisible && (
              <>
                <polyline
                  className={styles.arm}
                  points={pointsAttr(armPoints.map(P))}
                />
                {armPoints.slice(0, 3).map((p, i) => {
                  const pp = P(p)
                  return (
                    <circle
                      key={i}
                      className={styles.joint}
                      cx={pp[0]}
                      cy={pp[1]}
                      r={font * 0.3}
                    />
                  )
                })}
              </>
            )}

            {preset.target && (
              <Frame
                t={preset.target}
                length={preset.axisLength}
                P={P}
                label={preset.targetLabel ?? ""}
                font={font}
                arrows={false}
                className={styles.target}
              />
            )}
            <Frame
              t={preset.start}
              length={preset.axisLength}
              P={P}
              label={preset.startLabel}
              font={font}
              arrows={false}
              className={styles.ghost}
            />

            {showTrail && (
              <polyline className={styles.trail} points={pointsAttr(trail)} />
            )}

            <Frame
              t={t}
              length={preset.axisLength}
              P={P}
              label="T"
              font={font}
              arrows
              labelDistance={2.6}
            />
          </svg>
          <p className={styles.hint}>
            그림을 드래그하면 보는 방향이 바뀝니다.{" "}
            <button
              type="button"
              className={styles.smallButton}
              onClick={() => orbit.set(preset.view)}
            >
              시점 초기화
            </button>
          </p>
        </div>

        <div className={styles.panel}>
          <fieldset className={styles.controls}>
            <legend>스크류 축과 이동량</legend>
            <div className={styles.buttons}>
              {PRESETS.map((p, i) => (
                <button
                  key={p.key}
                  type="button"
                  aria-pressed={i === presetIndex}
                  onClick={() => choose(i)}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <SliderRow
              id={`${id}-value`}
              label={`θ (${unit})`}
              value={value}
              min={isRotation ? -360 : -1.5}
              max={isRotation ? 360 : 1.5}
              step={isRotation ? 1 : 0.01}
              onChange={setValue}
            />
            <SliderRow
              id={`${id}-pitch`}
              label="피치 h (m/rad)"
              value={isRotation ? pitch : 0}
              min={-0.3}
              max={0.3}
              step={0.01}
              disabled={!isRotation}
              onChange={setPitch}
            />
            <div className={styles.buttons}>
              <button
                type="button"
                aria-pressed={showTrail}
                onClick={() => setShowTrail((v) => !v)}
              >
                {showTrail ? "궤적 끄기" : "궤적 표시"}
              </button>
            </div>
          </fieldset>

          <table className={styles.readout}>
            <tbody>
              <tr>
                <th scope="row">축 위의 점 q</th>
                <td>{isRotation ? fmtVec(preset.q) : "없음"}</td>
              </tr>
              <tr>
                <th scope="row">축 방향 ŝ</th>
                <td>{fmtVec(preset.s)}</td>
              </tr>
              <tr>
                <th scope="row">피치 h</th>
                <td>
                  {Number.isFinite(h)
                    ? `${fmt(h, 2)} m/rad`
                    : "∞ (순수한 평행이동)"}
                </td>
              </tr>
              <tr>
                <th scope="row">ω</th>
                <td>{fmtVec(screw.slice(0, 3))}</td>
              </tr>
              <tr>
                <th scope="row">v</th>
                <td>{fmtVec(screw.slice(3))}</td>
              </tr>
              <tr>
                <th scope="row">θ</th>
                <td>
                  {isRotation
                    ? `${value}° = ${fmt(theta, 4)} rad`
                    : `${fmt(value, 2)} m`}
                </td>
              </tr>
            </tbody>
          </table>
          <p className={styles.formula}>
            {isRotation
              ? "ω = ŝ, v = −ω × q + hω (정의 3.24)"
              : "ω = 0, v = ŝ, θ는 이동 거리입니다 (정의 3.24)"}
          </p>

          <MatrixView
            name={
              <>
                e<sup>[S]θ</sup> (식 {isRotation ? "3.88" : "3.89"}) =
              </>
            }
            m={e}
            digits={4}
            label="스크류 운동의 행렬 지수"
          />

          {checks.map((c) => (
            <p key={c.key} className={styles.check}>
              {c.label}: {fmtSmall(c.diff)}{" "}
              {c.diff < 1e-12 ? (
                <span className={styles.ok}>(일치합니다)</span>
              ) : null}
            </p>
          ))}
        </div>
      </div>
      <figcaption className={styles.caption}>
        움직이는 좌표계는 T = e<sup>[S]θ</sup>T<sub>0</sub>입니다. T<sub>0</sub>
        은 흐리게 그린 시작 자세 {preset.startLabel}입니다. 보라색 선은 움직이는
        좌표계의 원점이 지나간 길이고, 점선은 스크류 축입니다.
      </figcaption>
    </figure>
  )
}

export default ScrewMotion
