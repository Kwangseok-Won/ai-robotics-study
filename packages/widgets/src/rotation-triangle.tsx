"use client"

/**
 * Two turns of a gripper about the world axes x and y, joined into one turn. The picture is
 * the sphere of all axis directions: the two axes and the axis of the single turn are the
 * corners of a triangle whose corner angles are half the angles of the turns. The reader
 * changes the two angles and the order and reads the single turn off the triangle.
 */

import { useId, useState } from "react"
import {
  arcPoints,
  twoTurns,
  type Vec3,
} from "@workspace/kinematics/great-circle"
import {
  Choices,
  FrictionFigure,
  Legend,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

const PRESETS = [
  { value: "90,90", label: "90°와 90°" },
  { value: "180,180", label: "180°와 180°" },
  { value: "30,40", label: "30°와 40°" },
  { value: "3,4", label: "3°와 4°" },
] as const
const ORDERS = [
  { value: "x", label: "x축 먼저" },
  { value: "y", label: "y축 먼저" },
] as const
type Order = (typeof ORDERS)[number]["value"]

type Xy = [number, number]
const RADIUS = 124
const MID: Xy = [160, 172]
const X_AXIS: Vec3 = [1, 0, 0]
const Y_AXIS: Vec3 = [0, 1, 0]
const ROOT_HALF = Math.SQRT1_2
const DEG = Math.PI / 180

const text = (value: number, digits = 4) => fmt(value, digits).replace("-", "−")
/** A whole number of degrees without decimals, a half with one. */
const half = (degrees: number) => fmt(degrees, degrees % 1 === 0 ? 0 : 1)

/** The sphere seen from the side, from between the x and the y axis; z points up. */
const project = (p: Vec3): Xy => [
  MID[0] + RADIUS * ROOT_HALF * (p[1] - p[0]),
  MID[1] - RADIUS * p[2],
]
const front = (p: Vec3) => p[0] + p[1] > -1e-9

/** Lines of the sphere for depth: half circles through the z axis and three parallels. */
const MERIDIANS = [-30, 0, 30, 60, 90, 120].map((longitude) =>
  Array.from({ length: 37 }, (_, i): Vec3 => {
    const latitude = (-90 + 5 * i) * DEG
    return [
      Math.cos(longitude * DEG) * Math.cos(latitude),
      Math.sin(longitude * DEG) * Math.cos(latitude),
      Math.sin(latitude),
    ]
  })
)
const PARALLELS = [-60, -30, 30, 60]

/** A small arc on the screen at `at` between the directions to `a` and to `b`. */
function cornerMark(at: Xy, a: Xy, b: Xy, r: number): string | null {
  const unit = (to: Xy): Xy | null => {
    const d = Math.hypot(to[0] - at[0], to[1] - at[1])
    return d < 1e-6 ? null : [(to[0] - at[0]) / d, (to[1] - at[1]) / d]
  }
  const u = unit(a)
  const v = unit(b)
  if (!u || !v) return null
  const clockwise = u[0] * v[1] - u[1] * v[0] > 0
  return `M${svgNum(at[0] + r * u[0])} ${svgNum(at[1] + r * u[1])}A${r} ${r} 0 0 ${clockwise ? 1 : 0} ${svgNum(at[0] + r * v[0])} ${svgNum(at[1] + r * v[1])}`
}

function Sphere({
  axis,
  triangle,
  label,
}: {
  axis: Vec3 | null
  triangle: boolean
  label: string
}) {
  const x = project(X_AXIS)
  const y = project(Y_AXIS)
  const n = axis && project(axis)
  // The new axis lies below the arc from x to y, or above it: names go to the same side.
  const below = !axis || axis[2] <= 0
  const side = below ? 1 : -1
  const arc = (from: Vec3, to: Vec3) => arcPoints(from, to, 36).map(project)
  const toX = axis && triangle ? arc(axis, X_AXIS) : null
  const toY = axis && triangle ? arc(axis, Y_AXIS) : null
  const base = arc(X_AXIS, Y_AXIS)
  return (
    <svg viewBox="0 0 320 344" role="img" aria-label={label}>
      <circle className="ball" {...svgCircle(MID, RADIUS)} />
      {MERIDIANS.map((line, i) => (
        <polyline
          key={i}
          className="grid"
          points={svgPoints(line.filter(front).map(project))}
        />
      ))}
      {PARALLELS.map((latitude) => {
        const reach = RADIUS * Math.cos(latitude * DEG)
        const height = svgNum(MID[1] - RADIUS * Math.sin(latitude * DEG))
        return (
          <line
            key={latitude}
            className="grid"
            x1={svgNum(MID[0] - reach)}
            x2={svgNum(MID[0] + reach)}
            y1={height}
            y2={height}
          />
        )
      })}
      <polyline className="base" points={svgPoints(base)} />
      {toX && toY && n && (
        <>
          <polyline className="from-x" points={svgPoints(toX)} />
          <polyline className="from-y" points={svgPoints(toY)} />
          <path
            className="mark at-x"
            d={cornerMark(x, base[1]!, toX[toX.length - 2]!, 20) ?? ""}
          />
          <path
            className="mark at-y"
            d={
              cornerMark(y, base[base.length - 2]!, toY[toY.length - 2]!, 20) ??
              ""
            }
          />
          <path
            className="mark at-n"
            d={cornerMark(n, toX[1]!, toY[1]!, 14) ?? ""}
          />
        </>
      )}
      <circle className="axis" {...svgCircle(x, 5)} />
      <circle className="axis" {...svgCircle(y, 5)} />
      <text
        className="strong"
        x={svgNum(x[0] - 9)}
        y={svgNum(x[1] - side * 12 + 4)}
        textAnchor="end"
      >
        x축
      </text>
      <text
        className="strong"
        x={svgNum(y[0] + 9)}
        y={svgNum(y[1] - side * 12 + 4)}
      >
        y축
      </text>
      {triangle && (
        <>
          <text
            className="at-x"
            x={svgNum(x[0] - 9)}
            y={svgNum(x[1] + side * 16 + 4)}
            textAnchor="end"
          >
            α/2
          </text>
          <text
            className="at-y"
            x={svgNum(y[0] + 9)}
            y={svgNum(y[1] + side * 16 + 4)}
          >
            β/2
          </text>
        </>
      )}
      {!(axis && axis[2] > 0.85) && (
        <text x={MID[0] + 7} y={MID[1] - RADIUS + 17}>
          z축
        </text>
      )}
      {n && (
        <>
          <circle className="new" {...svgCircle(n, 6)} />
          <text
            className="strong at-n"
            x={svgNum(n[0])}
            y={svgNum(n[1] + side * 21 + 4)}
            textAnchor="middle"
          >
            {triangle ? "새 축, 180° − γ/2" : "새 축"}
          </text>
        </>
      )}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
        .strong {
          font-weight: 600;
        }
        .ball {
          fill: var(--fr-body);
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
        }
        polyline,
        .mark {
          fill: none;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        .grid {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .base {
          stroke: currentColor;
          stroke-width: 2.5px;
        }
        .from-x {
          stroke: var(--fr-accent);
          stroke-width: 3px;
        }
        .from-y {
          stroke: var(--fr-tangent);
          stroke-width: 3px;
        }
        .mark {
          stroke-width: 2px;
        }
        path.at-x {
          stroke: var(--fr-accent);
        }
        path.at-y {
          stroke: var(--fr-tangent);
        }
        path.at-n {
          stroke: var(--fr-force);
        }
        text.at-x {
          fill: var(--fr-accent);
        }
        text.at-y {
          fill: var(--fr-tangent);
        }
        text.at-n {
          fill: var(--fr-force);
        }
        .axis {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .new {
          fill: var(--fr-force);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
      `}</style>
    </svg>
  )
}

export function RotationTriangle() {
  const id = useId()
  const [alpha, setAlpha] = useState(90)
  const [beta, setBeta] = useState(90)
  const [order, setOrder] = useState<Order>("x")
  const turn = twoTurns(alpha, beta, order === "x")
  const { gamma, axis, triangle, sides, corners, vectorSum } = turn
  const [first, second] =
    order === "x"
      ? [`x축으로 ${alpha}°`, `y축으로 ${beta}°`]
      : [`y축으로 ${beta}°`, `x축으로 ${alpha}°`]
  const axisText = axis
    ? `(${axis.map((value) => text(value)).join(", ")})`
    : "없음"
  const summary = !axis
    ? "두 각도가 모두 0°입니다. 아무것도 돌지 않았습니다."
    : `${first}, 이어서 ${second} 돌리면 한 축으로 ${fmt(gamma, 4)}° 돌린 것과 같습니다.` +
      (triangle
        ? ""
        : " 한쪽 각도가 0°라서 삼각형이 생기지 않고, 새 축은 돌린 축 그대로입니다.")
  return (
    <FrictionFigure label="두 번의 회전을 구면 삼각형으로 합치는 실습">
      <Choices
        label="두 각도 고르기"
        value={
          PRESETS.find(({ value }) => value === `${alpha},${beta}`)?.value ??
          null
        }
        options={PRESETS}
        onChange={(value) => {
          const [a, b] = value.split(",").map(Number)
          setAlpha(a!)
          setBeta(b!)
        }}
      />
      <RadioChoices
        name={`${id}-order`}
        label="돌리는 순서"
        value={order}
        options={ORDERS}
        onChange={setOrder}
      />
      <div className="layout">
        <div>
          <Sphere
            axis={axis}
            triangle={triangle}
            label={`회전축의 방향을 점으로 찍은 구. x축, y축, 새 축을 이은 구면 삼각형입니다. ${summary}`}
          />
          <RangeField
            id={`${id}-alpha`}
            label="x축 회전각 α"
            value={alpha}
            min={0}
            max={180}
            step={1}
            display={`${alpha}°`}
            onChange={setAlpha}
          />
          <RangeField
            id={`${id}-beta`}
            label="y축 회전각 β"
            value={beta}
            min={0}
            max={180}
            step={1}
            display={`${beta}°`}
            onChange={setBeta}
          />
          <Legend
            items={[
              { tone: "accent", label: "x축에서 α/2로 나간 호", shape: "line" },
              {
                tone: "tangent",
                label: "y축에서 β/2로 나간 호",
                shape: "line",
              },
              { tone: "force", label: "두 호가 만나는 새 축", shape: "fill" },
            ]}
          />
        </div>
        <div>
          <Verdict tone="neutral">{summary}</Verdict>
          <Values
            items={[
              ["한 번에 돌린 각 γ", axis ? `${fmt(gamma, 4)}°` : "0°"],
              ["새 축의 방향 (x, y, z)", axisText],
              [
                "세 꼭짓점의 각",
                triangle
                  ? `${half(corners[0])}° + ${half(corners[1])}° + ${fmt(corners[2], 4)}°`
                  : "삼각형 없음",
              ],
              [
                "세 각의 합",
                triangle
                  ? `${fmt(corners[0] + corners[1] + corners[2], 4)}°`
                  : "삼각형 없음",
              ],
              [
                "x축, y축에서 새 축까지",
                triangle && sides
                  ? `${fmt(sides[0], 3)}°, ${fmt(sides[1], 3)}°`
                  : "삼각형 없음",
              ],
              ["두 각도를 그대로 더하면", `${alpha + beta}°`],
              ["피타고라스처럼 더하면", `${fmt(vectorSum, 4)}°`],
            ]}
          />
        </div>
      </div>
      <p className="note">
        구를 옆에서 본 그림이라 꼭짓점의 각은 실제 크기와 다르게 보입니다.
      </p>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        .note {
          margin: 0.5rem 0 0;
          color: var(--fr-muted);
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
