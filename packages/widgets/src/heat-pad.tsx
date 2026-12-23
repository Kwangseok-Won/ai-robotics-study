"use client"

/**
 * A thermal pad between a motor at 80 C and the housing. The reader changes the
 * thickness and sees the time at which the far side reaches 50 C grow with the square
 * of the thickness, and the profile end as a straight line when the far side is held.
 */

import { useId, useMemo, useState } from "react"

import {
  PAD,
  PAD_FRAMES,
  padCrossing,
  padRun,
  type FarSide,
  type PadRun,
} from "@workspace/kinematics/heat-and-waves"

import {
  Choices,
  FrictionFigure,
  Playback,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
  svgId,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { svgLine, svgNum, svgPoints } from "./svg-number"

const PRESETS = ["1", "2", "3"] as const
const SIDES: { value: FarSide; label: string }[] = [
  { value: "insulated", label: "막힌 끝" },
  { value: "housing", label: "하우징 25 °C" },
]
/** Frames whose profiles stay in the picture as thin lines. */
const GHOSTS = [4, 20, 40, 80, 160]

/** Both plots share the left and right edge. */
const X0 = 42
const X1 = 326
/** Top (80 C) and bottom (25 C) of the two plots. */
const A_TOP = 26
const B_TOP = 196
const TALL = 96
const height = (top: number, celsius: number) =>
  top + (TALL * (PAD.hot - celsius)) / (PAD.hot - PAD.start)

let reference: number | undefined
/** Seconds until the far side of a pad of 1 mm reaches 50 C. */
const oneMillimetre = () => (reference ??= padCrossing(1, "insulated"))

function Axis({ top, levels }: { top: number; levels: number[] }) {
  return (
    <g>
      {levels.map((celsius) => (
        <g key={celsius}>
          <line
            className={celsius === PAD.mark ? "mark" : "grid"}
            {...svgLine([X0, height(top, celsius)], [X1, height(top, celsius)])}
          />
          <text
            x={X0 - 5}
            y={svgNum(height(top, celsius) + 4)}
            textAnchor="end"
          >
            {celsius}
          </text>
        </g>
      ))}
      <style jsx>{`
        text {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .mark {
          stroke: var(--fr-muted);
          stroke-width: 1px;
          stroke-dasharray: 5 4;
        }
      `}</style>
    </g>
  )
}

function Picture({
  run,
  step,
  far,
  thickness,
  crossing,
  label,
}: {
  run: PadRun
  step: number
  far: FarSide
  thickness: number
  crossing: number
  label: string
}) {
  const id = useId()
  const last = run.profiles[0]!.length - 1
  const across = (node: number) => X0 + ((X1 - X0) * node) / last
  const profile = (frame: number) =>
    svgPoints(
      Array.from(run.profiles[frame]!, (celsius, node) => [
        across(node),
        height(A_TOP, celsius),
      ])
    )
  const end = run.seconds[PAD_FRAMES]!
  const when = (seconds: number) => X0 + ((X1 - X0) * seconds) / end
  const watched = run.profiles.map((row) => row[run.watched]!)
  const now = [when(run.seconds[step]!), height(B_TOP, watched[step]!)] as const
  const insulated = far === "insulated"
  const levels = insulated ? [25, 50, 80] : [25, 52.5, 80]
  return (
    <svg viewBox="0 0 340 322" role="img" aria-label={label}>
      <defs>
        <pattern
          id={svgId(id, "closed")}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
        >
          <path className="hatch" d="M0 5L5 0" />
        </pattern>
      </defs>

      <text className="title" x="0" y="12">
        패드 속의 온도 (°C)
      </text>
      <Axis top={A_TOP} levels={[25, 50, 80]} />
      {GHOSTS.map((frame) => (
        <polyline key={frame} className="ghost" points={profile(frame)} />
      ))}
      <polyline className="curve" points={profile(step)} />
      <line
        className="hot"
        {...svgLine([X0, A_TOP - 4], [X0, A_TOP + TALL + 4])}
      />
      {insulated ? (
        <rect
          x={X1}
          y={A_TOP - 4}
          width="7"
          height={TALL + 8}
          fill={`url(#${svgId(id, "closed")})`}
        />
      ) : (
        <line
          className="cold"
          {...svgLine([X1, A_TOP - 4], [X1, A_TOP + TALL + 4])}
        />
      )}
      <circle
        className="watch"
        cx={svgNum(across(run.watched))}
        cy={svgNum(height(A_TOP, run.profiles[step]![run.watched]!))}
        r="4"
      />
      <text x={X0} y={A_TOP + TALL + 20}>
        모터 쪽 면 80 °C
      </text>
      <text x={X1 + 7} y={A_TOP + TALL + 20} textAnchor="end">
        하우징 쪽 면, {fmt(thickness, 1)} mm
      </text>

      <text className="title" x="0" y={B_TOP - 14}>
        {insulated ? "하우징 쪽 면의 온도 (°C)" : "패드 가운데의 온도 (°C)"}
      </text>
      <Axis top={B_TOP} levels={levels} />
      <polyline
        className="ghost"
        points={svgPoints(
          watched.map((celsius, frame) => [
            when(run.seconds[frame]!),
            height(B_TOP, celsius),
          ])
        )}
      />
      <polyline
        className="curve"
        points={svgPoints(
          watched
            .slice(0, step + 1)
            .map((celsius, frame) => [
              when(run.seconds[frame]!),
              height(B_TOP, celsius),
            ])
        )}
      />
      {insulated && (
        <g>
          <line
            className="drop"
            {...svgLine(
              [when(crossing), height(B_TOP, PAD.mark)],
              [when(crossing), B_TOP + TALL]
            )}
          />
          <circle
            className="cross"
            cx={svgNum(when(crossing))}
            cy={svgNum(height(B_TOP, PAD.mark))}
            r="4"
          />
          <text
            className="strong"
            x={svgNum(when(crossing) + 7)}
            y={svgNum(height(B_TOP, PAD.mark) + 16)}
          >
            {fmt(crossing, 2)} s
          </text>
        </g>
      )}
      <circle className="watch" cx={svgNum(now[0])} cy={svgNum(now[1])} r="4" />
      {[0, 0.25, 0.5, 0.75, 1].map((share) => (
        <text
          key={share}
          x={svgNum(X0 + (X1 - X0) * share)}
          y={B_TOP + TALL + 16}
          textAnchor={share === 1 ? "end" : share === 0 ? "start" : "middle"}
        >
          {share === 0 ? "0" : fmt(end * share, 1)}
          {share === 1 ? " s" : ""}
        </text>
      ))}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0.5rem auto 0;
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
        .strong {
          fill: currentColor;
          font-weight: 600;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
        polyline {
          fill: none;
          stroke-linejoin: round;
        }
        .ghost {
          stroke: color-mix(in srgb, var(--fr-tangent) 45%, transparent);
          stroke-width: 1px;
        }
        .curve {
          stroke: var(--fr-tangent);
          stroke-width: 2.5px;
        }
        .hot {
          stroke: var(--fr-slip);
          stroke-width: 4px;
        }
        .cold {
          stroke: var(--fr-normal);
          stroke-width: 4px;
        }
        .hatch {
          stroke: var(--fr-muted);
          stroke-width: 1px;
        }
        .watch {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .drop {
          stroke: var(--fr-accent);
          stroke-width: 1.5px;
        }
        .cross {
          fill: var(--fr-gap);
          stroke: var(--fr-accent);
          stroke-width: 2.5px;
        }
      `}</style>
    </svg>
  )
}

export function HeatPad() {
  const id = useId()
  const [thickness, setThickness] = useState(1)
  const [far, setFar] = useState<FarSide>("insulated")
  const run = useMemo(() => padRun(thickness, far), [thickness, far])
  const crossing = useMemo(
    () => padCrossing(thickness, "insulated"),
    [thickness]
  )
  const { step, controls } = usePlayback(PAD_FRAMES, 0.05)
  const insulated = far === "insulated"
  const ratio = crossing / oneMillimetre()
  const here = run.profiles[step]![run.watched]!
  const final = run.profiles[PAD_FRAMES]![run.watched]!
  const verdict = insulated
    ? `하우징 쪽 면은 ${fmt(crossing, 2)}\u00a0s에 50\u00a0°C가 됩니다. 1\u00a0mm 패드의 ${fmt(ratio, 2)}배입니다.`
    : `하우징 쪽 면은 25\u00a0°C에 묶여 있습니다. 온도는 직선에 다가가고, 가운데는 ${fmt(run.seconds[PAD_FRAMES]!, 1)}\u00a0s에 ${fmt(final, 1)}\u00a0°C입니다.`
  return (
    <FrictionFigure label="열 패드의 두께와 열이 건너가는 시간 실습">
      <RangeField
        id={`${id}-thickness`}
        label="패드 두께"
        value={thickness}
        min={0.5}
        max={3}
        step={0.5}
        display={`${fmt(thickness, 1)} mm`}
        onChange={setThickness}
      />
      <Choices
        label="두께"
        value={PRESETS.find((p) => Number(p) === thickness) ?? null}
        options={PRESETS.map((value) => ({ value, label: `${value} mm` }))}
        onChange={(value) => setThickness(Number(value))}
      />
      <RadioChoices
        name={`${id}-far`}
        label="하우징 쪽 면"
        value={far}
        options={SIDES}
        onChange={setFar}
      />
      <div className="verdict" aria-live="polite">
        <Verdict tone="neutral">{verdict}</Verdict>
      </div>
      <div className="layout">
        <div>
          <Picture
            run={run}
            step={step}
            far={far}
            thickness={thickness}
            crossing={crossing}
            label={`두께 ${fmt(thickness, 1)} mm인 패드 속의 온도와 ${insulated ? "하우징 쪽 면" : "가운데"}의 온도가 시간에 따라 변하는 그래프. ${fmt(run.seconds[step]!, 2)} s에 ${fmt(here, 1)} °C입니다. ${verdict}`}
          />
          <Playback>{controls}</Playback>
        </div>
        <Values
          items={[
            ["시간", `${fmt(run.seconds[step]!, 2)} s`],
            [
              insulated ? "하우징 쪽 면의 온도" : "가운데의 온도",
              `${fmt(here, 1)} °C`,
            ],
            ...(insulated
              ? ([
                  ["50 °C가 되는 시각", `${fmt(crossing, 2)} s`],
                  ["1 mm 패드와 견주면", `${fmt(ratio, 2)}배`],
                ] as const)
              : ([
                  [
                    "직선이 되었을 때 가운데",
                    `${fmt((PAD.hot + PAD.start) / 2, 1)} °C`,
                  ],
                ] as const)),
            ["계산의 칸과 시간 간격", "0.05 mm · 6.25 ms"],
          ]}
        />
      </div>
      <style jsx>{`
        /* Room for two lines on a phone, so that the picture does not move. */
        .verdict {
          min-height: 3.9rem;
          margin-top: 0.5rem;
        }
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        @container (min-width: 640px) {
          .verdict {
            min-height: 0;
          }
          .layout {
            grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
