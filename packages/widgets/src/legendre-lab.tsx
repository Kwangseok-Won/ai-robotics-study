"use client"

/**
 * The Lagrangian of a pendulum that passes 90 degrees, drawn over its angular velocity
 * (hamiltonian.ts). The slope of the tangent is the momentum, and the tangent meets the
 * vertical axis at minus the Hamiltonian.
 */

import { useId, useState } from "react"

import {
  lagrangian,
  tangentOfLagrangian,
} from "@workspace/kinematics/hamiltonian"

import {
  Choices,
  FrictionFigure,
  RangeField,
  Values,
  fmt,
} from "./friction-shared"
import { minus } from "./phase-map"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const ANGLE = Math.PI / 2
const LENGTH = 1
const REACH = 3.4
const LOWEST = -30
const x = (speed: number) => 180 + 40 * speed
const y = (joules: number) => 24 - 6.8 * joules
const speeds = Array.from({ length: 69 }, (_, i) => -REACH + 0.1 * i)

function Curve({ speed, mass }: { speed: number; mass: number }) {
  const pendulum = { mass, length: LENGTH }
  const value = lagrangian(ANGLE, speed, pendulum)
  const { slope, intercept } = tangentOfLagrangian(ANGLE, speed, pendulum)
  const tangent = (at: number) => intercept + slope * at
  // Where the tangent leaves the plot at the bottom.
  const floor = (LOWEST - intercept) / slope
  const left = slope > 0 ? Math.max(-REACH, floor) : -REACH
  const right = slope < 0 ? Math.min(REACH, floor) : REACH
  // One rad/s towards the vertical axis and back up along the tangent.
  const back = speed - Math.sign(speed)
  return (
    <svg
      viewBox="0 0 324 256"
      role="img"
      aria-label={`각속도에 따른 Lagrangian의 곡선. 각속도 ${minus(fmt(speed, 1))} rad/s에서 높이는 ${minus(fmt(value))} J, 접선의 기울기는 ${minus(fmt(slope))}, 접선이 세로축과 만나는 값은 ${minus(fmt(intercept))} J입니다.`}
    >
      <text className="title" x="0" y="12">
        Lagrangian L (J)
      </text>
      {[LOWEST, -20, -10, 0].map((joules) => (
        <g key={joules}>
          <line
            className="grid"
            {...svgLine([x(-REACH), y(joules)], [x(REACH), y(joules)])}
          />
          <text x="36" y={svgNum(y(joules) + 4)} textAnchor="end">
            {minus(`${joules}`)}
          </text>
        </g>
      ))}
      {[-3, -2, -1, 0, 1, 2, 3].map((at) => (
        <text key={at} x={x(at)} y="246" textAnchor="middle">
          {minus(`${at}`)}
        </text>
      ))}
      <line className="axis" {...svgLine([x(0), y(0)], [x(0), y(LOWEST)])} />
      <polyline
        className="curve"
        points={svgPoints(
          speeds.map((at) => [x(at), y(lagrangian(ANGLE, at, pendulum))])
        )}
      />
      <line
        className="tangent"
        {...svgLine([x(left), y(tangent(left))], [x(right), y(tangent(right))])}
      />
      {Math.abs(speed) >= 0.95 && (
        <polyline
          className="rise"
          points={svgPoints([
            [x(back), y(tangent(back))],
            [x(speed), y(tangent(back))],
            [x(speed), y(value)],
          ])}
        />
      )}
      <circle className="cross" {...svgCircle([x(0), y(intercept)], 5.5)} />
      <text
        className="name"
        x={svgNum(x(0) + (speed < 0 ? -10 : 10))}
        y={svgNum(y(intercept) + 14)}
        textAnchor={speed < 0 ? "end" : "start"}
      >
        −H
      </text>
      <circle className="point" {...svgCircle([x(speed), y(value)], 6)} />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.75rem auto 0;
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }
        .title {
          fill: currentColor;
          font-size: 12.5px;
          font-weight: 600;
        }
        .name {
          fill: currentColor;
          font-size: 14px;
          font-weight: 600;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .axis {
          stroke: color-mix(in srgb, currentColor 55%, transparent);
          stroke-width: 1.5px;
        }
        .curve {
          fill: none;
          stroke: var(--fr-cone);
          stroke-width: 2.5px;
        }
        .tangent {
          stroke: var(--fr-force);
          stroke-width: 2px;
        }
        .rise {
          fill: none;
          stroke: var(--fr-force);
          stroke-width: 1.5px;
          stroke-dasharray: 4 3;
        }
        .cross {
          fill: var(--fr-gap);
          stroke: var(--fr-force);
          stroke-width: 2.5px;
        }
        .point {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}

export function LegendreLab() {
  const id = useId()
  const [speed, setSpeed] = useState(2)
  const [mass, setMass] = useState<"1" | "2">("1")
  const pendulum = { mass: Number(mass), length: LENGTH }
  const { slope, intercept } = tangentOfLagrangian(ANGLE, speed, pendulum)
  return (
    <FrictionFigure label="Lagrangian의 접선에서 Hamiltonian을 읽는 실습">
      <div className="layout">
        <div>
          <Choices
            label="질량"
            value={mass}
            options={[
              { value: "1", label: "1 kg" },
              { value: "2", label: "2 kg" },
            ]}
            onChange={setMass}
          />
          <RangeField
            id={`${id}-speed`}
            label="90°를 지날 때의 각속도"
            value={speed}
            min={-3}
            max={3}
            step={0.1}
            display={minus(`${fmt(speed, 1)} rad/s`)}
            onChange={setSpeed}
          />
          <Values
            items={[
              [
                "곡선의 높이 L",
                minus(`${fmt(lagrangian(ANGLE, speed, pendulum))} J`),
              ],
              ["접선의 기울기 p", minus(`${fmt(slope)} kg·m²/s`)],
              ["세로축과 만나는 값 −H", minus(`${fmt(intercept)} J`)],
            ]}
          />
        </div>
        <div>
          <Curve speed={speed} mass={Number(mass)} />
          <p>가로는 각속도 (rad/s)</p>
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        p {
          margin: 0;
          text-align: center;
          font-size: 0.8rem;
          color: var(--fr-muted);
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.5rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
