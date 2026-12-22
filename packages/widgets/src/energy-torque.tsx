"use client"

/**
 * One link, two energies, two slopes. The potential energy over the angle has the torque
 * against gravity as its slope. The slope of the kinetic energy over the speed is the
 * momentum, and what it gains in a second is the torque that accelerates.
 */

import { useId, useState } from "react"

import {
  linkGravityTorque,
  linkKinetic,
  linkMomentum,
  linkPotential,
  linkTorqueByForce,
  oneLink,
} from "@workspace/kinematics/lagrangian"

import { ArmDrawing, Ledger, TorqueArc } from "./arm-parts"
import { DEG, FrictionFigure, RangeField, fmt } from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const text = (value: number, digits = 2) => fmt(value, digits).replace("-", "−")

/** The curves end at these heights; a tangent may reach a little farther. */
const [CEILING, FLOOR] = [30, 142]

/** A piece of the tangent at (x, y), kept inside the plot. `slope` is up per right in px. */
function tangent(
  [x, y]: readonly [number, number],
  slope: number,
  [left, right]: readonly [number, number]
) {
  const run = 44 / Math.hypot(1, slope)
  const above = Math.min(run, (y - CEILING) / Math.abs(slope))
  const below = Math.min(run, (FLOOR - y) / Math.abs(slope))
  const a = Math.max(left, x - (slope > 0 ? below : above))
  const b = Math.min(right, x + (slope > 0 ? above : below))
  return svgLine([a, y + slope * (x - a)], [b, y - slope * (b - x)])
}

/* ---------------------------- Potential energy ---------------------------- */

const PIVOT = [48, 86] as const
/** Pixels of the link, and of the potential energy that lifting it so high costs. */
const LENGTH = 50
const TOP_ENERGY = linkPotential(Math.PI / 2, oneLink)
const angleX = (theta: number) => 212 + (82 * theta) / (Math.PI / 2)
const angleRange = [130, 294] as const
const potentialY = (energy: number) => PIVOT[1] - (LENGTH * energy) / TOP_ENERGY
const potentialCurve = svgPoints(
  Array.from({ length: 61 }, (_, i) => {
    const theta = -Math.PI / 2 + (Math.PI * i) / 60
    return [angleX(theta), potentialY(linkPotential(theta, oneLink))] as const
  })
)

function PotentialView({
  degrees,
  torque,
}: {
  degrees: number
  torque: number
}) {
  const theta = degrees * DEG
  const energy = linkPotential(theta, oneLink)
  const slope = linkGravityTorque(theta, oneLink)
  const mass = [
    PIVOT[0] + LENGTH * Math.cos(theta),
    PIVOT[1] - LENGTH * Math.sin(theta),
  ] as const
  const point = [angleX(theta), potentialY(energy)] as const
  const perRadian = (slope * (LENGTH / TOP_ENERGY)) / (angleX(1) - angleX(0))
  return (
    <svg
      viewBox="0 0 340 168"
      role="img"
      aria-label={`위치 에너지와 각도의 그래프. 각도 ${text(degrees, 0)}도에서 위치 에너지 ${text(energy, 1)} J, 기울기 ${text(slope)} N·m.`}
    >
      <text className="title" x="130" y="14">
        위치 에너지 (J)
      </text>
      {[9.81, 0, -9.81].map((value) => (
        <g key={value}>
          <line
            className="grid"
            {...svgLine(
              [angleRange[0], potentialY(value)],
              [angleRange[1], potentialY(value)]
            )}
          />
          <text
            className="tick"
            x="337"
            y={svgNum(potentialY(value) + 4)}
            textAnchor="end"
          >
            {text(value, value === 0 ? 0 : 2)}
          </text>
        </g>
      ))}
      {[-90, 0, 90].map((value) => (
        <text
          key={value}
          className="tick"
          x={svgNum(angleX(value * DEG))}
          y="157"
          textAnchor={value === 90 ? "end" : value === -90 ? "start" : "middle"}
        >
          {text(value, 0)}°
        </text>
      ))}
      <path className="swing" d="M48 36A50 50 0 0 1 48 136" />
      <line className="same-height" {...svgLine(mass, point)} />
      <polyline className="curve" points={potentialCurve} />
      <line className="tangent" {...tangent(point, perRadian, angleRange)} />
      <circle className="point" {...svgCircle(point, 5)} />
      <ArmDrawing points={[PIVOT, mass]} />
      <TorqueArc center={PIVOT} torque={torque} radius={23} />
      {/* The curve leaves the upper left free, or the lower right. */}
      <text
        className="slope"
        x={degrees < 0 ? 132 : 294}
        y={degrees < 0 ? 50 : 126}
        textAnchor={degrees < 0 ? "start" : "end"}
      >
        기울기 {text(slope)} N·m
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0 auto;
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
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .swing {
          fill: none;
          stroke: var(--fr-faint);
          stroke-dasharray: 2 4;
        }
        .same-height {
          stroke: var(--fr-muted);
          stroke-dasharray: 4 4;
        }
        .curve {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 2px;
        }
        .tangent {
          stroke: var(--fr-cone);
          stroke-width: 4px;
          stroke-linecap: round;
        }
        .point {
          fill: var(--fr-cone);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .slope {
          fill: color-mix(in srgb, var(--fr-cone) 70%, currentColor);
          font-size: 14px;
          font-weight: 700;
        }
      `}</style>
    </svg>
  )
}

/* ----------------------------- Kinetic energy ----------------------------- */

const speedX = (speed: number) => 118 + 42.4 * speed
const speedRange = [33, 330] as const
const kineticY = (energy: number) => 136 - 17 * energy
/** Pixels up per pixel to the right for a slope of 1 J s. */
const steepness = (kineticY(0) - kineticY(1)) / (speedX(1) - speedX(0))
const kineticCurve = svgPoints(
  Array.from({ length: 71 }, (_, i) => {
    const speed = -2 + i / 10
    return [speedX(speed), kineticY(linkKinetic(speed, oneLink))] as const
  })
)

function KineticView({
  speed,
  acceleration,
}: {
  speed: number
  acceleration: number
}) {
  const times = [
    { name: "지금", at: speed, className: "tangent" },
    { name: "1초 뒤", at: speed + acceleration, className: "tangent later" },
  ].map(({ at, ...rest }) => {
    const momentum = linkMomentum(at, oneLink)
    const point = [speedX(at), kineticY(linkKinetic(at, oneLink))] as const
    return {
      ...rest,
      momentum,
      point,
      line: tangent(point, momentum * steepness, speedRange),
    }
  })
  const [now, later] = times
  const growth = later!.momentum - now!.momentum
  return (
    <svg
      viewBox="0 0 340 168"
      role="img"
      aria-label={`운동 에너지와 속도의 그래프. 지금 기울기 ${text(now!.momentum)} J·s, 1초 뒤 기울기 ${text(later!.momentum)} J·s, 1초에 변하는 양 ${text(growth)} N·m.`}
    >
      <text className="title" x="33" y="14">
        운동 에너지 (J)
      </text>
      {[0, 2, 4, 6].map((value) => (
        <g key={value}>
          <line
            className="grid"
            {...svgLine(
              [speedRange[0], kineticY(value)],
              [speedRange[1], kineticY(value)]
            )}
          />
          <text
            className="tick"
            x="26"
            y={kineticY(value) + 4}
            textAnchor="end"
          >
            {value}
          </text>
        </g>
      ))}
      {[-2, 0, 2, 4].map((value) => (
        <text
          key={value}
          className="tick"
          x={svgNum(speedX(value))}
          y="157"
          textAnchor="middle"
        >
          {text(value, 0)}
          {value === 4 && " rad/s"}
        </text>
      ))}
      <polyline className="curve" points={kineticCurve} />
      {times.map(({ name, className, line }) => (
        <line key={name} className={className} {...line} />
      ))}
      {times.map(({ name, point }) => (
        <circle key={name} className="point" {...svgCircle(point, 5)} />
      ))}
      {times.map(({ name, className, momentum }, i) => (
        <g key={name}>
          <line
            className={className}
            x1="44"
            x2="62"
            y1={44 + 16 * i}
            y2={44 + 16 * i}
          />
          <text x="70" y={48.5 + 16 * i}>
            {name}
          </text>
          <text x="216" y={48.5 + 16 * i} textAnchor="end">
            기울기 {text(momentum)} J·s
          </text>
        </g>
      ))}
      <text className="slope" x="43" y="91">
        1초에 변하는 양 {text(growth)} N·m
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0 auto;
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
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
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
        .later {
          stroke-width: 3px;
          stroke-dasharray: 5 6;
        }
        .point {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .slope {
          fill: color-mix(in srgb, var(--fr-tangent) 70%, currentColor);
          font-size: 14px;
          font-weight: 700;
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- Widget ---------------------------------- */

export function EnergyTorque() {
  const id = useId()
  const [degrees, setDegrees] = useState(30)
  const [speed, setSpeed] = useState(1)
  const [acceleration, setAcceleration] = useState(2)
  const theta = degrees * DEG
  const holding = linkGravityTorque(theta, oneLink)
  const speeding =
    linkMomentum(speed + acceleration, oneLink) - linkMomentum(speed, oneLink)
  const torque = holding + speeding
  const byForce = linkTorqueByForce(theta, speed, acceleration, oneLink)
  return (
    <FrictionFigure label="두 에너지의 기울기로 토크 구하기 실습">
      <RangeField
        id={`${id}-angle`}
        label="각도"
        value={degrees}
        min={-90}
        max={90}
        step={15}
        display={`${text(degrees, 0)}°`}
        onChange={setDegrees}
      />
      <RangeField
        id={`${id}-speed`}
        label="속도"
        value={speed}
        min={0}
        max={3}
        step={0.5}
        display={`${fmt(speed, 1)} rad/s`}
        onChange={setSpeed}
      />
      <RangeField
        id={`${id}-acceleration`}
        label="가속도"
        value={acceleration}
        min={-2}
        max={2}
        step={0.5}
        display={`${text(acceleration, 1)} rad/s²`}
        onChange={setAcceleration}
      />
      <div className="layout">
        <PotentialView degrees={degrees} torque={torque} />
        <KineticView speed={speed} acceleration={acceleration} />
      </div>
      <Ledger
        items={[
          { term: "중력을 버티는 몫", value: text(holding), tone: "cone" },
          "+",
          { term: "가속하는 몫", value: text(speeding), tone: "tangent" },
          "=",
          {
            term: "모터의 토크",
            value: `${text(torque)} N·m`,
            widest: "00.00 N·m",
          },
        ]}
      />
      <p>힘과 거리로 따로 구한 토크: {text(byForce)} N·m</p>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
          margin-top: 0.6rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        p {
          margin: 0.5rem 0 0;
          color: var(--fr-muted);
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
          text-align: center;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
