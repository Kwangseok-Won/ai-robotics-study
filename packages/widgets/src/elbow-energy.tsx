"use client"

/**
 * The first exercise once more, with energies only. While joint 1 keeps its speed, the
 * kinetic energy depends on the elbow angle, and its slope is the torque of motor 2 with
 * the other sign.
 */

import { useId, useState } from "react"

import {
  kineticEnergy,
  kineticSlope,
  massAccelerations,
  massPositions,
  massVelocities,
  torqueAbout,
  unitArm,
  type Pair,
} from "@workspace/kinematics/lagrangian"

import { ArmDrawing, Ledger, TorqueArc } from "./arm-parts"
import { DEG, FrictionFigure, RangeField, arrow, fmt } from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const text = (value: number, digits = 2) => fmt(value, digits).replace("-", "−")

/** Pixels per metre, and metres that the arrow of 1 m/s is long. */
const SCALE = 52
const PER_SPEED = 0.36
const at = ([x, y]: Pair): [number, number] => [30 + SCALE * x, 142 - SCALE * y]
const plotX = (degrees: number) => 168 + (156 * degrees) / 180
const plotY = (energy: number) => 172 - 14.5 * energy

function Picture({ degrees, speed }: { degrees: number; speed: number }) {
  const theta: Pair = [0, degrees * DEG]
  const speeds: Pair = [speed, 0]
  const [elbow, hand] = massPositions(theta, unitArm)
  const [, velocity] = massVelocities(theta, speeds, unitArm)
  const quick = Math.hypot(...velocity)
  // The arrow starts at the rim of the mass.
  const along = (metres: number): [number, number] =>
    at([
      hand[0] + (metres * velocity[0]) / quick,
      hand[1] + (metres * velocity[1]) / quick,
    ])
  const rim = 9 / SCALE
  const run =
    quick > 1e-6 ? arrow(along(rim), along(rim + PER_SPEED * quick), 11) : null
  const energy = kineticEnergy(theta, speeds, unitArm)
  const slope = kineticSlope(theta[1], speeds, unitArm)
  const curve = Array.from(
    { length: 61 },
    (_, i) =>
      [
        plotX(3 * i),
        plotY(kineticEnergy([0, 3 * i * DEG], speeds, unitArm)),
      ] as const
  )
  const point = [plotX(degrees), plotY(energy)] as const
  // The tangent, up per right in pixels, over the same length for every slope.
  const steep = (slope * 14.5) / (plotX(1 / DEG) - plotX(0))
  const half = 46 / Math.hypot(1, steep)
  // Its upper end stays below the heading.
  const room = (point[1] - plotY(10.2)) / Math.abs(steep)
  const from = Math.max(plotX(0), point[0] - Math.min(half, room))
  const to = Math.min(plotX(180), point[0] + half)
  return (
    <svg
      viewBox="0 0 340 208"
      role="img"
      aria-label={`위에서 본 팔과 운동 에너지 그래프. 팔꿈치 각도 ${degrees}도, 추 2의 빠르기 ${fmt(quick)} m/s, 운동 에너지 ${fmt(energy)} J, 기울기 ${text(slope)} N·m.`}
    >
      <text className="title" x="8" y="14">
        위에서 본 팔
      </text>
      <text className="title" x="168" y="14">
        운동 에너지 (J)
      </text>
      <line className="reach" {...svgLine(at([0, 0]), at(hand))} />
      <ArmDrawing points={[at([0, 0]), at(elbow), at(hand)]} />
      <TorqueArc center={at(elbow)} torque={-slope} radius={19} />
      {run && (
        <g className="velocity">
          <line {...run.line} />
          <polygon points={run.head} />
        </g>
      )}
      <text className="speed" x="8" y="196">
        추 2의 빠르기 {fmt(quick)} m/s
      </text>
      {[0, 5, 10].map((value) => (
        <g key={value}>
          <line
            className="grid"
            {...svgLine([plotX(0), plotY(value)], [plotX(180), plotY(value)])}
          />
          <text
            className="tick"
            x="157"
            y={svgNum(plotY(value) + 4)}
            textAnchor="end"
          >
            {value}
          </text>
        </g>
      ))}
      {[0, 90, 180].map((value) => (
        <text
          key={value}
          className="tick"
          x={svgNum(plotX(value))}
          y="190"
          textAnchor="middle"
        >
          {value}°
        </text>
      ))}
      <polyline className="curve" points={svgPoints(curve)} />
      <line
        className="tangent"
        {...svgLine(
          [from, point[1] + steep * (point[0] - from)],
          [to, point[1] - steep * (to - point[0])]
        )}
      />
      <circle className="point" {...svgCircle(point, 5)} />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.6rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .title {
          font-weight: 600;
        }
        .tick {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .reach {
          stroke: var(--fr-muted);
          stroke-dasharray: 4 4;
        }
        .velocity line {
          stroke: var(--fr-normal);
          stroke-width: 3px;
        }
        .velocity polygon {
          fill: var(--fr-normal);
        }
        .speed {
          fill: var(--fr-normal);
          font-weight: 600;
        }
        .curve {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 2px;
        }
        .tangent {
          stroke: var(--fr-tangent);
          stroke-width: 4px;
          stroke-linecap: round;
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

export function ElbowEnergy() {
  const id = useId()
  const [degrees, setDegrees] = useState(90)
  const [speed, setSpeed] = useState(1)
  const theta: Pair = [0, degrees * DEG]
  const slope = kineticSlope(theta[1], [speed, 0], unitArm)
  const [elbow, hand] = massPositions(theta, unitArm)
  const [, push] = massAccelerations(theta, [speed, 0], [0, 0], unitArm)
  const byForce = torqueAbout(elbow, hand, [
    unitArm.masses[1] * push[0],
    unitArm.masses[1] * push[1],
  ])
  return (
    <FrictionFigure label="팔꿈치 각도와 운동 에너지 실습">
      <RangeField
        id={`${id}-elbow`}
        label="팔꿈치 각도"
        value={degrees}
        min={0}
        max={180}
        step={15}
        display={`${degrees}°`}
        onChange={setDegrees}
      />
      <RangeField
        id={`${id}-speed`}
        label="joint 1의 속도"
        value={speed}
        min={0}
        max={2}
        step={0.5}
        display={`${fmt(speed, 1)} rad/s`}
        onChange={setSpeed}
      />
      <Picture degrees={degrees} speed={speed} />
      <Ledger
        items={[
          {
            term: "운동 에너지의 기울기",
            value: `${text(slope)} N·m`,
            tone: "tangent",
          },
          "부호를 바꾸면",
          {
            term: "joint 2의 토크",
            value: `${text(-slope)} N·m`,
            tone: "accent",
          },
        ]}
      />
      <p>힘과 거리로 따로 구한 토크: {text(byForce)} N·m</p>
      <style jsx>{`
        p {
          margin: 0.5rem 0 0;
          color: var(--fr-muted);
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
          text-align: center;
        }
      `}</style>
    </FrictionFigure>
  )
}
