"use client"

/**
 * A link with a gripper to the left of its tip: at which angles is the gripper at a given
 * height? a cos q + b sin q = h has two answers, one or none. The learner changes the height
 * and compares the answer from one cosine with the tangent half-angle substitution, which
 * loses the answer of 180 degrees.
 */

import { useId, useState } from "react"
import {
  OFFSET_LINK,
  gripperHeight,
  halfAngleRoots,
  heightAngles,
  oneCosine,
} from "@workspace/kinematics/arm-triangles"
import {
  Choices,
  FrictionFigure,
  Legend,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { DEG, degrees, frame, signed } from "./reach-triangle-geometry"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const { a, b } = OFFSET_LINK
const { amplitude, peak } = oneCosine(a, b)
const HEIGHTS = ["0.45", "0.40", "0.30", "-0.10"] as const
type Method = "cosine" | "half"
const TONES = ["first", "second"] as const

const at = frame(330, [170, 166])
const JOINT = at([0, 0])

/** The link and its gripper at the angle q, in SVG units. */
function linkage(q: number) {
  const tip: [number, number] = [b * Math.cos(q), b * Math.sin(q)]
  const gripper: [number, number] = [
    tip[0] - a * Math.sin(q),
    tip[1] + a * Math.cos(q),
  ]
  return { tip: at(tip), gripper: at(gripper) }
}

function Mechanism({ h, angles }: { h: number; angles: number[] }) {
  const level = at([0, h])[1]
  // Without an answer the link is shown where the gripper is highest.
  const shown = angles.length ? angles : [peak]
  return (
    <svg
      viewBox="0 0 340 236"
      role="img"
      aria-label={
        angles.length
          ? `옆에서 본 링크와 그리퍼. 그리퍼가 높이 ${fmt(h)} m에 오는 각도는 ${angles.map((q) => fmt(q / DEG, 1) + "°").join("와 ")}입니다.`
          : `옆에서 본 링크와 그리퍼. 그리퍼는 높이 ${fmt(h)} m에 닿지 못합니다.`
      }
    >
      <line className="floor" {...svgLine([18, JOINT[1]], [322, JOINT[1]])} />
      <line className="level" {...svgLine([18, level], [322, level])} />
      {shown.map((q, i) => {
        const { tip, gripper } = linkage(q)
        return (
          <g key={i} className={angles.length ? TONES[i] : "none"}>
            <polyline
              className="link"
              points={svgPoints([JOINT, tip, gripper])}
            />
            <circle className="grip" {...svgCircle(gripper, 5.5)} />
          </g>
        )
      })}
      <circle className="joint" {...svgCircle(JOINT, 6)} />
      {angles.map((q, i) => (
        <text
          key={i}
          className={TONES[i]}
          x={i === 0 ? 326 : 14}
          y="16"
          textAnchor={i === 0 ? "end" : "start"}
        >
          {i === 0 ? "첫째 답" : "둘째 답"} {degrees(q)}
        </text>
      ))}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0 auto;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
        }
        .floor {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .level {
          stroke: var(--fr-circumscribed);
          stroke-width: 2px;
          stroke-dasharray: 6 4;
        }
        .link {
          fill: none;
          stroke: currentColor;
          stroke-width: 6px;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .grip {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 3px;
        }
        .first {
          color: var(--fr-accent);
        }
        .second {
          color: var(--fr-contact2);
        }
        .none {
          color: var(--fr-weight);
        }
        .joint {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}

/** Height against angle. */
const PLOT = { left: 44, right: 328, top: 26, bottom: 150 }
const SPAN = { from: -90, to: 180, low: -0.45, high: 0.45 }
const qx = (q: number) =>
  PLOT.left +
  ((q / DEG - SPAN.from) / (SPAN.to - SPAN.from)) * (PLOT.right - PLOT.left)
const hy = (h: number) =>
  PLOT.bottom -
  ((h - SPAN.low) / (SPAN.high - SPAN.low)) * (PLOT.bottom - PLOT.top)
const WAVE = Array.from(
  { length: 91 },
  (_, i) => (SPAN.from + 3 * i) * DEG
).map((q): [number, number] => [qx(q), hy(gripperHeight(a, b, q))])

function Wave({ h, angles }: { h: number; angles: number[] }) {
  return (
    <svg
      viewBox="0 0 340 184"
      role="img"
      aria-label={`각도에 따른 그리퍼의 높이 그래프. ${fmt(peak / DEG, 1)}°에서 ${fmt(amplitude, 3)} m로 가장 높고, 높이 ${fmt(h)} m인 선과 ${angles.length}번 만납니다.`}
    >
      {[-0.4, 0, 0.4].map((mark) => (
        <g key={mark}>
          <line
            className="grid"
            {...svgLine([PLOT.left, hy(mark)], [PLOT.right, hy(mark)])}
          />
          <text x={PLOT.left - 6} y={svgNum(hy(mark) + 4)} textAnchor="end">
            {signed(mark, 1)}
          </text>
        </g>
      ))}
      {[-90, 0, 90, 180].map((mark) => (
        <text
          key={mark}
          x={svgNum(qx(mark * DEG))}
          y="168"
          textAnchor={mark === 180 ? "end" : "middle"}
        >
          {signed(mark, 0)}°
        </text>
      ))}
      <line
        className="peak"
        {...svgLine([qx(peak), hy(amplitude)], [qx(peak), PLOT.bottom])}
      />
      <text
        className="peak-text"
        x={svgNum(qx(peak))}
        y="20"
        textAnchor="middle"
      >
        {fmt(peak / DEG, 1)}°에서 {fmt(amplitude, 3)} m
      </text>
      <polyline className="wave" points={svgPoints(WAVE)} />
      <line
        className="level"
        {...svgLine([PLOT.left, hy(h)], [PLOT.right, hy(h)])}
      />
      {angles.map((q, i) => (
        <g key={i} className={TONES[i]}>
          <line
            className="drop"
            {...svgLine([qx(q), hy(h)], [qx(q), PLOT.bottom])}
          />
          <circle className="hit" {...svgCircle([qx(q), hy(h)], 5)} />
        </g>
      ))}
      <text className="title" x="6" y="12">
        그리퍼의 높이 (m)
      </text>
      <text x={PLOT.right} y="182" textAnchor="end">
        링크의 각도 q
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0.25rem auto 0;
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
        .peak-text {
          fill: currentColor;
        }
        .grid {
          stroke: var(--fr-border);
          stroke-width: 1px;
        }
        .peak {
          stroke: var(--fr-muted);
          stroke-width: 1px;
          stroke-dasharray: 2 3;
        }
        .wave {
          fill: none;
          stroke: currentColor;
          stroke-width: 2.5px;
          stroke-linejoin: round;
        }
        .level {
          stroke: var(--fr-circumscribed);
          stroke-width: 2px;
          stroke-dasharray: 6 4;
        }
        .first {
          color: var(--fr-accent);
        }
        .second {
          color: var(--fr-contact2);
        }
        .drop {
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .hit {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}

/** The unit circle: one unit is RADIUS SVG units, the centre is at CENTRE. */
const RADIUS = 50
const CENTRE = [128, 126] as const
const on = (x: number, y: number): [number, number] => [
  CENTRE[0] + RADIUS * x,
  CENTRE[1] - RADIUS * y,
]
const T_RANGE = { low: -1.3, high: 2.3 }

function Circle({ h, angles }: { h: number; angles: number[] }) {
  const { roots, losesHalfTurn } = halfAngleRoots(a, b, h)
  const pole = on(-1, 0)
  // The line a x + b y = h between x = -1.5 and x = 1.5.
  const chord = [-1.5, 1.5].map((x) => on(x, (h - a * x) / b))
  return (
    <svg
      viewBox="0 0 340 200"
      role="img"
      aria-label={`단위원과 직선. 점 (−1, 0)에서 해를 지나 그은 선이 세로축과 만나는 높이가 t이고, 지금은 ${roots.length ? roots.map((t) => `t = ${fmt(t, 3)}`).join(", ") : "t가 없습니다"}.`}
    >
      <line className="axis" {...svgLine(on(-1.5, 0), on(1.5, 0))} />
      <line
        className="axis t-axis"
        {...svgLine(on(0, T_RANGE.low), on(0, T_RANGE.high))}
      />
      <circle className="unit" {...svgCircle(CENTRE, RADIUS)} />
      <line className="level" {...svgLine(chord[0]!, chord[1]!)} />
      {angles.map((q, i) => {
        const point = on(Math.cos(q), Math.sin(q))
        const lost = Math.abs(Math.abs(q) - Math.PI) < 1e-9
        // The roots and the angles are both in rising order; 180 degrees has no root.
        const t = lost ? Infinity : roots[i]!
        const shown = Math.max(T_RANGE.low, Math.min(T_RANGE.high, t))
        const far = !lost && shown !== t
        // Where the line from the pole leaves the picture when t is off the axis.
        const end = lost ? point : on(shown / t - 1, shown)
        return (
          <g key={i} className={lost ? "lost" : TONES[i]}>
            {!lost && (
              <line className="ray" {...svgLine(pole, far ? end : on(0, t))} />
            )}
            {!lost && !far && (
              <circle className="mark" {...svgCircle(on(0, t), 4)} />
            )}
            <circle className="hit" {...svgCircle(point, 5)} />
            <text
              x={lost ? 6 : 196}
              y={
                lost
                  ? svgNum(point[1] + 38)
                  : svgNum(Math.max(16, Math.min(190, on(0, shown)[1] + 4)))
              }
              textAnchor="start"
            >
              {lost
                ? "180°: t 없음"
                : `t = ${signed(t, 3)}${far ? " (그림 밖)" : ""}`}
            </text>
          </g>
        )
      })}
      <circle className="pole" {...svgCircle(pole, 4)} />
      {!losesHalfTurn && (
        <text
          className="note"
          x={svgNum(pole[0] - 6)}
          y={svgNum(pole[1] + 17)}
          textAnchor="end"
        >
          (−1, 0)
        </text>
      )}
      <text className="note" x={svgNum(CENTRE[0] + 6)} y="12">
        t
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0.25rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 12.5px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
        }
        .note {
          fill: var(--fr-muted);
          font-weight: 400;
        }
        .axis {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .t-axis {
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .unit {
          fill: none;
          stroke: currentColor;
          stroke-width: 2px;
        }
        .level {
          stroke: var(--fr-circumscribed);
          stroke-width: 2px;
          stroke-dasharray: 6 4;
        }
        .first {
          color: var(--fr-accent);
        }
        .second {
          color: var(--fr-contact2);
        }
        .lost {
          color: var(--fr-slip);
        }
        .ray {
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .hit,
        .mark {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        g text {
          fill: currentColor;
        }
        .pole {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}

export function SameHeight() {
  const id = useId()
  const [h, setH] = useState(0.3)
  const [method, setMethod] = useState<Method>("cosine")
  const angles = heightAngles(a, b, h)
  const half = halfAngleRoots(a, b, h)
  const list = (values: number[]) =>
    values.length ? values.map((q) => degrees(q)).join(", ") : "없음"
  const missing = method === "half" && half.losesHalfTurn
  const [c2, c1, c0] = half.coefficients
  return (
    <FrictionFigure label="그리퍼가 같은 높이에 오는 두 각도">
      <Mechanism h={h} angles={angles} />
      <Legend
        items={[{ tone: "circumscribed", label: "맞출 높이 h", shape: "dash" }]}
      />
      {method === "cosine" ? (
        <Wave h={h} angles={angles} />
      ) : (
        <Circle h={h} angles={angles} />
      )}
      <RangeField
        id={`${id}-height`}
        label="맞출 높이 h"
        value={h}
        min={-0.1}
        max={0.45}
        step={0.01}
        display={`${signed(h)} m`}
        onChange={(value) => setH(Math.round(value * 100) / 100)}
      />
      <Choices
        label="높이"
        value={HEIGHTS.find((value) => Number(value) === h) ?? null}
        options={HEIGHTS.map((value) => ({
          value,
          label: `${value.replace("-", "−")} m`,
        }))}
        onChange={(value) => setH(Number(value))}
      />
      <RadioChoices
        name={`${id}-method`}
        label="풀이"
        value={method}
        options={[
          { value: "cosine", label: "코사인 하나로 합치기" },
          { value: "half", label: "탄젠트 반각 치환" },
        ]}
        onChange={setMethod}
      />
      {method === "half" && (
        <p className="formula">
          {signed(c2)} t² {c1 < 0 ? "−" : "+"} {fmt(Math.abs(c1))} t{" "}
          {c0 < 0 ? "−" : "+"} {fmt(Math.abs(c0))} = 0
          <br />
          {half.roots.length
            ? `t = ${half.roots.map((t) => signed(t, 3)).join(", ")} → q = 2 arctan t = ${list(half.angles)}`
            : "실수인 t가 없습니다."}
        </p>
      )}
      <Verdict tone={missing || !angles.length ? "slip" : "stick"}>
        {!angles.length
          ? `높이 ${signed(h)} m는 가장 높은 ${fmt(amplitude, 3)} m보다 높습니다. 맞는 각도가 없습니다.`
          : missing
            ? `t의 식은 ${list(half.angles)}만 내놓습니다. 180°도 답인데 빠졌습니다.`
            : angles.length === 1
              ? `높이 ${signed(h)} m에 오는 각도는 ${list(angles)} 하나입니다.`
              : `높이 ${signed(h)} m에 오는 각도는 ${list(angles)} 두 개입니다.`}
      </Verdict>
      <Values
        items={[
          ["높이가 h인 각도", list(angles)],
          ["가장 높은 곳", `${degrees(peak)}에서 ${fmt(amplitude, 3)} m`],
          ["90°에서의 높이", `${fmt(gripperHeight(a, b, Math.PI / 2))} m`],
        ]}
      />
      <style jsx>{`
        .formula {
          margin: 0.1rem 0 0.5rem;
          padding: 0.35rem 0.6rem;
          border-radius: 0.375rem;
          background: var(--fr-body);
          font-variant-numeric: tabular-nums;
          line-height: 1.6;
        }
      `}</style>
    </FrictionFigure>
  )
}
