"use client"

import { useId, useState } from "react"

import {
  degToRad,
  det3,
  expSeries3,
  identity3,
  maxAbsDiff,
  mul3,
  rotAxisAngle,
  transpose3,
  vecToSo3,
  type Mat3,
  type Vec3,
} from "@workspace/kinematics"

import {
  arrowHead,
  fmt,
  fmtSmall,
  fmtVec,
  labelAt,
  MatrixView,
  OmegaHat,
  pointsAttr,
  project,
  SliderRow,
  useOrbit,
  type P2,
} from "./exp-shared"
import styles from "./exp-widgets.module.css"

/** Axis direction from an azimuth about z and an elevation above the x-y plane (degrees). */
function axisFromAngles(azDeg: number, elDeg: number): Vec3 {
  const a = degToRad(azDeg)
  const e = degToRad(elDeg)
  return [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]
}

const column = (m: Mat3, j: 0 | 1 | 2): Vec3 => [m[0][j], m[1][j], m[2][j]]

const AXES = [
  { j: 0, name: "x", line: styles.axisX, fill: styles.fillX },
  { j: 1, name: "y", line: styles.axisY, fill: styles.fillY },
  { j: 2, name: "z", line: styles.axisZ, fill: styles.fillZ },
] as const

const PRESETS = [
  { key: "x", label: "x̂ 축", azDeg: 0, elDeg: 0 },
  { key: "y", label: "ŷ 축", azDeg: 90, elDeg: 0 },
  { key: "z", label: "ẑ 축", azDeg: 0, elDeg: 90 },
] as const

/** Example 3.12: axis (0, 0.866, 0.5) is azimuth 90 and elevation 30; angle 30 degrees. */
const EXAMPLE = { azDeg: 90, elDeg: 30, thetaDeg: 30 }

const H = 1.6
const FONT = 0.1
const ARROW = 0.085

function Label({
  at,
  base,
  sub,
  hat = false,
  muted = false,
}: {
  at: P2
  base: string
  sub?: string
  /** Draw the hat as its own glyph (the combining mark sits badly on omega). */
  hat?: boolean
  muted?: boolean
}) {
  const className = muted ? styles.labelMuted : styles.label
  return (
    <>
      <text
        x={at[0]}
        y={at[1]}
        fontSize={FONT}
        textAnchor="middle"
        dominantBaseline="middle"
        className={className}
      >
        {base}
        {sub && (
          <tspan fontSize={FONT * 0.7} dy={FONT * 0.3}>
            {sub}
          </tspan>
        )}
      </text>
      {hat && (
        <text
          x={at[0]}
          y={at[1] - FONT * 0.28}
          fontSize={FONT}
          textAnchor="middle"
          dominantBaseline="middle"
          className={className}
        >
          ˆ
        </text>
      )}
    </>
  )
}

export function RotationExp() {
  const id = useId()
  const orbit = useOrbit()
  const [azDeg, setAzDeg] = useState(EXAMPLE.azDeg)
  const [elDeg, setElDeg] = useState(EXAMPLE.elDeg)
  const [thetaDeg, setThetaDeg] = useState(EXAMPLE.thetaDeg)
  const [order, setOrder] = useState(1)

  const w = axisFromAngles(azDeg, elDeg)
  const theta = degToRad(thetaDeg)
  const so3 = vecToSo3([w[0] * theta, w[1] * theta, w[2] * theta])
  const r = rotAxisAngle(w, theta)
  const rn = expSeries3(so3, order)
  const diff = maxAbsDiff(rn, r)
  const orthoR = maxAbsDiff(mul3(transpose3(r), r), identity3())
  const orthoRn = maxAbsDiff(mul3(transpose3(rn), rn), identity3())

  const P = (p: Vec3) => project(p, orbit.view)
  const origin = P([0, 0, 0])

  // Path of each axis tip while the angle grows from 0 to theta.
  const steps = Math.max(2, Math.ceil(Math.abs(thetaDeg) / 2))
  const arcs = AXES.map(({ j }) =>
    Array.from({ length: steps + 1 }, (_, k) =>
      P(column(rotAxisAngle(w, (theta * k) / steps), j))
    )
  )

  const gridLines: [Vec3, Vec3][] = []
  for (const g of [-1, -0.5, 0, 0.5, 1]) {
    gridLines.push([
      [g, -1, 0],
      [g, 1, 0],
    ])
    gridLines.push([
      [-1, g, 0],
      [1, g, 0],
    ])
  }

  const axisNeg = P([-1.45 * w[0], -1.45 * w[1], -1.45 * w[2]])
  const axisPos = P([1.45 * w[0], 1.45 * w[1], 1.45 * w[2]])

  return (
    <figure className={styles.root} aria-label="회전의 행렬 지수 실습">
      <div className={styles.layout}>
        <div className={styles.stage}>
          <svg
            className={styles.canvas}
            viewBox={`${-H} ${-H} ${2 * H} ${2 * H}`}
            role="img"
            tabIndex={0}
            aria-label={`회전축 ${fmtVec(w)} 둘레로 ${thetaDeg}도 회전한 좌표계. 화살표 키로 시점을 돌릴 수 있습니다.`}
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

            {/* Fixed frame {s}. */}
            {AXES.map(({ j, name }) => {
              const e: Vec3 = [0, 0, 0]
              e[j] = 1
              const tip = P(e)
              return (
                <g key={name}>
                  <line
                    className={styles.fixedAxis}
                    x1={origin[0]}
                    y1={origin[1]}
                    x2={tip[0]}
                    y2={tip[1]}
                  />
                  <Label
                    at={labelAt(origin, tip, 0.1)}
                    base={`${name}̂`}
                    sub="s"
                    muted
                  />
                </g>
              )
            })}

            {/* Paths traced by the axis tips: circles about the rotation axis. */}
            {AXES.map(({ j, line }) => (
              <polyline
                key={j}
                className={`${styles.arc} ${line}`}
                points={pointsAttr(arcs[j]!)}
              />
            ))}

            {/* Rotation axis omega-hat. */}
            <line
              className={styles.screwAxis}
              x1={axisNeg[0]}
              y1={axisNeg[1]}
              x2={axisPos[0]}
              y2={axisPos[1]}
            />
            <polygon
              className={styles.arrowDark}
              points={arrowHead(origin, axisPos, ARROW)}
            />
            <Label at={labelAt(origin, axisPos, 0.11)} base="ω" hat />

            {/* Rotated frame {b}: the columns of R. */}
            {AXES.map(({ j, name, line, fill }) => {
              const tip = P(column(r, j))
              return (
                <g key={name}>
                  <line
                    className={line}
                    x1={origin[0]}
                    y1={origin[1]}
                    x2={tip[0]}
                    y2={tip[1]}
                  />
                  <polygon
                    className={fill}
                    points={arrowHead(origin, tip, ARROW)}
                  />
                  <Label
                    at={labelAt(origin, tip, 0.17)}
                    base={`${name}̂`}
                    sub="b"
                  />
                </g>
              )
            })}

            {/* Partial sum R_N: dashed columns with a ring at each tip. */}
            {AXES.map(({ j, line }) => {
              const tip = P(column(rn, j))
              return (
                <g key={j}>
                  <line
                    className={`${styles.approx} ${line}`}
                    x1={origin[0]}
                    y1={origin[1]}
                    x2={tip[0]}
                    y2={tip[1]}
                  />
                  <circle
                    className={`${styles.approxTip} ${line}`}
                    cx={tip[0]}
                    cy={tip[1]}
                    r={0.035}
                  />
                </g>
              )
            })}
          </svg>
          <p className={styles.hint}>
            그림을 드래그하면 보는 방향이 바뀝니다.{" "}
            <button
              type="button"
              className={styles.smallButton}
              onClick={orbit.reset}
            >
              시점 초기화
            </button>
          </p>
        </div>

        <div className={styles.panel}>
          <fieldset className={styles.controls}>
            <legend>회전축과 회전각</legend>
            <div className={styles.buttons}>
              <button
                type="button"
                onClick={() => {
                  setAzDeg(EXAMPLE.azDeg)
                  setElDeg(EXAMPLE.elDeg)
                  setThetaDeg(EXAMPLE.thetaDeg)
                }}
              >
                예제 3.12
              </button>
              {PRESETS.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => {
                    setAzDeg(p.azDeg)
                    setElDeg(p.elDeg)
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <SliderRow
              id={`${id}-az`}
              label="축의 방위각 (도)"
              value={azDeg}
              min={-180}
              max={180}
              step={1}
              onChange={setAzDeg}
            />
            <SliderRow
              id={`${id}-el`}
              label="축의 고도각 (도)"
              value={elDeg}
              min={-90}
              max={90}
              step={1}
              onChange={setElDeg}
            />
            <SliderRow
              id={`${id}-theta`}
              label="θ (도)"
              value={thetaDeg}
              min={-360}
              max={360}
              step={1}
              onChange={setThetaDeg}
            />
          </fieldset>

          <fieldset className={styles.controls}>
            <legend>급수에서 더할 항</legend>
            <SliderRow
              id={`${id}-order`}
              label="N (마지막 차수)"
              value={order}
              min={0}
              max={30}
              step={1}
              onChange={setOrder}
            />
            <p className={styles.formula}>
              R<sub>N</sub> = I + [<OmegaHat />
              ]θ + ([
              <OmegaHat />
              ]θ)²/2! + ⋯ + ([
              <OmegaHat />
              ]θ)<sup>N</sup>/N!
            </p>
          </fieldset>

          <table className={styles.readout}>
            <tbody>
              <tr>
                <th scope="row">
                  회전축 <OmegaHat />
                </th>
                <td>{fmtVec(w)}</td>
              </tr>
              <tr>
                <th scope="row">회전각 θ</th>
                <td>
                  {fmt(theta, 4)} rad ({thetaDeg}°)
                </td>
              </tr>
              <tr>
                <th scope="row">
                  지수 좌표 <OmegaHat />θ
                </th>
                <td>{fmtVec([w[0] * theta, w[1] * theta, w[2] * theta])}</td>
              </tr>
            </tbody>
          </table>

          <div className={styles.matrices}>
            <MatrixView
              name={<>R (식 3.51) =</>}
              m={r}
              digits={4}
              label="로드리게스 공식으로 계산한 R"
            />
            <MatrixView
              name={
                <>
                  R<sub>{order}</sub> =
                </>
              }
              m={rn}
              digits={4}
              label={`급수를 ${order}차까지 더한 부분합`}
            />
          </div>

          <p className={styles.check}>
            R과 R<sub>{order}</sub>의 최대 차이: {fmtSmall(diff)}{" "}
            {diff < 1e-12 ? (
              <span className={styles.ok}>(반올림 오차 수준입니다)</span>
            ) : null}
          </p>

          <table className={styles.readout}>
            <caption>
              회전행렬이면 첫 줄은 0에 가깝고 둘째 줄은 1입니다. 각 열의 행렬을
              X에 넣은 값입니다.
            </caption>
            <thead>
              <tr>
                <th scope="col">조건</th>
                <th scope="col">X = R (식 3.51)</th>
                <th scope="col">
                  X = R<sub>{order}</sub>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">
                  X<sup>T</sup>X와 I의 최대 차이
                </th>
                <td>{fmtSmall(orthoR)}</td>
                <td>{fmtSmall(orthoRn)}</td>
              </tr>
              <tr>
                <th scope="row">det X</th>
                <td>{fmt(det3(r), 4)}</td>
                <td>{fmt(det3(rn), 4)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <figcaption className={styles.caption}>
        실선은 회전한 좌표계 {"{b}"}의 축(R의 열)이고, 점선은 부분합 R
        <sub>N</sub>의 열입니다. 흐린 축은 움직이지 않는 좌표계 {"{s}"}입니다.
        작은 점선 원호는 각 축의 끝이 지나간 길입니다.
      </figcaption>
    </figure>
  )
}

export default RotationExp
