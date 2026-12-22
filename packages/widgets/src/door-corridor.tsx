"use client"

/**
 * Lesson 11, check question 2. Slides 18 to 22 of the UC Berkeley CS 287 deck on particle
 * filters (Lec14-particle-filters.pdf, fall 2019) show a robot in a corridor with three
 * doors: one signal leaves three candidates, and a second one after a motion makes one of
 * them likely. The slides draw this without numbers, so the positions of the doors, the
 * likelihoods and the candidates on every metre are the lesson's own.
 *
 * The three rows of bars are the weights after each step, one above the other so that a
 * candidate can be followed to its door. The math is door-corridor.ts, tested against
 * matrix products in Octave; this file draws and formats.
 */

import { useId, useState } from "react"

import {
  DOORS,
  doorCorridor,
  likeliest,
  type Candidate,
} from "@workspace/kinematics/door-corridor"

import { Choices, RangeField, Verdict, arrow, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgNum } from "./svg-number"

const SOURCE = {
  name: "UC Berkeley CS 287 2019년 가을 14강 18~22쪽",
  href: "https://people.eecs.berkeley.edu/~pabbeel/cs287-fa19/slides/Lec14-particle-filters.pdf#page=18",
}

type Step = "first" | "moved" | "second"

const STEPS: { value: Step; label: string }[] = [
  { value: "first", label: "첫 감지" },
  { value: "moved", label: "이동" },
  { value: "second", label: "둘째 감지" },
]

/** The distance between doors 1 and 2, as on the slides. */
const START = { step: "first" as Step, distance: DOORS[1]! - DOORS[0]! }

const percent = (weight: number) => fmt(100 * weight, 1)
const isDoor = (x: number) => DOORS.includes(x)
const doorName = (x: number) => `문 ${DOORS.indexOf(x) + 1}`

/* --------------------------------- Drawing -------------------------------- */

const WIDTH = 340
const BAR = 18
/** Height of a weight of 100 %, the same in every row. */
const FULL = 62
const FLOOR = 46
const DOOR = { width: 18, height: 22 }
/**
 * Top, title and baseline of each row, and the height of the drawing that ends with it.
 * The last row has room for the 87 % of a motion from door 1 to door 3.
 */
const ROWS: Record<
  Step,
  { top: number; title: number; base: number; end: number }
> = {
  first: { top: FLOOR, title: 68, base: 106, end: 126 },
  moved: { top: 126, title: 148, base: 186, end: 206 },
  second: { top: 206, title: 228, base: 304, end: 324 },
}

const px = (x: number) => 20 + 30 * x
const positions = Array.from({ length: 11 }, (_, x) => x)

function Row({
  step,
  title,
  candidates,
}: {
  step: Step
  title: string
  candidates: readonly Candidate[]
}) {
  const { top, title: titleY, base } = ROWS[step]
  // Many candidates share the least weight. One note at the side gives it for all.
  const least = Math.min(...candidates.map((c) => c.weight))
  return (
    <g>
      {DOORS.map((x) => (
        <line
          key={x}
          className="guide"
          x1={px(x)}
          y1={top}
          x2={px(x)}
          y2={base}
        />
      ))}
      <text className="title" x={8} y={titleY}>
        {title}
      </text>
      <text className="muted" x={WIDTH - 8} y={titleY} textAnchor="end">
        나머지 {percent(least)}
      </text>
      <line className="axis" x1={8} y1={base} x2={WIDTH - 8} y2={base} />
      {positions.map((x) => (
        <text
          key={x}
          className="muted"
          x={px(x)}
          y={base + 15}
          textAnchor="middle"
        >
          {x}
        </text>
      ))}
      <text className="muted" x={WIDTH} y={base + 15} textAnchor="end">
        m
      </text>
      {candidates.map(({ x, weight }) => (
        <g key={x}>
          <rect
            className={isDoor(x) ? "bar door-bar" : "bar"}
            x={px(x) - BAR / 2}
            y={svgNum(base - FULL * weight)}
            width={BAR}
            height={svgNum(FULL * weight)}
          />
          {weight > least * 1.001 && (
            <text
              className="value"
              x={px(x)}
              y={svgNum(base - FULL * weight - 5)}
              textAnchor="middle"
            >
              {percent(weight)}
            </text>
          )}
        </g>
      ))}
    </g>
  )
}

function Drawing({
  step,
  distance,
  label,
}: {
  step: Step
  distance: number
  label: string
}) {
  const { first, moved, second } = doorCorridor(distance)
  const shown = STEPS.findIndex(({ value }) => value === step)
  const { end } = ROWS[step]
  // Arrows from the three likely candidates to their new places. Those of doors 1 and 2
  // overlap when the robot drives farther than from one to the other.
  const { base } = ROWS.moved
  const likely = likeliest(first)
  const height = FULL * likely[0]!.weight
  const overlap = distance > DOORS[1]! - DOORS[0]!
  const arrows = likely
    .filter(({ x }) => distance > 0 && moved.some((c) => c.x === x + distance))
    .map(({ x }) => {
      const y =
        base - height / 2 + (overlap ? (x === DOORS[0] ? -3.5 : 3.5) : 0)
      return {
        x,
        shape: arrow([px(x) + BAR / 2, y], [px(x + distance) - BAR / 2, y], 6)!,
      }
    })
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${end}`}
      role="img"
      aria-label={label}
      fontSize={13}
    >
      <rect className="wall" x={8} y={18} width={WIDTH - 16} height={28} />
      <line className="floor" x1={8} y1={FLOOR} x2={WIDTH - 8} y2={FLOOR} />
      {DOORS.map((x) => (
        <g key={x}>
          <rect
            className="door"
            x={px(x) - DOOR.width / 2}
            y={FLOOR - DOOR.height}
            width={DOOR.width}
            height={DOOR.height}
          />
          <circle className="knob" cx={px(x) + 5} cy={FLOOR - 10} r={1.5} />
          <text className="title" x={px(x)} y={13} textAnchor="middle">
            {doorName(x)}
          </text>
        </g>
      ))}
      <Row step="first" title="첫 감지 뒤 가중치 (%)" candidates={first} />
      {shown > 0 && (
        <>
          <Row
            step="moved"
            title={
              distance > 0 ? `오른쪽으로 ${distance} m 이동` : "제자리에 머무름"
            }
            candidates={moved}
          />
          {distance > 0 &&
            likely.map(({ x }) => (
              <rect
                key={x}
                className="before"
                x={px(x) - BAR / 2}
                y={svgNum(base - height)}
                width={BAR}
                height={svgNum(height)}
              />
            ))}
          {arrows.map(({ x, shape }) => (
            <g key={x}>
              <line className="shaft" {...shape.line} />
              <polygon className="head" points={shape.head} />
            </g>
          ))}
        </>
      )}
      {shown > 1 && (
        <Row
          step="second"
          title="둘째 감지 뒤 가중치 (%)"
          candidates={second}
        />
      )}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          height: auto;
          max-width: 28rem;
          margin: 0 auto;
          font-variant-numeric: tabular-nums;
        }
        svg :global(text) {
          fill: currentColor;
        }
        svg :global(.title) {
          font-weight: 600;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 4px;
          stroke-linejoin: round;
        }
        svg :global(.muted) {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        svg :global(.value) {
          font-weight: 600;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
        svg :global(.axis) {
          stroke: var(--fr-muted);
        }
        svg :global(.bar) {
          fill: color-mix(in srgb, currentColor 32%, transparent);
        }
        svg :global(.door-bar) {
          fill: var(--fr-accent);
        }
        .wall {
          fill: var(--fr-body);
        }
        .floor {
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        svg :global(.guide) {
          stroke: var(--fr-accent);
          stroke-width: 1px;
          stroke-dasharray: 2 4;
        }
        .door {
          fill: var(--fr-gap);
          stroke: var(--fr-accent);
          stroke-width: 2px;
        }
        .knob {
          fill: var(--fr-accent);
        }
        .before {
          fill: none;
          stroke: currentColor;
          stroke-width: 1px;
          stroke-dasharray: 3 2;
        }
        .shaft {
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .head {
          fill: currentColor;
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- Widget --------------------------------- */

function verdict(step: Step, distance: number): string {
  const { first, moved, second } = doorCorridor(distance)
  if (step === "first")
    return `문 앞의 세 후보가 똑같이 ${percent(likeliest(first)[0]!.weight)}%입니다. 어느 문인지 모릅니다.`
  if (step === "moved") {
    if (distance === 0) return "유력한 세 후보가 그대로 문 앞에 있습니다."
    const at = likeliest(moved).find(({ x }) => isDoor(x))
    return at
      ? `유력한 후보 하나가 ${doorName(at.x)} 앞에 섰습니다.`
      : "유력한 후보가 모두 문이 없는 곳에 섰습니다."
  }
  const best = likeliest(second)
  const share = percent(best[0]!.weight)
  if (best.length === 1)
    return `${doorName(best[0]!.x)} 앞의 가중치가 ${share}%로 가장 큽니다.`
  return distance === 0
    ? `제자리에서 다시 감지해도 세 후보가 똑같이 ${share}%입니다.`
    : `가장 유력한 후보 ${best.length}개가 똑같이 ${share}%입니다. 어느 문인지 가릴 수 없습니다.`
}

export function DoorCorridor() {
  const id = useId()
  const [{ step, distance }, setState] = useState(START)
  const message = verdict(step, distance)
  return (
    <RebuiltFigure
      label="문이 세 개인 복도에서 위치를 추정하는 그림"
      title="문을 두 번 감지해서 위치 가려내기"
      source={SOURCE}
      note="원본은 문의 위치와 확률을 수로 적지 않았습니다. 문의 위치 2, 4, 8 m와 확률 0.9, 0.1, 1 m 간격으로 둔 후보 11개는 이 수업에서 정한 값입니다."
    >
      <div className="layout">
        <div className="controls">
          <Choices
            label="단계"
            value={step}
            options={STEPS}
            onChange={(value) => setState((s) => ({ ...s, step: value }))}
          />
          <RangeField
            id={`${id}-distance`}
            label="이동 거리"
            value={distance}
            min={0}
            max={6}
            step={1}
            display={`${distance} m`}
            onChange={(value) =>
              setState((s) => ({
                // The first row does not depend on the distance, so show the next one.
                step: s.step === "first" ? "moved" : s.step,
                distance: value,
              }))
            }
          />
        </div>
        <div className="result">
          <Verdict tone="neutral">{message}</Verdict>
        </div>
        <div className="drawing">
          <Drawing
            step={step}
            distance={distance}
            label={`문은 ${DOORS.join(" m, ")} m에 있습니다. 막대는 0 m부터 10 m까지 후보의 가중치입니다. ${message}`}
          />
        </div>
        <p className="hint">
          파란 막대는 지금 문 앞에 있는 후보이고 회색 막대는 문이 없는 곳에 있는
          후보입니다. 이동할 때는 가중치를 바꾸지 않고 오른쪽 벽을 넘어간 후보만
          지웁니다.
        </p>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 0.6rem 1.25rem;
        }
        .layout > * {
          min-width: 0;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
            grid-template-rows: auto auto 1fr;
          }
          .drawing {
            grid-column: 1;
            grid-row: 1 / span 3;
          }
          .controls,
          .result,
          .hint {
            grid-column: 2;
          }
        }
        .controls {
          container-type: inline-size;
        }
        .hint {
          margin: 0;
          color: var(--fr-muted);
          font-size: 0.85rem;
          line-height: 1.55;
        }
      `}</style>
    </RebuiltFigure>
  )
}
