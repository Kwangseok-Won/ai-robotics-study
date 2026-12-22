"use client"

/**
 * The energy of the pendulum as a map over its angle and its momentum (hamiltonian.ts).
 * The reader puts the pendulum anywhere on the map and sees that the real motion follows
 * one line of equal energy, while the steps of a program may leave it.
 */

import { useId, useMemo, useState, type MouseEvent } from "react"

import {
  borderEnergy,
  energyContour,
  energyGradient,
  explicitEuler,
  hamiltonian,
  period,
  rates,
  semiImplicitEuler,
  simulate,
  swingAngle,
  trueMotion,
  type PhaseState,
  type Run,
} from "@workspace/kinematics/hamiltonian"

import {
  Choices,
  DEG,
  FrictionFigure,
  Playback,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  arrow,
  fmt,
  fmtDeg,
  svgId,
  svgPointer,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { PendulumShape } from "./pendulum-shape"
import {
  AxisNote,
  CENTER,
  HEIGHT,
  MAP,
  PhaseAxes,
  SIZE,
  WIDTH,
  minus,
  onMap,
} from "./phase-map"
import { PointLegend } from "./point-legend"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

const rules = {
  motion: "실제 운동",
  explicit: "명시적 오일러",
  semi: "반암시적 오일러",
} as const
type Rule = keyof typeof rules

const starts = {
  release: { label: "90°에서 놓기", angle: 90, p: 0 },
  weak: { label: "아래에서 6.2로 밀기", angle: 0, p: 6.2 },
  strong: { label: "아래에서 6.3으로 밀기", angle: 0, p: 6.3 },
} as const
type Start = keyof typeof starts

/** Large enough that one step can be seen on the map. */
const STEP = 0.1
const DURATION = 8
/** Energies of the lines on the map, from the outside to the inside. */
const levels = [27, borderEnergy(), 13, 7, 2]
const lines = levels.map((energy) => energyContour(energy))

/** The largest momentum on the map. */
const TOP = 8

/** The largest starting momentum, in steps of 0.1, whose path stays on the map (ml^2 = 1). */
const strongest = (degrees: number) =>
  Math.floor(
    10 * Math.sqrt(TOP ** 2 - 2 * hamiltonian({ theta: degrees * DEG, p: 0 }))
  ) / 10

/** The same angle between -180 and 180 degrees. */
const wrap = (theta: number) =>
  theta - 2 * Math.PI * Math.floor((theta + Math.PI) / (2 * Math.PI))

function moves(rule: Rule, start: PhaseState): { run: Run; h: number } {
  if (rule !== "motion")
    return {
      run: simulate(
        rule === "explicit" ? explicitEuler : semiImplicitEuler,
        start,
        STEP,
        DURATION
      ),
      h: STEP,
    }
  const time = Math.min(12, period(hamiltonian(start)))
  const count = Math.round(time / 0.04)
  const samples = [start]
  for (let i = 0; i < count; i++)
    samples.push(trueMotion(samples[i]!, time / count))
  const energy = hamiltonian(start)
  return {
    run: {
      samples: samples.map((sample, i) => ({
        ...sample,
        t: (i * time) / count,
        energy: hamiltonian(sample),
      })),
      turns: [],
      over: false,
      lowest: energy,
      highest: energy,
    },
    h: time / count,
  }
}

/** The semi-implicit method moves twice per step: first the momentum, then the angle. */
const corners = (states: PhaseState[]): PhaseState[] =>
  states.flatMap((state, i) =>
    i === 0 ? [state] : [{ theta: states[i - 1]!.theta, p: state.p }, state]
  )

/** Splits a path where it leaves the map on one side and comes back on the other. */
function pieces(states: PhaseState[]): PhaseState[][] {
  const result: PhaseState[][] = [[]]
  states.forEach(({ theta, p }, i) => {
    const state = { theta: wrap(theta), p }
    const before = result.at(-1)!.at(-1)
    if (i > 0 && Math.abs(state.theta - before!.theta) > Math.PI)
      result.push([])
    result.at(-1)!.push(state)
  })
  return result
}

function EnergyMap({
  rule,
  run,
  step,
  label,
  onPick,
}: {
  rule: Rule
  run: Run
  step: number
  label: string
  onPick: (state: PhaseState) => void
}) {
  const clip = svgId(useId(), "map")
  const first = run.samples[0]!
  const past = run.samples.slice(0, step + 1)
  const sample = run.samples[step]!
  const now = { theta: wrap(sample.theta), p: sample.p }
  const here = onMap(now)
  const slope = energyGradient(now)
  const motion = rates(now)
  const point = (x: number, y: number) => {
    const length = Math.hypot(x, y)
    return length < 1e-6
      ? null
      : arrow(
          here,
          [here[0] + (30 * x) / length, here[1] + (30 * y) / length],
          9
        )
  }
  // The steepest way up depends on the scales of the axes: this one holds for the drawn map.
  const arrows = [
    ["uphill", point(slope.theta / WIDTH, -slope.p / HEIGHT)],
    ["motion", point(motion.theta * WIDTH, -motion.p * HEIGHT)],
  ] as const
  const pick = (event: MouseEvent<SVGSVGElement>) => {
    const at = svgPointer(event.currentTarget, event.clientX, event.clientY)
    if (!at) return
    const degrees = Math.round((at[0] - CENTER[0]) / WIDTH / DEG)
    const p = Math.round((10 * (CENTER[1] - at[1])) / HEIGHT) / 10
    if (Math.abs(degrees) > 180 || Math.abs(p) > TOP) return
    onPick({ theta: Math.max(-179, Math.min(179, degrees)) * DEG, p })
  }
  return (
    <svg viewBox={SIZE} role="img" aria-label={label} onClick={pick}>
      <clipPath id={clip}>
        <rect {...MAP} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect className="ground" {...MAP} />
        {lines.map((line, i) => (
          <polygon
            key={levels[i]}
            className={`level level-${i}`}
            points={svgPoints(
              (line.length === 1
                ? line[0]!
                : [...line[0]!, ...[...line[1]!].reverse()]
              ).map(onMap)
            )}
          />
        ))}
        {energyContour(first.energy).map((line, i) => (
          <polyline
            key={i}
            className="start"
            points={svgPoints(line.map(onMap))}
          />
        ))}
        {pieces(rule === "semi" ? corners(past) : past).map((piece, i) => (
          <polyline
            key={i}
            className={rule}
            points={svgPoints(piece.map(onMap))}
          />
        ))}
        {rule !== "motion" &&
          past.map((state, i) => (
            <circle
              key={i}
              className={`dot ${rule}`}
              {...svgCircle(
                onMap({ theta: wrap(state.theta), p: state.p }),
                2.8
              )}
            />
          ))}
      </g>
      {levels.map((energy, i) => (
        <text
          key={energy}
          className="energy"
          x={CENTER[0]}
          y={svgNum(CENTER[1] + HEIGHT * Math.sqrt(2 * energy) + 4)}
          textAnchor="middle"
        >
          {i === 1 ? fmt(energy) : energy}
          {i === levels.length - 1 ? " J" : ""}
        </text>
      ))}
      <PhaseAxes />
      {arrows.map(
        ([name, shape]) =>
          shape && (
            <g key={name} className={name}>
              <line {...shape.line} />
              <polygon points={shape.head} />
            </g>
          )
      )}
      <circle className="now" {...svgCircle(here, 6.5)} />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0.5rem auto 0;
          cursor: crosshair;
        }
        .energy {
          fill: currentColor;
          font-size: 12px;
          font-variant-numeric: tabular-nums;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 4px;
          stroke-linejoin: round;
        }
        .ground {
          fill: color-mix(in srgb, var(--fr-heat-2) 52%, var(--fr-gap));
        }
        .level {
          stroke: color-mix(in srgb, currentColor 32%, transparent);
          stroke-width: 1px;
        }
        .level-0 {
          fill: color-mix(in srgb, var(--fr-heat-2) 42%, var(--fr-gap));
        }
        .level-1 {
          fill: color-mix(in srgb, var(--fr-heat-2) 32%, var(--fr-gap));
          stroke: currentColor;
          stroke-width: 2.5px;
        }
        .level-2 {
          fill: color-mix(in srgb, var(--fr-heat-2) 22%, var(--fr-gap));
        }
        .level-3 {
          fill: color-mix(in srgb, var(--fr-heat-2) 13%, var(--fr-gap));
        }
        .level-4 {
          fill: color-mix(in srgb, var(--fr-heat-2) 5%, var(--fr-gap));
        }
        polyline {
          fill: none;
          stroke-linejoin: round;
          stroke-width: 3px;
        }
        .start {
          stroke: var(--fr-accent);
          stroke-width: 1.75px;
          stroke-dasharray: 6 4;
        }
        polyline.motion {
          stroke: var(--fr-accent);
        }
        polyline.explicit {
          stroke: var(--fr-slip);
          stroke-width: 2px;
        }
        polyline.semi {
          stroke: var(--fr-stick);
          stroke-width: 2px;
        }
        .dot.explicit {
          fill: var(--fr-slip);
        }
        .dot.semi {
          fill: var(--fr-stick);
        }
        g.uphill {
          fill: var(--fr-force);
          stroke: var(--fr-force);
        }
        g.motion {
          fill: var(--fr-weight);
          stroke: var(--fr-weight);
        }
        g line {
          stroke-width: 3px;
        }
        g > polygon:not(.level) {
          stroke: none;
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

export function PhasePortrait() {
  const id = useId()
  const [rule, setRule] = useState<Rule>("motion")
  const [angle, setAngle] = useState<number>(starts.release.angle)
  const [p, setP] = useState<number>(starts.release.p)
  const { run, h } = useMemo(
    () => moves(rule, { theta: angle * DEG, p }),
    [rule, angle, p]
  )
  const { step, reset, controls } = usePlayback(run.samples.length - 1, h)
  const now = run.samples[step]!
  const start = run.samples[0]!
  const end = run.samples.at(-1)!
  const reach = swingAngle(start.energy)
  const time = period(start.energy)
  const chosen = (Object.keys(starts) as Start[]).find(
    (name) => starts[name].angle === angle && starts[name].p === p
  )
  const place = (nextAngle: number, nextP: number) => {
    const limit = strongest(nextAngle)
    setAngle(nextAngle)
    setP(Math.max(-limit, Math.min(limit, nextP)))
    reset()
  }
  const digits = Math.abs(start.energy - borderEnergy()) < 0.01 ? 4 : 2
  const energy = `${fmt(start.energy, digits)} J`
  const border = `${fmt(borderEnergy(), digits)} J`
  // The word joiner keeps the degree sign and its particle on one line.
  const verdict =
    rule === "motion"
      ? reach === null
        ? `${energy}은 ${border} 이상입니다. 진자가 맨 위를 넘어 돕니다.`
        : reach === 0
          ? `${energy}입니다. 진자가 맨 아래에 가만히 매달려 있습니다.`
          : `${energy}은 ${border}보다 작습니다. ${fmtDeg(reach)}\u2060까지 올라갔다가 되돌아옵니다.`
      : run.over
        ? `${fmt(end.t)}초에 맨 위를 넘어갑니다.`
        : `에너지가 ${fmt(run.lowest)} J과 ${fmt(run.highest)} J 사이에 머뭅니다.`
  return (
    <FrictionFigure label="진자의 에너지 지도 실습">
      <Choices
        label="시작"
        value={chosen ?? null}
        options={(Object.keys(starts) as Start[]).map((value) => ({
          value,
          label: starts[value].label,
        }))}
        onChange={(name) => place(starts[name].angle, starts[name].p)}
      />
      <RadioChoices
        name={`${id}-rule`}
        label="움직임"
        value={rule}
        options={(Object.keys(rules) as Rule[]).map((value) => ({
          value,
          label: rules[value],
        }))}
        onChange={(next) => {
          setRule(next)
          reset()
        }}
      />
      <div className="layout">
        <div>
          <AxisNote />
          <EnergyMap
            rule={rule}
            run={run}
            step={step}
            label={`진자의 에너지 지도. ${fmt(now.t)}초에 각도 ${minus(fmtDeg(now.theta))}, 운동량 ${minus(fmt(now.p))}, 에너지 ${fmt(now.energy)} J입니다. ${verdict}`}
            onPick={(state) => place(Math.round(state.theta / DEG), state.p)}
          />
          <PointLegend
            items={[
              { tone: "accent", label: "시작 에너지의 선", shape: "dash" },
              {
                tone: "force",
                label: "에너지가 가장 빨리 커지는 쪽",
                shape: "line",
              },
              { tone: "weight", label: "움직이는 쪽", shape: "line" },
              ...(rule === "motion"
                ? []
                : [
                    {
                      tone:
                        rule === "explicit"
                          ? ("slip" as const)
                          : ("stick" as const),
                      label: `${fmt(STEP, 1)}초마다의 상태`,
                    },
                  ]),
            ]}
          />
          <Playback>{controls}</Playback>
        </div>
        <div>
          <div className="message">
            <Verdict tone={run.over ? "slip" : "neutral"}>{verdict}</Verdict>
          </div>
          <div className="readout">
            <svg viewBox="0 0 92 92" aria-hidden="true">
              <PendulumShape
                joint={[46, 46]}
                reach={34}
                theta={now.theta}
                bob={7}
                rod={4.5}
              />
            </svg>
            <Values
              items={[
                ["시각", `${fmt(now.t)}초`],
                ["각도", minus(fmtDeg(now.theta))],
                ["운동량", minus(fmt(now.p))],
                ["에너지", `${fmt(now.energy)} J`],
              ]}
            />
          </div>
          {rule === "motion" && (
            <Values
              items={[
                [
                  reach === null ? "한 바퀴 도는 시간" : "한 번 오가는 시간",
                  reach === 0 ? "없음" : `${fmt(time)}초`,
                ],
              ]}
            />
          )}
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
            min={-strongest(angle)}
            max={strongest(angle)}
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
          grid-template-columns: 5.75rem minmax(0, 1fr);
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
          /* Room for two lines, so that the sliders below stay in place. */
          .message {
            display: grid;
            align-items: end;
            min-height: calc(2lh + 1.2rem);
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
