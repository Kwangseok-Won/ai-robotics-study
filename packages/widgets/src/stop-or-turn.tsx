"use client"

/**
 * A joint with friction and a motor that never changes its torque. The coloured region of
 * the map holds every start from which the link comes to rest (hamiltonian.ts); from the
 * other starts it turns for ever, with the same motor and the same friction.
 */

import { useId, useMemo, useState, type MouseEvent } from "react"

import {
  JOINT_FRICTION,
  balanceAngles,
  fateOf,
  hamiltonian,
  rates,
  restRegion,
  trueMotion,
  wrapAngle,
  type Fate,
  type PhaseState,
} from "@workspace/kinematics/hamiltonian"

import { TorqueArc } from "./arm-parts"
import {
  Choices,
  DEG,
  FrictionFigure,
  Legend,
  Playback,
  RangeField,
  Values,
  Verdict,
  fmt,
  fmtDeg,
  svgId,
  svgPointer,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { PendulumShape } from "./pendulum-shape"
import { AxisNote, CENTER, PhaseAxes, WIDTH, minus, pieces } from "./phase-map"
import { PointLegend } from "./point-legend"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

/** The momenta on the map: a strong motor drives the link to 11.4 kg m^2/s. */
const LOW = -6
const HIGH = 12
const HEIGHT = 13.5
const TOP = 8
const MAP = {
  x: svgNum(CENTER[0] - Math.PI * WIDTH),
  y: TOP,
  width: svgNum(2 * Math.PI * WIDTH),
  height: HEIGHT * (HIGH - LOW),
}
const onMap = ({ theta, p }: PhaseState): [number, number] => [
  CENTER[0] + WIDTH * theta,
  TOP + HEIGHT * (HIGH - p),
]

const starts = {
  rest: { label: "놓기", angle: 0, p: 0 },
  weak: { label: "5.3으로 밀기", angle: 0, p: 5.3 },
  strong: { label: "5.4로 밀기", angle: 0, p: 5.4 },
} as const
type Start = keyof typeof starts

/** Seconds between two pictures, and how many of them there are: 12 s. */
const STEP = 0.03
const COUNT = 400

function follow(start: PhaseState, torque: number): PhaseState[] {
  const states = [start]
  for (let i = 0; i < COUNT; i++)
    states.push(trueMotion(states[i]!, STEP, JOINT_FRICTION, torque))
  return states
}

/** What becomes of the link, in words. */
function verdictOf(fate: Fate) {
  if (fate.turns) return `계속 돕니다. 한 바퀴에 ${fmt(fate.period)}초입니다.`
  const place = `${minus(fmtDeg(fate.angle))}에서 멈춥니다.`
  return fate.passes === 0
    ? place
    : `맨 위를 ${Math.abs(fate.passes)}번 넘은 뒤 ${place}`
}

function StartMap({
  torque,
  states,
  step,
  label,
  onPick,
}: {
  torque: number
  states: readonly PhaseState[]
  step: number
  label: string
  onPick: (degrees: number, p: number) => void
}) {
  const clip = svgId(useId(), "map")
  const region = useMemo(
    () => restRegion(torque, JOINT_FRICTION, LOW - 1, HIGH + 1),
    [torque]
  )
  // The region repeats every full turn; these copies reach into the map.
  const copies = Array.isArray(region)
    ? [-3, -2, -1, 0, 1]
        .map((turn) =>
          region.map(({ theta, p }) => ({
            theta: theta + 2 * Math.PI * turn,
            p,
          }))
        )
        .filter(
          (line) =>
            line.some(({ theta }) => theta < Math.PI) &&
            line.some(({ theta }) => theta > -Math.PI)
        )
    : []
  const balance = balanceAngles(torque)
  const sample = states[step]!
  const now = { theta: wrapAngle(sample.theta), p: sample.p }
  const holds = balance && onMap({ theta: balance.holds, p: 0 })
  const tips = balance && onMap({ theta: balance.tips, p: 0 })
  const pick = (event: MouseEvent<SVGSVGElement>) => {
    const at = svgPointer(event.currentTarget, event.clientX, event.clientY)
    if (!at) return
    const degrees = Math.round((at[0] - CENTER[0]) / WIDTH / DEG)
    const p = Math.round(10 * (HIGH - (at[1] - TOP) / HEIGHT)) / 10
    if (Math.abs(degrees) > 180 || p < LOW || p > HIGH) return
    onPick(Math.max(-179, Math.min(179, degrees)), p)
  }
  return (
    <svg viewBox="0 0 324 273" role="img" aria-label={label} onClick={pick}>
      <clipPath id={clip}>
        <rect {...MAP} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect className="turns" {...MAP} />
        {region === "all" && <rect className="stops all" {...MAP} />}
        {copies.map((line, i) => (
          <polygon
            key={i}
            className="stops"
            points={svgPoints(line.map(onMap))}
          />
        ))}
        <line
          className="zero"
          x1="0"
          x2="324"
          y1={TOP + HEIGHT * HIGH}
          y2={TOP + HEIGHT * HIGH}
        />
        {pieces(states).map((piece, i) => (
          <polyline
            key={i}
            className="ahead"
            points={svgPoints(piece.map(onMap))}
          />
        ))}
        {pieces(states.slice(0, step + 1)).map((piece, i) => (
          <polyline
            key={i}
            className="past"
            points={svgPoints(piece.map(onMap))}
          />
        ))}
      </g>
      <PhaseAxes momenta={[-4, 0, 4, 8, 12]} place={onMap} bottom={267} />
      {balance && holds && tips && (
        <>
          <circle className="holds" {...svgCircle(holds, 5)} />
          <circle className="tips" {...svgCircle(tips, 5)} />
          <text
            className="angle"
            x={svgNum(holds[0] - 6)}
            y={svgNum(holds[1] + 19)}
            textAnchor={balance.holds < 0.2 ? "middle" : "end"}
          >
            {fmtDeg(balance.holds, 0)}
          </text>
          <text
            className="angle"
            x={svgNum(balance.tips > 2.4 ? 316 : tips[0] + 6)}
            y={svgNum(tips[1] - 11)}
            textAnchor={balance.tips > 2.4 ? "end" : "start"}
          >
            {fmtDeg(balance.tips, 0)}
          </text>
        </>
      )}
      <circle className="start" {...svgCircle(onMap(states[0]!), 4)} />
      <circle className="now" {...svgCircle(onMap(now), 6.5)} />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0.5rem auto 0;
          cursor: crosshair;
        }
        .turns {
          fill: color-mix(in srgb, currentColor 7%, var(--fr-gap));
        }
        .stops {
          fill: color-mix(in srgb, var(--fr-stick) 26%, var(--fr-gap));
          stroke: var(--fr-stick);
          stroke-width: 2px;
          stroke-linejoin: round;
        }
        .all {
          stroke: none;
        }
        .zero {
          stroke: color-mix(in srgb, currentColor 30%, transparent);
          stroke-width: 1px;
        }
        polyline {
          fill: none;
          stroke: var(--fr-accent);
          stroke-linejoin: round;
        }
        .ahead {
          stroke-width: 1.25px;
          stroke-dasharray: 3 3;
        }
        .past {
          stroke-width: 3px;
        }
        .holds {
          fill: var(--fr-stick);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .tips {
          fill: var(--fr-gap);
          stroke: var(--fr-slip);
          stroke-width: 2.5px;
        }
        .angle {
          fill: currentColor;
          font-size: 12px;
          font-variant-numeric: tabular-nums;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 4px;
          stroke-linejoin: round;
        }
        .start {
          fill: var(--fr-gap);
          stroke: var(--fr-accent);
          stroke-width: 2px;
        }
        .now {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}

export function StopOrTurn() {
  const id = useId()
  const [torque, setTorque] = useState(4.9)
  const [angle, setAngle] = useState<number>(starts.rest.angle)
  const [p, setP] = useState<number>(starts.rest.p)
  const states = useMemo(
    () => follow({ theta: angle * DEG, p }, torque),
    [angle, p, torque]
  )
  const fate = useMemo(
    () => fateOf({ theta: angle * DEG, p }, torque),
    [angle, p, torque]
  )
  const { step, reset, controls } = usePlayback(COUNT, STEP)
  const now = states[step]!
  const speed = rates(now).theta
  const theta = wrapAngle(now.theta)
  const chosen = (Object.keys(starts) as Start[]).find(
    (name) => starts[name].angle === angle && starts[name].p === p
  )
  const place = (nextAngle: number, nextP: number) => {
    setAngle(nextAngle)
    setP(nextP)
    reset()
  }
  const verdict = verdictOf(fate)
  const balanced = balanceAngles(torque) !== null
  return (
    <FrictionFigure label="토크가 일정한 joint 실습">
      <RangeField
        id={`${id}-torque`}
        label="모터의 토크"
        value={torque}
        min={0}
        max={10.5}
        step={0.1}
        display={`${fmt(torque, 1)} N·m`}
        onChange={(next) => {
          setTorque(next)
          reset()
        }}
      />
      <Choices
        label="시작"
        value={chosen ?? null}
        options={(Object.keys(starts) as Start[]).map((value) => ({
          value,
          label: starts[value].label,
        }))}
        onChange={(name) => place(starts[name].angle, starts[name].p)}
      />
      <div className="layout">
        <div>
          <AxisNote />
          <StartMap
            torque={torque}
            states={states}
            step={step}
            label={`멈추는 출발점의 지도. 토크 ${fmt(torque, 1)} N·m, ${fmt(step * STEP)}초에 각도 ${minus(fmtDeg(theta))}, 운동량 ${minus(fmt(now.p))}입니다. ${verdict}`}
            onPick={place}
          />
          <Legend
            items={[
              { tone: "stick", label: "여기에서 출발하면 멈춤" },
              { tone: "accent", label: "이번에 지나는 길", shape: "line" },
            ]}
          />
          <PointLegend
            items={[
              { tone: "tangent", label: "지금" },
              ...(balanced
                ? [{ tone: "stick" as const, label: "안정한 평형점" }]
                : []),
            ]}
          />
          <PointLegend
            ring
            items={[
              { tone: "accent", label: "출발점" },
              ...(balanced ? [{ tone: "slip" as const, label: "안장점" }] : []),
            ]}
          />
          <Playback>{controls}</Playback>
        </div>
        <div>
          <Verdict tone={fate.turns ? "slip" : "stick"}>{verdict}</Verdict>
          <div className="readout">
            <svg viewBox="0 0 104 104" aria-hidden="true">
              <PendulumShape
                joint={[52, 52]}
                reach={40}
                theta={theta}
                bob={7}
                rod={4.5}
              />
              <TorqueArc center={[52, 52]} torque={torque} radius={17} />
            </svg>
            <Values
              items={[
                ["시각", `${fmt(step * STEP)}초`],
                ["각도", minus(fmtDeg(theta))],
                ["운동량", minus(fmt(now.p))],
                ["에너지", `${fmt(hamiltonian(now))} J`],
              ]}
            />
          </div>
          <Values
            items={[
              ["모터가 넣는 일률", `${minus(fmt(torque * speed, 1))} W`],
              [
                "마찰이 빼앗는 일률",
                `${fmt(JOINT_FRICTION * speed ** 2, 1)} W`,
              ],
            ]}
          />
          <RangeField
            id={`${id}-angle`}
            label="시작 각도"
            value={angle}
            min={-179}
            max={179}
            step={1}
            display={minus(`${angle}°`)}
            onChange={(next) => place(next, p)}
          />
          <RangeField
            id={`${id}-p`}
            label="시작 운동량"
            value={p}
            min={LOW}
            max={HIGH}
            step={0.1}
            display={minus(fmt(p, 1))}
            onChange={(next) => place(angle, next)}
          />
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
        .readout {
          display: grid;
          grid-template-columns: 6.5rem minmax(0, 1fr);
          align-items: center;
          gap: 1rem;
        }
        .readout svg {
          display: block;
          width: 100%;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
            align-items: center;
            column-gap: 1.5rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
