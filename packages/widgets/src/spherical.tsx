"use client"

import { lazy, useState } from "react"
import {
  cartesianToSpherical,
  sphericalToCartesian,
} from "@workspace/kinematics/spherical"
import { degToRad, radToDeg } from "@workspace/kinematics/planar3r"
import { CoordinateSlider } from "./coordinate-slider"
import { ModelToggle } from "./model-toggle"
import { formatValue } from "./sample-data"
import { svgCircle, svgLine, svgPoints } from "./svg-number"
import styles from "./coordinate-lab.module.css"

const Scene = lazy(() => import("./spherical-scene"))
const distanceColor = "var(--radius-text)"
const azimuthColor = "var(--theta-text)"
const polarColor = "var(--height-text)"
const pointColor = "var(--point-text)"
const fixed = (n: number) => formatValue(n, 4)
type Inputs = [number, number, number]
type Surface = "none" | "rho" | "theta" | "phi"
type Point = readonly [number, number]
type Projection = {
  x: number
  y: number
  z: number
  azimuth: number | null
  polar: number | null
  inverse: boolean
  surface: Surface
}

function Projections({
  x,
  y,
  z,
  azimuth,
  polar,
  inverse,
  surface,
}: Projection) {
  const r = Math.hypot(x, y)
  const rho = Math.hypot(r, z)
  // Leave room for r = hypot(4,4) in the inverse view.
  const limit = inverse ? 6 : 5
  const unit = 80 / limit
  const ticks = Array.from({ length: limit * 2 + 1 }, (_, i) => i - limit)
  const top = (a: number, b: number): Point => [104 + unit * a, 104 - unit * b]
  const side = (a: number, b: number): Point => [30 + unit * a, 104 - unit * b]
  const start = top(0, 0),
    end = top(x, y),
    origin = side(0, 0),
    tip = side(r, z)
  const around = (t: number, span: number) =>
    top(span * Math.cos(t), span * Math.sin(t))
  const down = (t: number, span: number) =>
    side(span * Math.sin(t), span * Math.cos(t))
  const arc = (angle: number, at: (t: number) => Point) =>
    svgPoints(Array.from({ length: 73 }, (_, i) => at((angle * i) / 72)))
  const dot = (p: Point) => (
    <circle
      {...svgCircle(p, 6)}
      stroke="var(--panel-bg)"
      strokeWidth="2"
      fill={pointColor}
    />
  )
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
                <line {...svgLine(top(i, -limit), top(i, limit))} />
                <line {...svgLine(top(-limit, i), top(limit, i))} />
              </g>
            ))}
          </g>
          <path
            stroke="var(--axis)"
            strokeWidth={1.5}
            d="M16 104H192m-5 -4 5 4-5 4M104 192V16m-4 5 4-5 4 5"
            fill="none"
          />
          <text x="196" y="110">
            x
          </text>
          <text x="99" y="12">
            y
          </text>
          {surface === "theta" && azimuth !== null && (
            <line
              {...svgLine(start, around(azimuth, limit))}
              strokeWidth="8"
              stroke={azimuthColor}
              opacity={0.35}
            />
          )}
          {r > 0 && azimuth !== null && (
            <>
              <circle
                {...svgCircle(start, r * unit)}
                stroke={azimuthColor}
                strokeDasharray="4 4"
                fill="none"
                opacity={0.7}
              />
              <polyline
                points={svgPoints([top(x, 0), end, top(0, y)])}
                stroke={pointColor}
                fill="none"
                strokeDasharray="4 3"
                strokeWidth="1.5"
              />
              <polyline
                points={arc(azimuth, (t) => around(t, 1.35))}
                fill="none"
                stroke={azimuthColor}
                strokeWidth="3"
              />
            </>
          )}
          <line
            {...svgLine(start, end)}
            stroke="currentColor"
            strokeWidth={3}
            strokeDasharray="5 3"
          />
          <circle {...svgCircle(start, 3.3)} />
          {dot(end)}
        </svg>
      </div>
      <div>
        <strong>세로 단면</strong>
        <svg
          role="img"
          aria-label={`수평 반지름 ${fixed(r)} m, 높이 ${fixed(z)} m, 원점 거리 ${fixed(rho)} m`}
          viewBox="0 0 144 208"
        >
          <g stroke="var(--grid-faint)">
            {ticks.map((i) => (
              <g key={i}>
                <line {...svgLine(side(0, i), side(limit, i))} />
                {i > 0 && (
                  <line {...svgLine(side(i, -limit), side(i, limit))} />
                )}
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
            +{limit}
          </text>
          <text x="3" y="190">
            −{limit}
          </text>
          {surface === "rho" && (
            <polyline
              points={arc(Math.PI, (t) => down(t, rho))}
              stroke={distanceColor}
              fill="none"
              strokeWidth="3"
              opacity={0.6}
            />
          )}
          {surface === "phi" && polar !== null && (
            <line
              {...svgLine(origin, down(polar, limit))}
              stroke={polarColor}
              strokeWidth="9"
              opacity={0.4}
            />
          )}
          <polyline
            points={svgPoints([origin, side(r, 0), tip])}
            stroke="currentColor"
            strokeWidth={2}
            strokeDasharray="5 3"
            fill="var(--selected-bg)"
          />
          {rho > 0 && polar !== null && (
            <polyline
              points={arc(polar, (t) => down(t, 1.45))}
              stroke={polarColor}
              strokeWidth="3"
              fill="none"
            />
          )}
          <line
            {...svgLine(origin, tip)}
            stroke={distanceColor}
            strokeWidth="3.8"
          />
          <circle {...svgCircle(origin, 3.3)} />
          {dot(tip)}
        </svg>
      </div>
    </div>
  )
}

const forward: Inputs = [4, 60, 30]
const reverse: Inputs = [-2, 0, -2]

export function SphericalLab({ inverse = false }: { inverse?: boolean }) {
  const [values, setValues] = useState<Inputs>(inverse ? reverse : forward)
  const [surface, setSurface] = useState<Surface>("none")
  const [physics, setPhysics] = useState(false)
  const [a, b, c] = values
  const { x, y, z } = inverse
    ? { x: a, y: b, z: c }
    : sphericalToCartesian(a, degToRad(b), degToRad(c))
  const { rho, theta, phi } = cartesianToSpherical(x, y, z)
  const az = physics ? "φ" : "θ",
    pol = physics ? "θ" : "φ"
  const surfaces = {
    none: "자유",
    rho: "ρ 고정",
    theta: az + " 고정",
    phi: pol + " 고정",
  }
  const hints = {
    none: "좌표 하나를 고정하고 나머지 두 값을 바꿔 보세요.",
    rho:
      a === 0
        ? "원점에서 거리가 0인 점은 원점뿐입니다."
        : "원점에서 거리가 같은 점들이 구면을 이룹니다.",
    theta:
      "방위각이 정해지면 점은 z축에서 한쪽으로 펼쳐지는 반평면 위에 있습니다.",
    phi:
      c === 90
        ? "극각이 90°이면 높이가 0인 평면입니다."
        : c === 0 || c === 180
          ? "극각이 0° 또는 180°이면 z축의 한쪽 반직선이 됩니다."
          : "같은 기울기로 뻗은 반직선들이 원뿔의 한쪽 옆면을 이룹니다.",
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
    lock?: "rho" | "theta" | "phi"
  ) {
    return (
      <CoordinateSlider
        value={values[index]}
        label={label}
        min={min}
        max={max}
        angle={lock === "theta" || lock === "phi"}
        disabled={surface === lock}
        onChange={(value) => {
          const next: Inputs = [...values]
          next[index] = value
          setValues(next)
        }}
      />
    )
  }
  return (
    <section
      className={`${styles.root} not-prose`}
      aria-label={inverse ? "구면좌표 역변환 실습" : "구면좌표와 좌표면 실습"}
    >
      <div className={styles.buttons}>
        {preset("기본값", inverse ? reverse : forward)}
        {inverse ? (
          <>
            {preset("첫 팔분공간", [1, 1, 1])}
            {preset("남극", [0, 0, -3])}
          </>
        ) : (
          <>
            {preset("아래쪽", [4, 60, 150])}
            {preset("적도", [4, 60, 90])}
            {preset("북극", [4, 60, 0])}
          </>
        )}
        {preset("원점", inverse ? [0, 0, 0] : [0, 60, 30])}
      </div>
      <div className={styles.layout}>
        <div>
          <Projections
            x={x}
            y={y}
            z={z}
            azimuth={inverse ? theta : degToRad(b)}
            polar={inverse ? phi : degToRad(c)}
            inverse={inverse}
            surface={surface}
          />
          <div className={styles.key}>
            <span style={{ color: distanceColor }}>━ 거리 ρ</span>
            <span style={{ color: azimuthColor }}>◜ 방위각 {az}</span>
            <span style={{ color: polarColor }}>◝ 극각 {pol}</span>
            <span>한 칸 1 m</span>
          </div>
        </div>
        <div>
          {inverse ? (
            <>
              {slider(0, "좌표 x", -4, 4)}
              {slider(1, "좌표 y", -4, 4)}
              {slider(2, "좌표 z", -4, 4)}
            </>
          ) : (
            <>
              {slider(0, "원점 거리 ρ", 0, 5, "rho")}
              {slider(1, "방위각 " + az, -360, 360, "theta")}
              {slider(2, "극각 " + pol, 0, 180, "phi")}
            </>
          )}
          <div className={styles.readout} aria-live="polite">
            {inverse ? (
              <strong>
                ρ = {fixed(rho)} m
                {theta !== null && (
                  <>
                    <br />
                    {az} = {fixed(radToDeg(theta))}°
                  </>
                )}
                {phi !== null && (
                  <>
                    <br />
                    {pol} = {fixed(radToDeg(phi))}°
                  </>
                )}
              </strong>
            ) : (
              <strong>
                x = {fixed(x)} m<br />y = {fixed(y)} m<br />z = {fixed(z)} m
              </strong>
            )}
            <div>수평 반지름 r = {fixed(Math.hypot(x, y))} m</div>
            {phi !== null && <div>고도각 = {fixed(90 - radToDeg(phi))}°</div>}
            {theta === null && (
              <div>
                {phi === null
                  ? "원점에서는 두 각을 정할 수 없습니다."
                  : "z축 위에서는 방위각을 정할 수 없습니다."}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className={styles.buttons} role="group" aria-label="각도 기호">
        <button
          type="button"
          aria-pressed={!physics}
          onClick={() => setPhysics(false)}
        >
          미적분학
        </button>
        <button
          type="button"
          aria-pressed={physics}
          onClick={() => setPhysics(true)}
        >
          전자기학
        </button>
      </div>
      <p className={styles.hint}>
        방위각은 {az}, 극각은 {pol}입니다. 각도 기호만 바뀌고 점의 위치는
        같습니다.
      </p>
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
            <Scene
              rho={a}
              theta={degToRad(b)}
              phi={degToRad(c)}
              surface={surface}
            />
          </ModelToggle>
        </>
      )}
    </section>
  )
}
