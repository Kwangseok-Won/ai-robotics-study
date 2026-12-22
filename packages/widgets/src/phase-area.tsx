"use client"

/**
 * A whole patch of starting states on the map of angle and momentum (hamiltonian.ts).
 * The reader moves all of them at once and compares the area of the patch with its
 * width: the real motion only bends the patch, some programs blow it up.
 */

import { useId, useMemo, useState } from "react"

import {
  borderEnergy,
  enclosedArea,
  energyContour,
  explicitEuler,
  movePatch,
  patchEdge,
  semiImplicitEuler,
  spread,
  trueMotion,
  type PhaseState,
  type Step,
} from "@workspace/kinematics/hamiltonian"

import {
  FrictionFigure,
  Playback,
  RadioChoices,
  Values,
  Verdict,
  fmt,
  fmtDeg,
  svgId,
  type Tone,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { PendulumShape } from "./pendulum-shape"
import { AxisNote, MAP, PhaseAxes, SIZE, onMap } from "./phase-map"
import { PointLegend } from "./point-legend"
import { svgCircle, svgPoints } from "./svg-number"

const rules = {
  motion: {
    label: "실제 운동",
    tone: "accent",
    step: trueMotion,
    friction: 0,
  },
  semi: {
    label: "반암시적 오일러",
    tone: "stick",
    step: semiImplicitEuler,
    friction: 0,
  },
  explicit: {
    label: "명시적 오일러",
    tone: "slip",
    step: explicitEuler,
    friction: 0,
  },
  friction: {
    label: "마찰이 있는 실제 운동",
    tone: "force",
    step: trueMotion,
    friction: 0.5,
  },
} satisfies Record<
  string,
  { label: string; tone: Tone; step: Step; friction: number }
>
type Rule = keyof typeof rules

const STEP = 0.04
const COUNT = 100
/** 60 +- 30 degrees and -1 to 1 kg m^2/s. */
const MIDDLE = { theta: Math.PI / 3, p: 0 }
const HALF = { theta: Math.PI / 6, p: 1 }
const EDGE = patchEdge(MIDDLE, HALF, 90)
/** Nine states inside the patch, for the dots and the small pendulums. */
const INSIDE: PhaseState[] = [-0.7, 0, 0.7].flatMap((p) =>
  [-0.7, 0, 0.7].map((theta) => ({
    theta: MIDDLE.theta + theta * HALF.theta,
    p: MIDDLE.p + p * HALF.p,
  }))
)
const border = energyContour(borderEnergy())
const outline = (states: PhaseState[]) => svgPoints(states.map(onMap))

function PatchMap({
  rule,
  frames,
  dots,
  label,
}: {
  rule: Rule
  /** The patch now and at every full second. */
  frames: { now: PhaseState[]; later: PhaseState[][] }
  dots: PhaseState[]
  label: string
}) {
  const clip = svgId(useId(), "patch")
  return (
    <svg
      viewBox={SIZE}
      role="img"
      aria-label={label}
      className={rules[rule].tone}
    >
      <clipPath id={clip}>
        <rect {...MAP} />
      </clipPath>
      <rect className="frame" {...MAP} />
      <g clipPath={`url(#${clip})`}>
        {border.map((line, i) => (
          <polyline key={i} className="border" points={outline(line)} />
        ))}
        {frames.later.map((states, i) => (
          <polygon key={i} className="later" points={outline(states)} />
        ))}
        <polygon className="start" points={outline(EDGE)} />
        <polygon className="now" points={outline(frames.now)} />
        {dots.map((state, i) => (
          <circle key={i} className="dot" {...svgCircle(onMap(state), 3)} />
        ))}
        <polygon className="edge" points={outline(frames.now)} />
      </g>
      <PhaseAxes />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0.5rem auto 0;
          --patch: var(--fr-accent);
        }
        svg.slip {
          --patch: var(--fr-slip);
        }
        svg.stick {
          --patch: var(--fr-stick);
        }
        svg.force {
          --patch: var(--fr-force);
        }
        .frame {
          fill: var(--fr-gap);
          stroke: color-mix(in srgb, currentColor 22%, transparent);
        }
        .border {
          fill: none;
          stroke: color-mix(in srgb, currentColor 45%, transparent);
          stroke-width: 1.5px;
        }
        .start {
          fill: none;
          stroke: var(--fr-weight);
          stroke-width: 1.75px;
          stroke-dasharray: 5 4;
        }
        .later {
          fill: none;
          stroke: color-mix(in srgb, var(--patch) 45%, transparent);
          stroke-width: 1px;
        }
        .now {
          fill: color-mix(in srgb, var(--patch) 28%, transparent);
        }
        .edge {
          fill: none;
          stroke: var(--patch);
          stroke-width: 2px;
          stroke-linejoin: round;
        }
        .dot {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 1px;
        }
      `}</style>
    </svg>
  )
}

export function PhaseArea() {
  const id = useId()
  const [rule, setRule] = useState<Rule>("motion")
  const { frames, inside } = useMemo(() => {
    const { step, friction } = rules[rule]
    return {
      frames: movePatch(EDGE, step, STEP, COUNT, friction),
      inside: movePatch(INSIDE, step, STEP, COUNT, friction),
    }
  }, [rule])
  const { step, reset, controls } = usePlayback(COUNT, STEP)
  const now = frames[step]!
  const ratio = (states: PhaseState[]) =>
    fmt(enclosedArea(states) / enclosedArea(EDGE))
  const width = spread(now)
  const end = ratio(frames[COUNT]!)
  const time = `${fmt(step * STEP)}초`
  return (
    <FrictionFigure label="시작 상태 뭉치의 넓이 실습">
      <RadioChoices
        name={`${id}-rule`}
        label="움직임"
        value={rule}
        options={(Object.keys(rules) as Rule[]).map((value) => ({
          value,
          label: rules[value].label,
        }))}
        onChange={(next) => {
          setRule(next)
          reset()
        }}
      />
      <div className="layout">
        <div>
          <AxisNote />
          <PatchMap
            rule={rule}
            frames={{
              now,
              later: [25, 50, 75, 100].map((i) => frames[i]!),
            }}
            dots={inside[step]!}
            label={`각도와 운동량의 지도 위에 놓인 시작 상태 한 뭉치. ${time}에 넓이는 처음의 ${ratio(now)}배, 각도의 폭은 ${fmtDeg(width.theta)}, 운동량의 폭은 ${fmt(width.p)}입니다.`}
          />
          <PointLegend
            items={[
              { tone: "weight", label: "시작할 때의 뭉치", shape: "dash" },
              {
                tone: rules[rule].tone,
                label: "1, 2, 3, 4초의 뭉치",
                shape: "line",
              },
              { tone: "tangent", label: "뭉치 안의 진자 9개" },
            ]}
          />
          <Playback>{controls}</Playback>
        </div>
        <div>
          <Verdict tone={rule === "explicit" ? "slip" : "neutral"}>
            {`${COUNT * STEP}초 뒤 넓이는 처음의 ${end}배입니다.`}
          </Verdict>
          <div className="readout">
            <svg viewBox="0 0 92 92" aria-hidden="true">
              {inside[step]!.map((state, i) => (
                <PendulumShape
                  key={i}
                  joint={[46, 46]}
                  reach={36}
                  theta={state.theta}
                  bob={4.5}
                  rod={1.5}
                />
              ))}
            </svg>
            <Values
              items={[
                ["시각", time],
                ["넓이", `처음의 ${ratio(now)}배`],
                ["각도의 폭", fmtDeg(width.theta)],
                ["운동량의 폭", fmt(width.p)],
              ]}
            />
          </div>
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
        }
      `}</style>
    </FrictionFigure>
  )
}
