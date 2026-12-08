"use client"

import { useId, useState } from "react"

import {
  degToRad,
  planar3rJointPoints,
  planar3rPoE,
  planar3rTrig,
  radToDeg,
  wrapToPi,
  type JointAngles,
  type LinkLengths,
} from "@workspace/kinematics"

import styles from "./planar-3r-arm.module.css"
import { svgCircle, svgLine, svgNum, svgPoints, svgViewBox } from "./svg-number"

export interface Planar3RArmProps {
  /** Link lengths L1, L2, L3 in meters. */
  lengths?: LinkLengths
  /** Initial joint angles in degrees. */
  initialDeg?: [number, number, number]
}

type Point = [number, number]

const JOINT_LABELS = ["1", "2", "3"] as const
const DEFAULT_LENGTHS: LinkLengths = [1, 0.8, 0.4]
const EXAMPLE_DEG: [number, number, number] = [30, 45, -60]

function fmt(value: number, digits = 4): string {
  const v = Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value
  return v.toFixed(digits)
}

/**
 * Angle in degrees on (-180, 180] for display. Rounding can turn 180 into -180
 * (for example atan2 of a tiny negative sine), so both print as 180.
 */
function fmtDeg(rad: number, digits = 2): string {
  let d = radToDeg(wrapToPi(rad))
  if (d <= -180 + 0.5 * 10 ** -digits) d = 180
  return fmt(d, digits)
}

/** SVG arc from angle a0 to a1 (radians) around a center, in world coordinates. */
function arcPath(c: Point, r: number, a0: number, a1: number): string {
  const sweep = a1 - a0
  if (Math.abs(sweep) < 1e-9) return ""
  const p0: Point = [c[0] + r * Math.cos(a0), c[1] + r * Math.sin(a0)]
  const p1: Point = [c[0] + r * Math.cos(a1), c[1] + r * Math.sin(a1)]
  const large = Math.abs(sweep) > Math.PI ? 1 : 0
  const dir = sweep > 0 ? 1 : 0
  const from = `${svgNum(p0[0])} ${svgNum(p0[1])}`
  const to = `${svgNum(p1[0])} ${svgNum(p1[1])}`
  const radius = svgNum(r)
  return `M ${from} A ${radius} ${radius} 0 ${large} ${dir} ${to}`
}

export function Planar3RArm({
  lengths = DEFAULT_LENGTHS,
  initialDeg = EXAMPLE_DEG,
}: Planar3RArmProps) {
  const id = useId()
  const [deg, setDeg] = useState<[number, number, number]>(initialDeg)
  const [showTrail, setShowTrail] = useState(false)
  const [trail, setTrail] = useState<Point[]>([])

  const theta = deg.map(degToRad) as JointAngles
  const pose = planar3rTrig(lengths, theta)
  const t = planar3rPoE(lengths, theta)
  const points = planar3rJointPoints(lengths, theta) as Point[]
  const tip = points[3]!
  const maxDiff = Math.max(
    Math.abs(pose.x - t[0][3]),
    Math.abs(pose.y - t[1][3]),
    Math.abs(Math.cos(pose.phi) - t[0][0]),
    Math.abs(Math.sin(pose.phi) - t[1][0])
  )

  const reach = lengths[0] + lengths[1] + lengths[2]
  const half = reach + 0.35
  const unit = half / 10
  const gridStep = 0.5
  const gridLines: number[] = []
  for (
    let g = -Math.floor(half / gridStep) * gridStep;
    g <= half;
    g += gridStep
  ) {
    gridLines.push(Number(g.toFixed(6)))
  }

  function update(index: number, value: number) {
    const clamped = Math.max(
      -180,
      Math.min(180, Number.isFinite(value) ? value : 0)
    )
    const next = [...deg] as [number, number, number]
    next[index] = clamped
    setDeg(next)
    if (showTrail) {
      const nextTip = planar3rJointPoints(
        lengths,
        next.map(degToRad) as JointAngles
      )[3]!
      setTrail((old) => [...old.slice(-400), nextTip])
    }
  }

  // A preset jumps to a new pose, so the old trail would draw a false straight segment.
  function jumpTo(next: [number, number, number]) {
    setDeg(next)
    setTrail([])
  }

  // Angle arcs: theta1 from the x0 axis, theta2 and theta3 from the previous link's extension.
  const a1 = theta[0]
  const a12 = theta[0] + theta[1]
  const a123 = a12 + theta[2]
  const arcR = unit * 1.6
  const ext = unit * 2.6
  const p1 = points[1]!
  const p2 = points[2]!

  // Labels are drawn outside the y-flipped group, so negate y there.
  const label = (p: Point, dx = 0, dy = 0): { x: number; y: number } => ({
    x: svgNum(p[0] + dx),
    y: svgNum(-p[1] + dy),
  })

  return (
    <figure className={styles.root} aria-label="평면 3R 로봇 팔 정기구학 실습">
      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={svgViewBox(-half, -half, 2 * half, 2 * half)}
          role="img"
          aria-label={`End-effector 위치 x ${fmt(pose.x, 3)}, y ${fmt(pose.y, 3)}, 방향 ${fmtDeg(pose.phi, 1)}도`}
        >
          <g transform="scale(1,-1)">
            {gridLines.map((g) => (
              <g key={g} className={styles.grid}>
                <line {...svgLine([g, -half], [g, half])} />
                <line {...svgLine([-half, g], [half, g])} />
              </g>
            ))}
            <circle className={styles.reach} {...svgCircle([0, 0], reach)} />
            {/* Frame {0}: x axis red, y axis green. */}
            <line
              className={styles.axisX}
              {...svgLine([0, 0], [unit * 3, 0])}
            />
            <line
              className={styles.axisY}
              {...svgLine([0, 0], [0, unit * 3])}
            />
            {showTrail && trail.length > 1 && (
              <polyline className={styles.trail} points={svgPoints(trail)} />
            )}
            {/* Extension lines that the joint angles are measured from (as in Figure 4.1). */}
            <line className={styles.extension} {...svgLine([0, 0], [ext, 0])} />
            <line
              className={styles.extension}
              {...svgLine(p1, [
                p1[0] + ext * Math.cos(a1),
                p1[1] + ext * Math.sin(a1),
              ])}
            />
            <line
              className={styles.extension}
              {...svgLine(p2, [
                p2[0] + ext * Math.cos(a12),
                p2[1] + ext * Math.sin(a12),
              ])}
            />
            <path className={styles.arc} d={arcPath([0, 0], arcR, 0, a1)} />
            <path className={styles.arc} d={arcPath(p1, arcR, a1, a12)} />
            <path className={styles.arc} d={arcPath(p2, arcR, a12, a123)} />
            <polyline className={styles.links} points={svgPoints(points)} />
            {points.slice(0, 3).map((p, i) => (
              <circle
                key={i}
                className={styles.joint}
                {...svgCircle(p, unit * 0.45)}
              />
            ))}
            {/* End-effector frame {4}, rotated by phi. */}
            <line
              className={styles.axisX}
              {...svgLine(tip, [
                tip[0] + unit * 2.2 * Math.cos(pose.phi),
                tip[1] + unit * 2.2 * Math.sin(pose.phi),
              ])}
            />
            <line
              className={styles.axisY}
              {...svgLine(tip, [
                tip[0] - unit * 2.2 * Math.sin(pose.phi),
                tip[1] + unit * 2.2 * Math.cos(pose.phi),
              ])}
            />
            <circle className={styles.tip} {...svgCircle(tip, unit * 0.3)} />
          </g>
          <text
            className={styles.label}
            {...label([0, 0], -unit * 1.2, unit * 1.6)}
            fontSize={svgNum(unit * 0.9)}
          >
            {"{0}"}
          </text>
          <text
            className={styles.label}
            {...label(tip, unit * 0.6, -unit * 0.8)}
            fontSize={svgNum(unit * 0.9)}
          >
            {"{4}"}
          </text>
          <text
            className={styles.label}
            x={0}
            y={svgNum(reach + unit * 1.2)}
            textAnchor="middle"
            fontSize={svgNum(unit * 0.7)}
          >
            최대 도달거리 L₁ + L₂ + L₃
          </text>
        </svg>

        <div className={styles.panel}>
          <fieldset className={styles.controls}>
            <legend>joint 각도 (도)</legend>
            {JOINT_LABELS.map((n, i) => (
              <div key={n} className={styles.control}>
                <label htmlFor={`${id}-range-${n}`}>
                  θ<sub>{n}</sub>
                </label>
                <input
                  id={`${id}-range-${n}`}
                  type="range"
                  min={-180}
                  max={180}
                  step={1}
                  value={deg[i]}
                  onChange={(e) => update(i, Number(e.target.value))}
                />
                <input
                  aria-label={`θ${n} 값 입력`}
                  className={styles.number}
                  type="number"
                  min={-180}
                  max={180}
                  step={1}
                  value={deg[i]}
                  onChange={(e) => update(i, Number(e.target.value))}
                />
              </div>
            ))}
            <div className={styles.buttons}>
              <button type="button" onClick={() => jumpTo([0, 0, 0])}>
                홈 자세
              </button>
              <button type="button" onClick={() => jumpTo(EXAMPLE_DEG)}>
                예제 자세
              </button>
              <button
                type="button"
                aria-pressed={showTrail}
                onClick={() => {
                  setShowTrail((v) => !v)
                  setTrail([])
                }}
              >
                {showTrail ? "궤적 끄기" : "궤적 표시"}
              </button>
            </div>
          </fieldset>

          <table className={styles.readout}>
            <caption>
              링크 길이 L<sub>1</sub> = {lengths[0]}, L<sub>2</sub> ={" "}
              {lengths[1]}, L<sub>3</sub> = {lengths[2]} (m)
            </caption>
            <thead>
              <tr>
                <th scope="col">값</th>
                <th scope="col">삼각함수 식 (4.1)~(4.3)</th>
                <th scope="col">지수 곱 공식 (4.10)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">x (m)</th>
                <td>{fmt(pose.x)}</td>
                <td>{fmt(t[0][3])}</td>
              </tr>
              <tr>
                <th scope="row">y (m)</th>
                <td>{fmt(pose.y)}</td>
                <td>{fmt(t[1][3])}</td>
              </tr>
              <tr>
                <th scope="row">φ (도)</th>
                <td>{fmtDeg(pose.phi)}</td>
                <td>{fmtDeg(Math.atan2(t[1][0], t[0][0]))}</td>
              </tr>
            </tbody>
          </table>
          <p className={styles.check}>
            두 방법의 최대 차이: {maxDiff.toExponential(1)}{" "}
            {maxDiff < 1e-12 ? "(일치합니다)" : "(확인이 필요합니다)"}
          </p>

          <div className={styles.matrix} aria-label="T04 행렬">
            <span className={styles.matrixName}>
              T<sub>04</sub> =
            </span>
            <table>
              <tbody>
                {t.map((row, i) => (
                  <tr key={i}>
                    {row.map((v, j) => (
                      <td key={j}>{fmt(v, 3)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <figcaption className={styles.caption}>
        φ는 End-effector 좌표계 {"{4}"}의 방향입니다. 화면의 φ는 −180도에서
        180도 사이로 줄여서 보여 줍니다.
      </figcaption>
    </figure>
  )
}

export default Planar3RArm
