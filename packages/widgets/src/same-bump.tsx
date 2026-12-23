"use client"

/**
 * The same box of five cells under two rules. Both rules compute "left + right - 2 x me"
 * for every cell. The heat rule adds it to the value, the wave rule adds it to the speed
 * of the value. The reader plays 40 steps and sees one row melt and the other one travel.
 */

import { useId, useMemo, useState } from "react"

import {
  BOX,
  CELLS,
  PROBE,
  heatRows,
  rowFacts,
  waveRows,
  type WaveStart,
} from "@workspace/kinematics/heat-and-waves"

import {
  Choices,
  FrictionFigure,
  Playback,
  RadioChoices,
  Values,
  fmt,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { svgLine, svgNum, svgPoints } from "./svg-number"

const LAST = 40
const PRESETS = ["10", "20", "40"] as const
const STARTS: { value: WaveStart; label: string }[] = [
  { value: "rest", label: "멈춘 채 놓기" },
  { value: "push", label: "오른쪽으로 밀기" },
]

/** Left edge of cell i, and the height of the value 1, in SVG units. */
const WIDE = 2.5
const LEFT = 26
const edge = (i: number) => LEFT + WIDE * i
const ONE = 66
/** Baselines of the two rows. */
const HEAT = 96
const WAVE = 220

/** The row as stairs that stand on the baseline. */
function stairs(row: Float64Array, base: number): string {
  const points: [number, number][] = [[edge(0), base]]
  row.forEach((value, i) => {
    points.push(
      [edge(i), base - ONE * value],
      [edge(i + 1), base - ONE * value]
    )
  })
  points.push([edge(CELLS), base])
  return svgPoints(points)
}

/** The cells that hold something, as "18~22번, 98~102번". */
function occupied(row: Float64Array): string {
  const ranges: string[] = []
  let from = -1
  for (let i = 0; i <= row.length; i++) {
    const full = i < row.length && Math.abs(row[i]!) > 1e-9
    if (full && from < 0) from = i
    if (!full && from >= 0) {
      ranges.push(from === i - 1 ? `${from}번` : `${from}~${i - 1}번`)
      from = -1
    }
  }
  return ranges.join(", ")
}

function Row({
  base,
  row,
  kind,
  title,
}: {
  base: number
  row: Float64Array
  kind: "heat" | "wave"
  title: string
}) {
  const probe = edge(PROBE) + WIDE / 2
  return (
    <g>
      <text className="title" x="0" y={base - ONE - 14}>
        {title}
      </text>
      {[0.5, 1].map((level) => (
        <g key={level}>
          <line
            className="grid"
            {...svgLine(
              [edge(0), base - ONE * level],
              [edge(CELLS), base - ONE * level]
            )}
          />
          <text
            x={LEFT - 5}
            y={svgNum(base - ONE * level + 4)}
            textAnchor="end"
          >
            {level}
          </text>
        </g>
      ))}
      <text x={LEFT - 5} y={base + 4} textAnchor="end">
        0
      </text>
      <rect
        className="first"
        x={svgNum(edge(BOX[0]))}
        y={base - ONE}
        width={svgNum(WIDE * (BOX[1] - BOX[0] + 1))}
        height={ONE}
      />
      <polygon className={kind} points={stairs(row, base)} />
      <line
        className="base"
        {...svgLine([edge(0), base], [edge(CELLS), base])}
      />
      <line
        className="probe"
        {...svgLine([probe, base - ONE - 6], [probe, base + 5])}
      />
      <circle
        className={`dot ${kind}`}
        cx={svgNum(probe)}
        cy={svgNum(base - ONE * row[PROBE]!)}
        r="3.5"
      />
    </g>
  )
}

function Picture({
  step,
  hot,
  moved,
}: {
  step: number
  hot: Float64Array
  moved: Float64Array
}) {
  return (
    <svg
      viewBox="0 0 340 250"
      role="img"
      aria-label={`칸 121개에 놓인 봉우리의 두 그림. ${step}걸음 뒤 열 규칙의 봉우리는 ${fmt(rowFacts(hot).max, 3)}이고 파동 규칙의 가장 높은 값은 ${fmt(rowFacts(moved).max, 3)}입니다. 70번 칸의 값은 열 ${fmt(hot[PROBE]!, 3)}, 파동 ${fmt(moved[PROBE]!, 3)}입니다.`}
    >
      <Row base={HEAT} row={hot} kind="heat" title="열 규칙: 값에 더합니다" />
      <text x={svgNum(edge(PROBE) + WIDE / 2)} y="116" textAnchor="middle">
        70번 칸
      </text>
      <Row
        base={WAVE}
        row={moved}
        kind="wave"
        title="파동 규칙: 속도에 더합니다"
      />
      {[0, 20, 40, 60, 80, 100, 120].map((i) => (
        <text
          key={i}
          x={svgNum(i === 120 ? edge(CELLS) : edge(i) + WIDE / 2)}
          y="240"
          textAnchor={i === 120 ? "end" : "middle"}
        >
          {i === 120 ? "120번" : i}
        </text>
      ))}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0.5rem auto 0;
        }
        svg :global(text) {
          fill: var(--fr-muted);
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }
        svg :global(.title) {
          fill: currentColor;
          font-size: 12.5px;
          font-weight: 600;
        }
        svg :global(.grid) {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        svg :global(.base) {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        svg :global(.first) {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1px;
          stroke-dasharray: 3 3;
        }
        svg :global(polygon.heat) {
          fill: color-mix(in srgb, var(--fr-tangent) 30%, transparent);
          stroke: var(--fr-tangent);
          stroke-width: 1.5px;
          stroke-linejoin: round;
        }
        svg :global(polygon.wave) {
          fill: color-mix(in srgb, var(--fr-accent) 30%, transparent);
          stroke: var(--fr-accent);
          stroke-width: 1.5px;
          stroke-linejoin: round;
        }
        svg :global(.probe) {
          stroke: var(--fr-muted);
          stroke-width: 1px;
          stroke-dasharray: 2 3;
        }
        svg :global(.dot) {
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        svg :global(.dot.heat) {
          fill: var(--fr-tangent);
        }
        svg :global(.dot.wave) {
          fill: var(--fr-accent);
        }
      `}</style>
    </svg>
  )
}

export function SameBump() {
  const id = useId()
  const [start, setStart] = useState<WaveStart>("rest")
  const heat = useMemo(() => heatRows(0.25, LAST), [])
  const wave = useMemo(() => waveRows(1, LAST, start), [start])
  const { step, reset, setStep, controls } = usePlayback(LAST, 0.15)
  const hot = heat[step]!
  const moved = wave[step]!
  const h = rowFacts(hot)
  const w = rowFacts(moved)
  return (
    <FrictionFigure label="같은 봉우리에 열 규칙과 파동 규칙을 적용하는 실습">
      <RadioChoices
        name={`${id}-start`}
        label="파동의 처음 속도"
        value={start}
        options={STARTS}
        onChange={(value) => {
          setStart(value)
          reset()
        }}
      />
      <div className="layout">
        <div>
          <Picture step={step} hot={hot} moved={moved} />
          <Playback>{controls}</Playback>
          <Choices
            label="걸음"
            value={PRESETS.find((p) => Number(p) === step) ?? null}
            options={PRESETS.map((value) => ({
              value,
              label: `${value}걸음`,
            }))}
            onChange={(value) => setStep(Number(value))}
          />
        </div>
        <Values
          items={[
            ["걸음", `${step} / ${LAST}`],
            ["열 봉우리의 높이", fmt(h.max, 3)],
            ["열이 0.01보다 큰 칸", `${h.wide}칸`],
            ["파동의 가장 높은 값", fmt(w.max, 3)],
            ["파동이 있는 칸", occupied(moved)],
            [
              "70번 칸의 값",
              `열 ${fmt(hot[PROBE]!, 3)} · 파동 ${fmt(moved[PROBE]!, 3)}`,
            ],
            ["모든 칸의 합", `열 ${fmt(h.sum, 3)} · 파동 ${fmt(w.sum, 3)}`],
          ]}
        />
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
            grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
