"use client"

/**
 * One pendulum without friction, let go at 90 degrees and computed with three methods
 * (hamiltonian.ts). The reader changes the method and the time step and watches how high
 * the pendulum climbs and what its energy does.
 */

import { useId, useMemo, useState } from "react"

import {
  borderEnergy,
  explicitEuler,
  rungeKutta4,
  semiImplicitEuler,
  simulate,
  type Run,
  type Step,
} from "@workspace/kinematics/hamiltonian"

import {
  FrictionFigure,
  Legend,
  Playback,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
  fmtDeg,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { PendulumShape, bobAt } from "./pendulum-shape"
import { PointLegend } from "./point-legend"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const methods = {
  explicit: { label: "명시적 오일러", step: explicitEuler },
  semi: { label: "반암시적 오일러", step: semiImplicitEuler },
  rk4: { label: "RK4", step: rungeKutta4 },
} satisfies Record<string, { label: string; step: Step }>
type Method = keyof typeof methods

const DURATION = 20
const START = { theta: Math.PI / 2, p: 0 }
const minus = (text: string) => text.replace("-", "−")
const signed = (value: number) => {
  const digits = Math.abs(value) < 0.01 ? 4 : 2
  return `${value > 0 ? "+" : ""}${minus(fmt(value, digits))} J`
}

const JOINT = [214, 112] as const
const REACH = 84

function Pendulum({ run, step }: { run: Run; step: number }) {
  const now = run.samples[step]!
  const turned = run.samples
    .slice(1, step + 1)
    .filter((sample, i) => run.samples[i]!.p * sample.p < 0).length
  const readings = [
    ["시각", `${fmt(now.t)}초`],
    ["각도", minus(fmtDeg(now.theta))],
    ["각속도", minus(`${fmt(now.p)} rad/s`)],
    ["에너지", `${fmt(now.energy)} J`],
  ]
  return (
    <svg
      viewBox="0 0 320 216"
      role="img"
      aria-label={`90°에서 놓은 진자. ${fmt(now.t)}초에 각도는 ${minus(fmtDeg(now.theta))}, 에너지는 ${fmt(now.energy)} J입니다. 지금까지 ${turned}번 방향을 바꾸었습니다.`}
    >
      <circle className="way" {...svgCircle(JOINT, REACH)} />
      <line className="height" {...svgLine([112, JOINT[1]], [316, JOINT[1]])} />
      <text className="name" x={JOINT[0]} y="14" textAnchor="middle">
        맨 위
      </text>
      {run.turns.slice(0, turned).map((turn, i) => (
        <circle
          key={i}
          className="turn"
          {...svgCircle(bobAt(JOINT, REACH, turn), 5)}
        />
      ))}
      <PendulumShape joint={JOINT} reach={REACH} theta={now.theta} />
      {readings.map(([name, value], i) => (
        <g key={name}>
          <text className="name" x="0" y={24 + 47 * i}>
            {name}
          </text>
          <text className="value" x="0" y={43 + 47 * i}>
            {value}
          </text>
        </g>
      ))}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.75rem auto 0;
        }
        text {
          fill: currentColor;
          font-variant-numeric: tabular-nums;
        }
        .name {
          fill: var(--fr-muted);
          font-size: 12.5px;
        }
        .value {
          font-size: 15px;
          font-weight: 600;
        }
        .way {
          fill: none;
          stroke: color-mix(in srgb, currentColor 18%, transparent);
          stroke-width: 1.5px;
        }
        .height {
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
          stroke-dasharray: 5 5;
        }
        .turn {
          fill: var(--fr-gap);
          stroke: var(--fr-tangent);
          stroke-width: 2.5px;
        }
      `}</style>
    </svg>
  )
}

function EnergyPlot({
  run,
  step,
  method,
}: {
  run: Run
  step: number
  method: Method
}) {
  const x = (seconds: number) => 40 + (276 * seconds) / DURATION
  const y = (joules: number) => 130 - 8.4 * (joules - 8)
  const border = borderEnergy()
  const every = Math.max(1, Math.round(0.04 / run.samples[1]!.t))
  const points = (samples: Run["samples"]) =>
    svgPoints(
      samples
        .filter((_, i) => i % every === 0 || i === samples.length - 1)
        .map(({ t, energy }) => [x(t), y(energy)])
    )
  const now = run.samples[step]!
  const end = run.samples.at(-1)!
  const start = run.samples[0]!.energy
  return (
    <svg
      viewBox="0 0 320 152"
      role="img"
      aria-label={`${methods[method].label} 방법으로 계산한 에너지. ${fmt(start)} J에서 시작해 ${fmt(end.t)}초에 ${fmt(end.energy)} J입니다. 맨 위에 서려면 ${fmt(border)} J이 필요합니다.`}
    >
      <text className="title" x="0" y="12">
        에너지 (J)
      </text>
      {[10, 15, border].map((joules) => (
        <g key={joules}>
          <line
            className={joules === border ? "border" : "grid"}
            {...svgLine([x(0), y(joules)], [x(DURATION), y(joules)])}
          />
          <text
            className="tick"
            x="34"
            y={svgNum(y(joules) + 4)}
            textAnchor="end"
          >
            {joules === border ? fmt(joules) : joules}
          </text>
        </g>
      ))}
      {[0, 5, 10, 15, 20].map((seconds) => (
        <text
          key={seconds}
          className="tick"
          x={x(seconds)}
          y="148"
          textAnchor={seconds === 20 ? "end" : "middle"}
        >
          {seconds === 20 ? "20초" : seconds}
        </text>
      ))}
      <polyline className={`later ${method}`} points={points(run.samples)} />
      <polyline
        className={method}
        points={points(run.samples.slice(0, step + 1))}
      />
      {run.over && (
        <circle
          className={`end ${method}`}
          {...svgCircle([x(end.t), y(end.energy)], 5)}
        />
      )}
      <circle
        className={`now ${method}`}
        {...svgCircle([x(now.t), y(now.energy)], 5)}
      />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.25rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 12.5px;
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
        .border {
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
          stroke-dasharray: 6 4;
        }
        .explicit {
          --line: var(--fr-slip);
        }
        .semi {
          --line: var(--fr-cone);
        }
        .rk4 {
          --line: var(--fr-accent);
        }
        polyline {
          fill: none;
          stroke: var(--line);
          stroke-linejoin: round;
          stroke-width: 2.5px;
        }
        .later {
          stroke: color-mix(in srgb, var(--line) 45%, transparent);
          stroke-width: 1.5px;
        }
        .now {
          fill: var(--line);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .end {
          fill: var(--fr-gap);
          stroke: var(--line);
          stroke-width: 2.5px;
        }
      `}</style>
    </svg>
  )
}

export function IntegratorLab() {
  const id = useId()
  const [method, setMethod] = useState<Method>("explicit")
  const [h, setH] = useState(0.04)
  const run = useMemo(
    () => simulate(methods[method].step, START, h, DURATION),
    [method, h]
  )
  const { step, reset, controls } = usePlayback(run.samples.length - 1, h)
  const end = run.samples.at(-1)!
  const start = run.samples[0]!
  return (
    <FrictionFigure label="계산 방법에 따른 진자의 에너지 실습">
      <RadioChoices
        name={`${id}-method`}
        label="계산 방법"
        value={method}
        options={(Object.keys(methods) as Method[]).map((value) => ({
          value,
          label: methods[value].label,
        }))}
        onChange={(next) => {
          setMethod(next)
          reset()
        }}
      />
      <RangeField
        id={`${id}-h`}
        label="계산 간격"
        value={h}
        min={0.01}
        max={0.04}
        step={0.01}
        display={`${fmt(h)}초`}
        onChange={(next) => {
          setH(next)
          reset()
        }}
      />
      <div className="layout">
        <div>
          <Pendulum run={run} step={step} />
          <Playback>{controls}</Playback>
          <PointLegend
            ring
            items={[
              { tone: "muted", label: "놓은 높이", shape: "dash" },
              { tone: "tangent", label: "방향을 바꾼 곳" },
            ]}
          />
        </div>
        <div>
          <Verdict tone={run.over ? "slip" : "stick"}>
            {run.over
              ? `${fmt(end.t)}초에 맨 위를 넘어갑니다.`
              : `${DURATION}초 동안 맨 위를 넘지 않습니다.`}
          </Verdict>
          <EnergyPlot run={run} step={step} method={method} />
          <Legend
            items={[
              {
                tone: "muted",
                label: "맨 위에 서는 데 필요한 에너지",
                shape: "dash",
              },
            ]}
          />
          <Values
            items={[
              ["가장 낮은 에너지", `${fmt(run.lowest)} J`],
              ["가장 높은 에너지", `${fmt(run.highest)} J`],
              [
                `${fmt(end.t)}초 뒤 늘어난 에너지`,
                signed(end.energy - start.energy),
              ],
            ]}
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
