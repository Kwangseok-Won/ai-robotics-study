"use client"

/**
 * The row of the first exercise with the size of a step as the control. Above r = 1/2
 * the heat rule gives a cell a negative weight for its own value, and above C = 1 the
 * wave runs farther in one step than the rule can see. The reader watches a sawtooth
 * grow where the step is too large.
 */

import { useId, useMemo, useState } from "react"

import {
  BOX,
  CELLS,
  heatRows,
  rowFacts,
  waveRows,
} from "@workspace/kinematics/heat-and-waves"

import {
  Choices,
  FrictionFigure,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { svgLine, svgNum, svgPoints } from "./svg-number"

type Rule = "heat" | "wave"
const RULES: { value: Rule; label: string }[] = [
  { value: "heat", label: "열" },
  { value: "wave", label: "파동" },
]
const RATIOS = ["0.25", "0.5", "0.51", "0.55"] as const
const COURANTS = ["0.8", "1", "1.05"] as const
const STEPS = ["20", "50", "100"] as const
const LAST = 100

/** Cells across, the height of the value 1 and the value at which the drawing is cut. */
const WIDE = 2.5
const LEFT = 26
const middle = (i: number) => LEFT + WIDE * (i + 0.5)
const ZERO = 112
const ONE = 56
const CUT = 1.5
const level = (value: number) =>
  ZERO - ONE * Math.max(-CUT - 0.06, Math.min(CUT + 0.06, value))

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹"
/** 0.497, 3.41, 501 and 3.3×10⁶: as many digits as the size of the number needs. */
function size(value: number): string {
  const v = Math.abs(value)
  const sign = value < 0 ? "−" : ""
  if (v < 0.0005) return "0.000"
  if (v < 1) return sign + fmt(v, 3)
  if (v < 10) return sign + fmt(v, 2)
  if (v < 999.5) return sign + fmt(v, 0)
  const [mantissa, exponent] = v.toExponential(1).split("e")
  const raised = [...String(Number(exponent))]
    .map((d) => SUPERSCRIPT[Number(d)])
    .join("")
  return `${sign}${mantissa}×10${raised}`
}

function Picture({ row, label }: { row: Float64Array; label: string }) {
  const facts = rowFacts(row)
  const cut = facts.largest > CUT
  return (
    <svg viewBox="0 0 340 224" role="img" aria-label={label}>
      <text className="title" x="0" y="12">
        {cut ? "칸마다의 값 (점선 밖은 잘라서 그렸습니다)" : "칸마다의 값"}
      </text>
      {[1, 0, -1].map((value) => (
        <g key={value}>
          <line
            className={value === 0 ? "base" : "grid"}
            {...svgLine(
              [LEFT, ZERO - ONE * value],
              [LEFT + WIDE * CELLS, ZERO - ONE * value]
            )}
          />
          <text
            x={LEFT - 5}
            y={svgNum(ZERO - ONE * value + 4)}
            textAnchor="end"
          >
            {value < 0 ? "−1" : value}
          </text>
        </g>
      ))}
      {cut &&
        [CUT, -CUT].map((value) => (
          <line
            key={value}
            className="cut"
            {...svgLine(
              [LEFT, ZERO - ONE * value],
              [LEFT + WIDE * CELLS, ZERO - ONE * value]
            )}
          />
        ))}
      <rect
        className="first"
        x={svgNum(LEFT + WIDE * BOX[0])}
        y={ZERO - ONE}
        width={svgNum(WIDE * (BOX[1] - BOX[0] + 1))}
        height={ONE}
      />
      <polyline
        className="curve"
        points={svgPoints(
          Array.from(row, (value, i) => [middle(i), level(value)])
        )}
      />
      {[0, 20, 40, 60, 80, 100, 120].map((i) => (
        <text
          key={i}
          x={svgNum(i === 120 ? LEFT + WIDE * CELLS : middle(i))}
          y="218"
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
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .base {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .cut {
          stroke: var(--fr-slip);
          stroke-width: 1px;
          stroke-dasharray: 5 4;
        }
        .first {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1px;
          stroke-dasharray: 3 3;
        }
        .curve {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 1.5px;
          stroke-linejoin: round;
        }
      `}</style>
    </svg>
  )
}

export function StepLimit() {
  const id = useId()
  const [rule, setRule] = useState<Rule>("heat")
  const [ratio, setRatio] = useState<(typeof RATIOS)[number]>("0.55")
  const [courant, setCourant] = useState<(typeof COURANTS)[number]>("1")
  const [step, setStep] = useState(20)
  const rows = useMemo(
    () =>
      rule === "heat"
        ? heatRows(Number(ratio), LAST)
        : waveRows(Number(courant), LAST),
    [rule, ratio, courant]
  )
  const row = rows[step]!
  const facts = rowFacts(row)
  const r = Number(ratio)
  const c = Number(courant)
  const own = 1 - 2 * r
  const stable = rule === "heat" ? r <= 0.5 : c <= 1
  const verdict =
    rule === "heat"
      ? stable
        ? `내 칸의 가중치가 ${fmt(own, 2)}${own === 0 ? "으로" : "로"} 0 이상입니다. 새 값은 세 칸의 평균이라서 0과 1 사이에 머뭅니다.`
        : `내 칸의 가중치가 ${fmt(own, 2).replace("-", "−")}입니다. 새 값은 평균이 아니어서 이웃보다 커지거나 작아집니다.`
      : c > 1
        ? `파동은 한 걸음에 ${courant}칸을 가는데 규칙은 이웃 한 칸까지만 봅니다. 계산이 파동을 따라가지 못합니다.`
        : c === 1
          ? "파동은 한 걸음에 정확히 1칸을 가고, 규칙도 이웃 한 칸을 봅니다. 상자가 모양 그대로 움직입니다."
          : `파동은 한 걸음에 ${courant}칸을 갑니다. 규칙이 보는 한 칸 안쪽이라 값이 커지지 않지만, 칸과 어긋나서 잔물결이 생깁니다.`
  const first: readonly [string, string] =
    rule === "heat"
      ? [
          "가중치 (왼쪽, 나, 오른쪽)",
          `${ratio}, ${fmt(own, 2).replace("-", "−")}, ${ratio}`,
        ]
      : ["한 걸음에 파동이 가는 거리", `${courant}칸`]
  return (
    <FrictionFigure label="걸음 크기에 따라 계산이 터지는지 보는 실습">
      <RadioChoices
        name={`${id}-rule`}
        label="규칙"
        value={rule}
        options={RULES}
        onChange={setRule}
      />
      {rule === "heat" ? (
        <Choices
          label="걸음 크기 r"
          value={ratio}
          options={RATIOS.map((value) => ({ value, label: value }))}
          onChange={setRatio}
        />
      ) : (
        <Choices
          label="걸음 크기 C"
          value={courant}
          options={COURANTS.map((value) => ({ value, label: value }))}
          onChange={setCourant}
        />
      )}
      <RangeField
        id={`${id}-step`}
        label="걸음 수"
        value={step}
        min={0}
        max={LAST}
        step={1}
        display={`${step}걸음`}
        onChange={setStep}
      />
      <Choices
        label="걸음"
        value={STEPS.find((s) => Number(s) === step) ?? null}
        options={STEPS.map((value) => ({ value, label: `${value}걸음` }))}
        onChange={(value) => setStep(Number(value))}
      />
      <div className="verdict" aria-live="polite">
        <Verdict tone={stable ? "stick" : "slip"}>{verdict}</Verdict>
      </div>
      <div className="layout">
        <Picture
          row={row}
          label={`칸 121개의 값을 이은 그래프. ${rule === "heat" ? `열 규칙, r = ${ratio}` : `파동 규칙, C = ${courant}`}, ${step}걸음 뒤 가장 큰 값은 ${size(facts.max)}, 가장 작은 값은 ${size(facts.min)}입니다.`}
        />
        <Values
          items={[
            first,
            ["가장 큰 값", size(facts.max)],
            ["가장 작은 값", size(facts.min)],
            [
              "가장 높은 칸과 오른쪽 칸",
              `${size(row[facts.peak]!)}, ${size(row[Math.min(CELLS - 1, facts.peak + 1)]!)}`,
            ],
          ]}
        />
      </div>
      <style jsx>{`
        /* Room for three lines on a phone, so that the picture does not move. */
        .verdict {
          min-height: 5.4rem;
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
