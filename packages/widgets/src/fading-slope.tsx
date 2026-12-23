"use client"

/**
 * A corridor three cells wide between the robot and the goal. Every cell holds the mean
 * of its neighbours, so there is no pit, but 1 - u shrinks by 0.47 from cell to cell.
 * The reader lengthens the corridor and changes how the numbers are stored, and sees
 * where the computer can no longer tell a cell from its neighbours.
 */

import { useId, useMemo, useState } from "react"

import {
  corridor,
  corridorFactor,
  type Storage,
} from "@workspace/kinematics/harmonic-potential"

import {
  Choices,
  FrictionFigure,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
  svgId,
} from "./friction-shared"
import { svgLine, svgNum, svgPoints } from "./svg-number"

const LONGEST = 60
const PRESETS = ["22", "23", "49", "50", "60"] as const
const NAMES: Record<Storage, string> = {
  single: "단정밀도(float32)",
  double: "배정밀도(float64)",
  log: "로그로 저장",
}
/** The smallest step below 1 that each kind of number can hold, as a power of ten. */
const FLOORS = [
  {
    storage: "single",
    exponent: -24 * Math.LOG10E * Math.LN2,
    text: "6.0×10⁻⁸",
  },
  {
    storage: "double",
    exponent: -53 * Math.LOG10E * Math.LN2,
    text: "1.1×10⁻¹⁶",
  },
] as const

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹"
const raised = (n: number) =>
  (n < 0 ? "⁻" : "") +
  [...String(Math.abs(n))].map((d) => SUPERSCRIPT[Number(d)]).join("")

/** 2.98e-7 as "3.0×10⁻⁷". */
function scientific(value: number): string {
  if (value === 0) return "0"
  const [mantissa, exponent] = value.toExponential(1).split("e")
  return `${mantissa}×10${raised(Number(exponent))}`
}

/** Left edge of cell k in SVG units; cell 0 is the goal. */
const WIDE = 4.8
const edge = (k: number) => 40 + WIDE * k
const centre = (k: number) => edge(k) + WIDE / 2
/** Height of a power of ten in the plot. */
const DECADE = 7.6
const level = (exponent: number) => 92 - DECADE * exponent

function Picture({
  storage,
  run,
  label,
}: {
  storage: Storage
  run: ReturnType<typeof corridor>
  label: string
}) {
  const id = useId()
  const { length, reach, exponent, arrived } = run
  const points = exponent
    .map((e, i) => [centre(i + 1), level(e)] as const)
    .filter(([, y]) => Number.isFinite(y))
  const lost = reach < length
  const robot = arrived ? 0 : length
  // The words need about 62 units. In a short zone they start at its left edge and run
  // on over the empty plot, or end at its right edge when the plot ends there.
  const from = edge(reach + 1)
  const to = edge(length + 1)
  const zoneText =
    to - from >= 64
      ? { x: (from + to) / 2, anchor: "middle" as const }
      : from + 66 <= edge(LONGEST + 1)
        ? { x: from + 2, anchor: "start" as const }
        : { x: to - 2, anchor: "end" as const }
  return (
    <svg viewBox="0 0 340 276" role="img" aria-label={label}>
      <defs>
        <pattern
          id={svgId(id, "none")}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
        >
          <path className="hatch" d="M0 6L6 0" />
        </pattern>
      </defs>

      <text className="title" x="0" y="12">
        통로를 위에서 본 모습
      </text>
      {exponent.map((e, i) => (
        <rect
          key={i}
          className={
            i + 1 > reach
              ? "flat"
              : `heat-${Math.max(0, 4 - Math.floor(-e / 2))}`
          }
          x={svgNum(edge(i + 1))}
          y="22"
          width={WIDE}
          height="24"
        />
      ))}
      {lost && (
        <rect
          x={svgNum(edge(reach + 1))}
          y="22"
          width={svgNum(WIDE * (length - reach))}
          height="24"
          fill={`url(#${svgId(id, "none")})`}
        />
      )}
      <rect
        className="goal"
        x={svgNum(edge(0))}
        y="22"
        width={WIDE}
        height="24"
      />
      <path
        className="wall"
        d={`M${svgNum(edge(0))} 20.5H${svgNum(edge(length + 1) + 1.5)}V47.5H${svgNum(edge(0))}`}
      />
      {arrived && (
        <line
          className="walk"
          {...svgLine([centre(length), 34], [centre(0) + 4, 34])}
        />
      )}
      <circle className="robot" cx={svgNum(centre(robot))} cy="34" r="4.5" />
      <text x={svgNum(centre(0))} y="62" textAnchor="middle">
        목표
      </text>
      <text
        x={svgNum(Math.max(centre(length), 82))}
        y="62"
        textAnchor={length > 52 ? "end" : "middle"}
      >
        출발 {length}칸
      </text>

      <text className="title" x="0" y="82">
        칸마다 저장된 1 − u
      </text>
      {[0, -5, -10, -15, -20].map((e) => (
        <g key={e}>
          <line
            className="grid"
            {...svgLine([edge(1), level(e)], [edge(LONGEST + 1), level(e)])}
          />
          <text x="35" y={svgNum(level(e) + 4)} textAnchor="end">
            {e === 0 ? "1" : `10${raised(e)}`}
          </text>
        </g>
      ))}
      {lost && (
        <g>
          <rect
            className="flat"
            x={svgNum(edge(reach + 1))}
            y={level(0)}
            width={svgNum(WIDE * (length - reach))}
            height={svgNum(level(-20) - level(0))}
          />
          <rect
            x={svgNum(edge(reach + 1))}
            y={level(0)}
            width={svgNum(WIDE * (length - reach))}
            height={svgNum(level(-20) - level(0))}
            fill={`url(#${svgId(id, "none")})`}
          />
          <text
            className="strong"
            x={svgNum(zoneText.x)}
            y="110"
            textAnchor={zoneText.anchor}
          >
            기울기 없음
          </text>
        </g>
      )}
      {FLOORS.map(({ storage: kind, exponent: e, text }) => (
        <g key={kind} className={kind === storage ? "floor now" : "floor"}>
          <line
            {...svgLine([edge(1), level(e)], [edge(LONGEST + 1), level(e)])}
          />
          {/* The curve passes the first line on its left and the second on its right.
              The second label hangs below its line, clear of the grid line above. */}
          <text
            className="halo"
            x={svgNum(kind === "single" ? edge(LONGEST + 1) : edge(1) + 2)}
            y={svgNum(kind === "single" ? level(e) - 5 : level(e) + 14)}
            textAnchor={kind === "single" ? "end" : "start"}
          >
            {kind === "single" ? "float32" : "float64"}의 가장 작은 차이 {text}
          </text>
        </g>
      ))}
      <polyline className="curve" points={svgPoints(points)} />
      {points.length > 0 && (
        <circle
          className="last"
          cx={svgNum(points.at(-1)![0])}
          cy={svgNum(points.at(-1)![1])}
          r="3.5"
        />
      )}
      {[0, 10, 20, 30, 40, 50, 60].map((k) => (
        <text key={k} x={svgNum(centre(k))} y="258" textAnchor="middle">
          {k}
        </text>
      ))}
      <text x="338" y="273" textAnchor="end">
        목표에서 센 칸 수
      </text>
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
        .halo {
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
        .strong {
          fill: currentColor;
          font-weight: 600;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
        .heat-0 {
          fill: var(--fr-heat-0);
        }
        .heat-1 {
          fill: var(--fr-heat-1);
        }
        .heat-2 {
          fill: var(--fr-heat-2);
        }
        .heat-3 {
          fill: var(--fr-heat-3);
        }
        .heat-4 {
          fill: var(--fr-heat-4);
        }
        .flat {
          fill: var(--fr-body);
        }
        .hatch {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .goal {
          fill: var(--fr-stick);
        }
        .wall {
          fill: none;
          stroke: currentColor;
          stroke-width: 3px;
          opacity: 0.72;
        }
        .walk {
          stroke: var(--fr-tangent);
          stroke-width: 2.5px;
        }
        .robot {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .floor line {
          stroke: var(--fr-faint);
          stroke-width: 1.5px;
          stroke-dasharray: 5 4;
        }
        .floor.now line {
          stroke: var(--fr-slip);
        }
        .floor.now text {
          fill: currentColor;
        }
        .curve {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 2px;
          stroke-linejoin: round;
        }
        .last {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
      `}</style>
    </svg>
  )
}

export function FadingSlope() {
  const id = useId()
  const [storage, setStorage] = useState<Storage>("single")
  const [length, setLength] = useState(30)
  const run = useMemo(() => corridor(length, storage), [length, storage])
  const verdict = run.arrived
    ? `로봇이 ${run.steps}걸음 만에 목표에 도착했습니다.`
    : "로봇이 한 걸음도 가지 못합니다. 출발 칸과 이웃 칸에 똑같은 수가 들어 있습니다."
  const held = run.gap[length - 1]!
  const far =
    storage === "log"
      ? `e^${fmt(run.exponent[length - 1]! * Math.LN10, 1).replace("-", "−")} = ${scientific(held)}`
      : held === 0
        ? "0 (칸의 값이 정확히 1)"
        : scientific(held)
  return (
    <FrictionFigure label="긴 통로에서 사라지는 기울기">
      <RadioChoices
        name={`${id}-storage`}
        label="숫자를 담는 방식"
        value={storage}
        options={(Object.keys(NAMES) as Storage[]).map((value) => ({
          value,
          label: NAMES[value],
        }))}
        onChange={setStorage}
      />
      <RangeField
        id={`${id}-length`}
        label="통로 길이"
        value={length}
        min={10}
        max={LONGEST}
        step={1}
        display={`${length}칸`}
        onChange={setLength}
      />
      <Choices
        label="길이"
        value={PRESETS.find((p) => Number(p) === length) ?? null}
        options={PRESETS.map((value) => ({ value, label: `${value}칸` }))}
        onChange={(value) => setLength(Number(value))}
      />
      <div className="verdict" aria-live="polite">
        <Verdict tone={run.arrived ? "stick" : "slip"}>{verdict}</Verdict>
      </div>
      <Picture
        storage={storage}
        run={run}
        label={`길이 ${length}칸인 통로와 칸마다 저장된 1 − u의 그래프. ${NAMES[storage]}. 기울기가 남은 칸은 목표에서 ${run.reach}칸까지입니다. ${verdict}`}
      />
      <Values
        items={[
          ["출발 칸의 1 − u", far],
          ["더 낮은 이웃이 있는 칸", `목표에서 ${run.reach}칸까지`],
          ["한 칸 멀어질 때 1 − u", `${fmt(corridorFactor(), 2)}배`],
        ]}
      />
      <style jsx>{`
        /* Room for two lines on a phone, so that the picture does not move. */
        .verdict {
          min-height: 3.9rem;
          margin-top: 0.5rem;
        }
        @container (min-width: 640px) {
          .verdict {
            min-height: 0;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
