"use client"

import { lazy, useState } from "react"
import {
  cartesianToCylindrical,
  cylindricalToCartesian,
} from "@workspace/kinematics/cylindrical"
import { degToRad, radToDeg } from "@workspace/kinematics/planar3r"
import { ModelToggle } from "./model-toggle"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgPoints } from "./svg-number"
import styles from "./cylindrical.module.css"

const Scene = lazy(() => import("./cylindrical-scene"))
const teal = "var(--radius-text)",
  violet = "var(--theta-text)",
  blue = "var(--height-text)",
  orange = "var(--point-text)"
const fixed = (n: number) => formatValue(n, 4)
const surfaces = { none: "자유", r: "r 고정", theta: "θ 고정", z: "z 고정" }
type Surface = keyof typeof surfaces
type Point = readonly [number, number]
type Position = {
  x: number
  y: number
  z: number
  r: number
  theta: number | null
}
type Inputs = [number, number, number]

function Projections({
  x,
  y,
  z,
  r,
  theta,
  inverse,
  surface,
}: Position & { inverse: boolean; surface: Surface }) {
  // The left view projects onto xy. The right view cuts along the radial ray.
  const unit = inverse ? 16 : 20
  const top = (a: number, b: number): Point => [104 + a * unit, 104 - b * unit]
  const side = (a: number, b: number): Point => [30 + a * unit, 104 - b * unit]
  const o = top(0, 0),
    q = top(x, y),
    start = side(0, 0),
    foot = side(r, 0),
    p = side(r, z)
  const angle = theta ?? 0
  const arc = Array.from({ length: 73 }, (_, i) =>
    top(1.24 * Math.cos((angle * i) / 72), 1.24 * Math.sin((angle * i) / 72))
  )
  const direction = top(4 * Math.cos(angle), 4 * Math.sin(angle))
  const n = inverse ? 5 : 4
  const ticks = Array.from({ length: 2 * n + 1 }, (_, i) => i - n)
  return (
    <div className={styles.diagrams}>
      <div>
        <strong>위에서 본 위치</strong>
        <svg
          role="img"
          aria-label={`수평면에서 x ${fixed(x)} m, y ${fixed(y)} m`}
          viewBox="0 0 208 208"
        >
          <g stroke="var(--grid-faint)">
            {ticks.map((i) => (
              <g key={i}>
                <line {...svgLine(top(i, -n), top(i, n))} />
                <line {...svgLine(top(-n, i), top(n, i))} />
              </g>
            ))}
          </g>
          <g stroke="var(--axis)" strokeWidth="1.5">
            <path
              d="M16 104H192m-5 -4 5 4-5 4M104 192V16m-4 5 4-5 4 5"
              fill="none"
            />
          </g>
          <text x="196" y="110">
            x
          </text>
          <text x="99" y="12">
            y
          </text>
          <circle
            {...svgCircle(o, unit * r)}
            stroke={teal}
            strokeDasharray={surface === "r" ? undefined : "4 4"}
            strokeWidth={surface === "r" ? 3 : 1.3}
            opacity={surface === "r" ? 1 : 0.55}
            fill="none"
          />
          {surface === "theta" && (
            <line
              {...svgLine(o, direction)}
              stroke={violet}
              strokeWidth={7}
              opacity={0.32}
            />
          )}
          {r > 0 && (
            <>
              <polyline
                points={svgPoints([top(x, 0), q, top(0, y)])}
                fill="none"
                stroke="var(--point-text)"
                strokeDasharray="4 3"
                strokeWidth="1.6"
              />
              <polyline
                points={svgPoints(arc)}
                fill="none"
                stroke={violet}
                strokeWidth={3}
              />
            </>
          )}
          <line {...svgLine(o, q)} stroke={teal} strokeWidth={3.8} />
          <circle {...svgCircle(o, 3.4)} fill="currentColor" />
          <circle
            {...svgCircle(q, 6.3)}
            stroke="var(--panel-bg)"
            strokeWidth="2"
            fill={orange}
          />
        </svg>
      </div>
      <div>
        <strong>세로 단면</strong>
        <svg
          role="img"
          aria-label={`반지름 ${fixed(r)} m, 높이 ${z} m, 원점에서 거리 ${fixed(Math.hypot(r, z))} m`}
          viewBox="0 0 144 208"
        >
          <g stroke="var(--grid-faint)">
            {ticks.map((i) => (
              <g key={i}>
                <line {...svgLine(side(0, i), side(n, i))} />
                {i > 0 && <line {...svgLine(side(i, -n), side(i, n))} />}
              </g>
            ))}
          </g>
          <path
            stroke="var(--axis)"
            strokeWidth={1.5}
            d="M30 104H126m-5 -4 5 4-5 4M30 192V16m-4 5 4-5 4 5"
            fill="none"
          />
          <text x="131" y="110">
            r
          </text>
          <text x="26" y="12">
            z
          </text>
          <text x="3" y="32">
            +{n}
          </text>
          <text x="3" y="190">
            −{n}
          </text>
          {surface === "r" && (
            <line
              {...svgLine(side(r, -3), side(r, 3))}
              stroke={teal}
              opacity={0.35}
              strokeWidth="7"
            />
          )}
          {surface === "z" && (
            <line
              {...svgLine(side(0, z), side(4, z))}
              stroke={blue}
              opacity={0.45}
              strokeWidth="7"
            />
          )}
          <polygon
            points={svgPoints([start, foot, p])}
            fill="var(--selected-bg)"
          />
          {r > 0 && z !== 0 && (
            <line
              {...svgLine(start, p)}
              stroke="currentColor"
              strokeWidth="2.5"
              strokeDasharray="5 4"
            />
          )}
          <line {...svgLine(start, foot)} stroke={teal} strokeWidth={3.8} />
          <line {...svgLine(foot, p)} stroke={blue} strokeWidth={3.8} />
          <circle {...svgCircle(start, 3.4)} fill="currentColor" />
          <circle
            {...svgCircle(p, 6.3)}
            stroke="var(--panel-bg)"
            strokeWidth="2"
            fill={orange}
          />
        </svg>
      </div>
    </div>
  )
}

const forward: Inputs = [2, 60, 1.5]
const reverse: Inputs = [-1, 1, -2]

export function CylindricalLab({ inverse = false }: { inverse?: boolean }) {
  const [values, setValues] = useState<Inputs>(inverse ? reverse : forward)
  const [surface, setSurface] = useState<Surface>("none")
  const [a, b, z] = values
  const { x, y } = inverse
    ? { x: a, y: b }
    : cylindricalToCartesian(a, degToRad(b), z)
  const { r, theta } = cartesianToCylindrical(x, y, z)
  const sweep = inverse ? theta : degToRad(b)
  const d = Math.hypot(r, z)
  const hints = {
    none: "좌표 하나를 고르면 그 값은 고정되고 나머지 두 값만 움직입니다.",
    r:
      a === 0
        ? "반지름이 0이면 점은 z축 위에서만 움직입니다."
        : "반지름이 일정합니다. 원기둥 옆면을 따라 움직여 보세요.",
    theta: "각도가 일정합니다. z축에서 한쪽으로만 뻗는 반평면입니다.",
    z: "높이가 일정합니다. 수평면에서 반지름과 각도를 바꿔 보세요.",
  }
  function preset(label: string, inputs: Inputs) {
    return (
      <button
        type="button"
        onClick={() => {
          setSurface("none")
          setValues(inputs)
        }}
      >
        {label}
      </button>
    )
  }
  function slider(
    index: 0 | 1 | 2,
    label: string,
    min: number,
    max: number,
    lock?: Exclude<Surface, "none">
  ) {
    const angle = lock === "theta"
    const unit = angle ? "°" : " m"
    const disabled = surface === lock
    const value = values[index]
    return (
      <label className={styles.slider}>
        <span>
          {label}
          {disabled && " (고정)"}
        </span>
        <b>
          {value}
          {unit}
        </b>
        <input
          type="range"
          min={min}
          max={max}
          step={angle ? 1 : 0.1}
          disabled={disabled}
          aria-label={label}
          aria-valuetext={value + unit}
          value={value}
          onChange={(event) => {
            const next: Inputs = [...values]
            next[index] = event.currentTarget.valueAsNumber
            setValues(next)
          }}
        />
      </label>
    )
  }
  return (
    <section
      className={`${styles.root} not-prose`}
      aria-label={inverse ? "원통좌표 역변환 실습" : "원통좌표와 좌표면 실습"}
    >
      <div className={styles.buttons}>
        {preset("기본값", inverse ? reverse : forward)}
        {inverse ? (
          <>
            {preset("뒤쪽 오른편", [-1, -1, 2])}
            {preset("예제 2.61", [1, -3, 5])}
          </>
        ) : (
          <>
            <button
              type="button"
              disabled={surface === "z"}
              onClick={() => setValues([a, b, -z])}
            >
              높이 반전
            </button>
            {preset("예제 2.60", [4, 120, -2])}
            {preset("세 좌표면", [2, -60, 1])}
          </>
        )}
        {preset("z축 위", [0, inverse ? 0 : 60, 1.5])}
      </div>
      <div className={styles.layout}>
        <div>
          <Projections
            x={x}
            y={y}
            z={z}
            r={r}
            theta={sweep}
            inverse={inverse}
            surface={surface}
          />
          <div className={styles.key}>
            <span style={{ color: teal }}>━ 반지름 r</span>
            <span style={{ color: violet }}>◜ 각도 θ</span>
            <span style={{ color: blue }}>┃ 높이 z</span>
            <span>한 칸 1 m</span>
          </div>
        </div>
        <div>
          {inverse
            ? slider(0, "좌표 x", -3, 3)
            : slider(0, "반지름 r", 0, 4, "r")}
          {inverse
            ? slider(1, "좌표 y", -3, 3)
            : slider(1, "각도 θ", -360, 360, "theta")}
          {inverse
            ? slider(2, "높이 z", -5, 5)
            : slider(2, "높이 z", -3, 3, "z")}
          <div className={styles.readout} aria-live="polite">
            {inverse ? (
              <strong>r = {fixed(r)} m</strong>
            ) : (
              <strong>
                x = {fixed(x)} m<br />y = {fixed(y)} m
              </strong>
            )}
            {inverse && theta !== null && (
              <div>
                θ = {fixed(radToDeg(theta))}°<br />
                {fixed(theta)} rad
              </div>
            )}
            {theta === null && <div>축 위에서는 방향을 정할 수 없습니다.</div>}
            <div>z = {z} m</div>
            <div>직선거리 d = {fixed(d)} m</div>
          </div>
        </div>
      </div>
      {!inverse && (
        <>
          <div className={styles.buttons} role="group" aria-label="고정할 좌표">
            {(Object.keys(surfaces) as Surface[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={key === surface}
                onClick={() => setSurface(key)}
              >
                {surfaces[key]}
              </button>
            ))}
          </div>
          <div className={styles.hint}>{hints[surface]}</div>
          <ModelToggle>
            <Scene r={a} theta={degToRad(b)} z={z} surface={surface} />
          </ModelToggle>
        </>
      )}
    </section>
  )
}
