"use client"

/**
 * Lesson 7, from force closure to grasp quality. The Stanford CS237B notes on grasping
 * (cs237b_lecture_7.pdf, Sections 5.1.3 and 5.2) explain the grasp wrench space W, the
 * grasp wrench hull and two quality measures with Figures 5.6 and 5.10 to 5.13. The
 * notes carry no licence to copy those figures and give no coordinates for them, so this
 * widget computes the same relations from the definitions in the text, for a square of
 * its own: contact 1 presses on the top edge, contacts 2 and 3 on the bottom edge.
 *
 * The left drawing shows the contacts, the right one the wrenches seen along f_x, as the
 * notes draw them, and the 3D view (grasp-wrench-hull-scene.tsx) all three components.
 * The math is wrench-hull.ts, tested against Qhull and glpk in Octave; this file only
 * draws and formats.
 */

import { Fragment, lazy, useId, useState, type ReactNode } from "react"

import {
  SQUARE_POSITIONS,
  analyseGrasp,
  forceToResist,
  planarConeEdges,
  squareContact,
  type GraspAnalysis,
  type PlanarContact,
  type SquareContact,
  type Vec2,
  type Vec3,
} from "@workspace/kinematics"

import {
  Choices,
  FrictionFigure,
  RadioChoices,
  RangeField,
  Verdict,
  arrow,
  coneTriangle,
  decimalsApart,
  fmt,
  toSvg,
} from "./friction-shared"
import { ModelToggle } from "./model-toggle"
import { svgCircle, svgLine, svgNum, svgPoints, svgViewBox } from "./svg-number"

const Scene = lazy(() => import("./grasp-wrench-hull-scene"))

/* ---------------------------------- State ---------------------------------- */

type Selection = "12" | "123" | "13"

const CONTACTS: Record<Selection, readonly SquareContact[]> = {
  "12": [1, 2],
  "123": [1, 2, 3],
  "13": [1, 3],
}

const SELECTIONS: { value: Selection; label: string }[] = [
  { value: "12", label: "1, 2" },
  { value: "123", label: "1, 2, 3" },
  { value: "13", label: "1, 3" },
]

interface Grasp {
  selection: Selection
  mu: number
  at: Record<SquareContact, number>
}

type Preset = "start" | "slippery"

/**
 * At the start every wrench of contacts 1 and 2 turns the square counterclockwise, as in
 * Figure 5.6. Without friction the three contacts look balanced along f_x although
 * nothing resists a push to the side.
 */
const PRESETS: Record<Preset, Grasp> = {
  start: { selection: "12", mu: 0.3, at: SQUARE_POSITIONS },
  slippery: {
    selection: "123",
    mu: 0,
    at: { ...SQUARE_POSITIONS, 1: -0.3 },
  },
}

const PRESET_LABELS: { value: Preset; label: string }[] = [
  { value: "start", label: "처음 값" },
  { value: "slippery", label: "마찰 없는 세 접촉" },
]

/** Unit disturbances (m_z, f_x, f_y) on the square, acting at its centre of mass. */
const DISTURBANCES: { label: string; wrench: Vec3 }[] = [
  { label: "아래로 미는 힘", wrench: [0, 0, -1] },
  { label: "위로 미는 힘", wrench: [0, 0, 1] },
  { label: "오른쪽으로 미는 힘", wrench: [0, 1, 0] },
  { label: "왼쪽으로 미는 힘", wrench: [0, -1, 0] },
  { label: "시계 방향 모멘트", wrench: [-1, 0, 0] },
  { label: "반시계 방향 모멘트", wrench: [1, 0, 0] },
]

const TOL = 1e-9

/** A readout number with a real minus sign. */
const num = (value: number, digits = 2) => fmt(value, digits).replace("-", "−")

/** Subscript digits for attribute text, where <sub> cannot go. */
const SUBSCRIPT = "₀₁₂₃"

/** "w₁₂" for the second edge of contact 1. */
const edgeName = (ids: readonly SquareContact[], edge: number) =>
  `w${SUBSCRIPT[ids[Math.floor(edge / 2)]!]}${SUBSCRIPT[(edge % 2) + 1]}`

/** Text with every f_x, f_y or m_z set as a letter with a subscript. */
const withSubscripts = (text: string): ReactNode =>
  text.split(/([fm]_[xyz])/).map((part, i) =>
    i % 2 === 0 ? (
      part
    ) : (
      <Fragment key={i}>
        {part[0]}
        <sub>{part[2]}</sub>
      </Fragment>
    )
  )

/* ------------------------------ Object drawing ----------------------------- */

const OBJECT_VIEW = { x: 1.62, top: 1.6, bottom: -1.76 }
/** About 12 px on screen when the drawing is 320 px wide. */
const OBJECT_FONT = 0.125
const FORCE_SCALE = 0.62
const FINGER_LENGTH = 0.36
const FINGER_HALF = 0.09
/** Contacts on one edge that are closer than this get their names on two levels. */
const CROWDED = 0.6
const TURN_RADIUS = 0.21

/**
 * The turns about the centre of mass, one on each side so that they stay clear of the
 * names of the forces: counterclockwise on the right, clockwise on the left.
 */
const TURNS = [
  { sense: "left", from: -62, to: 62, side: 1, sign: ">" },
  { sense: "right", from: 242, to: 118, side: -1, sign: "<" },
] as const

/** Points on a circle about the origin, from one angle to the other in degrees. */
const circlePoints = (radius: number, from: number, to: number): Vec2[] =>
  Array.from({ length: 17 }, (_, i) => {
    const a = ((from + ((to - from) * i) / 16) * Math.PI) / 180
    return [radius * Math.cos(a), radius * Math.sin(a)]
  })

/** A letter with subscript digits, placed at a point in SVG coordinates. */
function Name({
  at,
  base,
  sub,
  font,
  anchor = "middle",
}: {
  at: Vec2
  base: string
  sub: string
  font: number
  anchor?: "start" | "middle" | "end"
}) {
  return (
    <text
      className="name"
      x={svgNum(at[0])}
      y={svgNum(at[1])}
      dy="0.35em"
      textAnchor={anchor}
      fontSize={svgNum(font)}
      strokeWidth={svgNum(0.24 * font)}
    >
      {base}
      <tspan fontSize={svgNum(0.78 * font)} dy={svgNum(0.28 * font)}>
        {sub}
      </tspan>
      <style jsx>{`
        .name {
          fill: currentColor;
          font-weight: 600;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-linejoin: round;
        }
      `}</style>
    </text>
  )
}

function ObjectView({
  ids,
  contacts,
  mu,
  turnsLeft,
  turnsRight,
  label,
}: {
  ids: readonly SquareContact[]
  contacts: readonly PlanarContact[]
  mu: number
  /** Whether some contact forces turn the square counterclockwise, or clockwise. */
  turnsLeft: boolean
  turnsRight: boolean
  label: string
}) {
  const { x, top, bottom } = OBJECT_VIEW
  const turns = TURNS.filter((t) =>
    t.sense === "left" ? turnsLeft : turnsRight
  )
  const second = contacts[ids.indexOf(2)]
  const third = contacts[ids.indexOf(3)]
  const crowded =
    second !== undefined &&
    third !== undefined &&
    Math.abs(second.p[0] - third.p[0]) < CROWDED
  return (
    <svg
      className="object"
      viewBox={svgViewBox(-x, -top, 2 * x, top - bottom)}
      role="img"
      aria-label={label}
    >
      <rect className="body" x={-1} y={-1} width={2} height={2} />
      {contacts.map((c, i) => (
        <line
          key={i}
          className={`arm c${ids[i]}`}
          {...svgLine([0, 0], toSvg(c.p))}
        />
      ))}
      {contacts.map((c, i) => {
        const id = ids[i]!
        const down = id === 1
        const lift = crowded && id === 3 ? 0.14 : 0
        const at = toSvg(c.p)
        const tips = planarConeEdges(c.normalAngle, mu).map((f): Vec2 => [
          c.p[0] + FORCE_SCALE * f[0],
          c.p[1] + FORCE_SCALE * f[1],
        ])
        // The names stand beyond the tips, one on each side of the normal. With little
        // friction the tips meet, so the names keep a least distance.
        const gap = tips[0]![0] - tips[1]![0]
        const spread = Math.max(0.17, Math.abs(gap) / 2)
        const names = tips.map((tip, k): Vec2 => {
          const side = (gap < -TOL ? -1 : 1) * (k === 0 ? 1 : -1)
          return [c.p[0] + side * spread, tip[1] + (down ? -0.11 : 0.11 + lift)]
        })
        return (
          <g key={id} className={`c${id}`}>
            <rect
              className="finger"
              x={svgNum(at[0] - FINGER_HALF)}
              y={svgNum(down ? at[1] - FINGER_LENGTH : at[1])}
              width={2 * FINGER_HALF}
              height={FINGER_LENGTH}
              rx={FINGER_HALF}
            />
            <polygon
              className="cone"
              points={svgPoints(
                coneTriangle(c.p, c.normalAngle, mu, FORCE_SCALE).map(toSvg)
              )}
            />
            {tips.map((tip, k) => {
              const shape = arrow(at, toSvg(tip), 0.11)!
              return (
                <g key={k}>
                  <line className="shaft" {...shape.line} />
                  <polygon className="head" points={shape.head} />
                </g>
              )
            })}
            <circle className="contact" {...svgCircle(at, 0.045)} />
            <text
              className="label"
              x={svgNum(at[0])}
              y={svgNum(down ? at[1] - 0.48 : at[1] + 0.48 + lift)}
              dy="0.35em"
              textAnchor="middle"
              fontSize={OBJECT_FONT}
            >
              접촉 {id}
            </text>
            {names.map((name, k) => (
              <Name
                key={k}
                at={toSvg(name)}
                base="f"
                sub={`${id}${k + 1}`}
                font={OBJECT_FONT}
              />
            ))}
          </g>
        )
      })}
      {turns.map(({ sense, from, to, side, sign }) => {
        const points = circlePoints(TURN_RADIUS, from, to)
        const head = arrow(toSvg(points[13]!), toSvg(points[16]!), 0.1)!
        return (
          <g key={sense} className="turn">
            <polyline points={svgPoints(points.slice(0, 15).map(toSvg))} />
            <polygon className="turn-head" points={head.head} />
            <text
              className="label"
              x={side * (TURN_RADIUS + 0.07)}
              y={0}
              dy="0.35em"
              textAnchor={side > 0 ? "start" : "end"}
              fontSize={OBJECT_FONT}
            >
              m
              <tspan
                fontSize={svgNum(0.78 * OBJECT_FONT)}
                dy={svgNum(0.28 * OBJECT_FONT)}
              >
                z
              </tspan>
              <tspan dy={svgNum(-0.28 * OBJECT_FONT)}> {sign} 0</tspan>
            </text>
          </g>
        )
      })}
      <circle className="mass" cx={0} cy={0} r={0.05} />
      <style jsx>{`
        .object {
          display: block;
          width: 100%;
          height: auto;
          max-width: 24rem;
          margin: 0 auto;
        }
        .c1 {
          --tone: var(--c1);
        }
        .c2 {
          --tone: var(--c2);
        }
        .c3 {
          --tone: var(--c3);
        }
        line,
        polyline,
        polygon,
        rect,
        circle {
          vector-effect: non-scaling-stroke;
        }
        .body {
          fill: var(--fr-body);
          stroke: color-mix(in srgb, currentColor 55%, transparent);
          stroke-width: 1.5px;
        }
        .arm {
          stroke: var(--tone);
          stroke-width: 1.25px;
          stroke-dasharray: 2 4;
          stroke-linecap: round;
        }
        .finger {
          fill: var(--tone);
          fill-opacity: 0.85;
        }
        .cone {
          fill: var(--tone);
          fill-opacity: 0.18;
        }
        .shaft {
          stroke: var(--tone);
          stroke-width: 2px;
        }
        .head {
          fill: var(--tone);
        }
        .contact {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .turn polyline {
          fill: none;
          stroke: currentColor;
          stroke-width: 2px;
        }
        .turn-head {
          fill: currentColor;
        }
        .mass {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 2px;
        }
        .label {
          fill: currentColor;
          font-weight: 600;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 0.03;
          stroke-linejoin: round;
        }
      `}</style>
    </svg>
  )
}

/* ------------------------------ Plane drawing ------------------------------ */

/**
 * The window of the wrench plane at zoom 1. It leaves the origin in place and grows in
 * steps when the moments need more room, so that a small change of a slider does not
 * rescale the drawing.
 */
const PLANE = { left: -1.75, right: 2.65, half: 2.2 }
const ZOOMS = [1, 1.5, 2, 3] as const

const zoomFor = (outline: readonly Vec2[]) =>
  ZOOMS.find((z) => outline.every((p) => Math.abs(p[1]) <= 2 * z)) ?? 3

/** Sorted positions pushed apart until neighbours are `gap` apart. */
function spreadOut(sorted: readonly number[], gap: number): number[] {
  const at = [...sorted]
  for (let round = 0; round < 40; round++) {
    for (let i = 1; i < at.length; i++) {
      const missing = gap - (at[i]! - at[i - 1]!)
      if (missing > 1e-6) {
        at[i - 1] = at[i - 1]! - missing / 2
        at[i] = at[i]! + missing / 2
      }
    }
  }
  return at
}

/**
 * The mark of a contact: circle, square and triangle, so that hue is not needed. The
 * pointer finds the values of the wrench anywhere near the mark; the table of the edge
 * wrenches lists the same values.
 */
function Mark({
  id,
  at,
  r,
  title,
}: {
  id: SquareContact
  at: Vec2
  r: number
  title: string
}) {
  const [x, y] = at
  const shape =
    id === 1 ? (
      <circle className="mark" {...svgCircle(at, r)} />
    ) : id === 2 ? (
      <rect
        className="mark"
        x={svgNum(x - 0.88 * r)}
        y={svgNum(y - 0.88 * r)}
        width={svgNum(1.76 * r)}
        height={svgNum(1.76 * r)}
      />
    ) : (
      <polygon
        className="mark"
        points={svgPoints([
          [x, y - 1.2 * r],
          [x + 1.1 * r, y + 0.8 * r],
          [x - 1.1 * r, y + 0.8 * r],
        ])}
      />
    )
  return (
    <g className={`c${id}`}>
      <title>{title}</title>
      <circle className="reach" {...svgCircle(at, 2.2 * r)} />
      {shape}
      <style jsx>{`
        .c1 {
          --tone: var(--c1);
        }
        .c2 {
          --tone: var(--c2);
        }
        .c3 {
          --tone: var(--c3);
        }
        .reach {
          fill: transparent;
        }
        g > :global(.mark) {
          fill: var(--tone);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
          vector-effect: non-scaling-stroke;
        }
      `}</style>
    </g>
  )
}

function PlaneView({
  ids,
  analysis,
  label,
}: {
  ids: readonly SquareContact[]
  analysis: GraspAnalysis
  label: string
}) {
  const { edges, space, hull, quality } = analysis
  const zoom = zoomFor(space.outline)
  const left = PLANE.left * zoom
  const right = PLANE.right * zoom
  const half = PLANE.half * zoom
  const font = 0.165 * zoom
  const step = zoom < 2 ? 1 : 2
  const ticks = (from: number, to: number) => {
    const list: number[] = []
    for (let t = Math.ceil(from / step) * step; t <= to; t += step)
      if (t !== 0) list.push(t)
    return list
  }
  const across = ticks(left + 0.3 * zoom, right - 0.45 * zoom)
  const up = ticks(-half + 0.15 * zoom, half - 0.35 * zoom)

  // The names of the wrenches stand beside the points, to the left for f_y = -1 and to
  // the right for f_y = 1, moved apart where the points come close.
  const points = edges.map((w, i) => ({
    id: ids[Math.floor(i / 2)]!,
    sub: `${ids[Math.floor(i / 2)]}${(i % 2) + 1}`,
    at: [w[2], w[0]] as Vec2,
    title: `${edgeName(ids, i)}: m_z ${num(w[0])}, f_x ${num(w[1])}, f_y ${num(w[2])}`,
  }))
  const names = [-1, 1].flatMap((side) => {
    const own = points
      .filter((p) => Math.sign(p.at[0]) === side)
      .sort((a, b) => a.at[1] - b.at[1] || Number(a.sub) - Number(b.sub))
    const heights = spreadOut(
      own.map((p) => p.at[1]),
      1.15 * font
    )
    return own.map((p, i) => ({
      sub: p.sub,
      at: [p.at[0] + side * 0.12 * zoom, heights[i]!] as Vec2,
      anchor: side < 0 ? ("end" as const) : ("start" as const),
    }))
  })

  return (
    <svg
      className="plane"
      viewBox={svgViewBox(left, -half, right - left, 2 * half)}
      role="img"
      aria-label={label}
    >
      {across.map((t) => (
        <line key={t} className="grid" x1={t} y1={-half} x2={t} y2={half} />
      ))}
      {up.map((t) => (
        <line key={t} className="grid" x1={left} y1={-t} x2={right} y2={-t} />
      ))}
      <polygon className="space" points={svgPoints(space.outline.map(toSvg))} />
      <line className="axis" x1={left} y1={0} x2={right} y2={0} />
      <line className="axis" x1={0} y1={-half} x2={0} y2={half} />
      <polygon className="hull" points={svgPoints(hull.outline.map(toSvg))} />
      {quality > 0 && (
        <circle className="ball" {...svgCircle([0, 0], quality)} />
      )}
      <circle className="origin" cx={0} cy={0} r={svgNum(0.045 * zoom)} />
      {across.map((t) => (
        <text
          key={t}
          className="tick"
          x={t}
          y={svgNum(0.17 * zoom)}
          dy="0.35em"
          textAnchor="middle"
          fontSize={svgNum(0.9 * font)}
          strokeWidth={svgNum(0.24 * font)}
        >
          {num(t, 0)}
        </text>
      ))}
      {up.map((t) => (
        <text
          key={t}
          className="tick"
          x={svgNum(-0.08 * zoom)}
          y={-t}
          dy="0.35em"
          textAnchor="end"
          fontSize={svgNum(0.9 * font)}
          strokeWidth={svgNum(0.24 * font)}
        >
          {num(t, 0)}
        </text>
      ))}
      <Name
        at={[right - 0.06 * zoom, -0.16 * zoom]}
        base="f"
        sub="y"
        font={font}
        anchor="end"
      />
      <Name
        at={[0.09 * zoom, -half + 0.14 * zoom]}
        base="m"
        sub="z"
        font={font}
        anchor="start"
      />
      {points.map((p) => (
        <Mark
          key={p.sub}
          id={p.id}
          at={toSvg(p.at)}
          r={0.075 * zoom}
          title={p.title}
        />
      ))}
      {names.map((n) => (
        <Name
          key={n.sub}
          at={toSvg(n.at)}
          base="w"
          sub={n.sub}
          font={font}
          anchor={n.anchor}
        />
      ))}
      <style jsx>{`
        .plane {
          display: block;
          width: 100%;
          height: auto;
          max-width: 24rem;
          margin: 0 auto;
        }
        line,
        polygon,
        circle {
          vector-effect: non-scaling-stroke;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 12%, transparent);
          stroke-width: 1px;
        }
        .axis {
          stroke: var(--fr-muted);
          stroke-width: 1px;
        }
        .space {
          fill: color-mix(in srgb, currentColor 17%, transparent);
          stroke: color-mix(in srgb, currentColor 48%, transparent);
          stroke-width: 1.5px;
          stroke-linejoin: round;
        }
        .hull {
          fill: none;
          stroke: currentColor;
          stroke-width: 2px;
          stroke-dasharray: 6 4;
        }
        .ball {
          fill: var(--ball);
          fill-opacity: 0.3;
          stroke: var(--ball);
          stroke-width: 2px;
        }
        .origin {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .tick {
          fill: currentColor;
          font-variant-numeric: tabular-nums;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-linejoin: round;
        }
      `}</style>
    </svg>
  )
}

/* --------------------------------- Readouts -------------------------------- */

/** The key of the plane drawing. */
function Key({ ball }: { ball: boolean }) {
  return (
    <div className="key">
      <span className="item">
        <span className="swatch space" />W (grasp wrench space)
      </span>
      <span className="item">
        <span className="swatch hull" />
        W̃ (grasp wrench hull)
      </span>
      {ball && (
        <span className="item">
          <span className="swatch ball" />
          반지름이 ε인 공
        </span>
      )}
      <style jsx>{`
        .key {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.25rem 0.75rem;
          margin-top: 0.4rem;
          font-size: 0.8rem;
        }
        .item {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
        }
        .swatch {
          display: inline-block;
          flex: none;
          width: 1rem;
        }
        .space {
          height: 0.85rem;
          border: 1.5px solid color-mix(in srgb, currentColor 48%, transparent);
          background: color-mix(in srgb, currentColor 17%, transparent);
        }
        .hull {
          height: 0;
          border-top: 2px dashed currentColor;
        }
        .ball {
          width: 0.85rem;
          height: 0.85rem;
          border: 2px solid var(--ball);
          border-radius: 50%;
          background: color-mix(in srgb, var(--ball) 30%, transparent);
        }
      `}</style>
    </div>
  )
}

/** The figures of the grasp, two in a row at every width. */
function Stats({
  items,
}: {
  items: readonly { term: string; value: string; main?: boolean }[]
}) {
  return (
    <dl className="stats">
      {items.map(({ term, value, main }) => (
        <div key={term} className={main ? "main" : undefined}>
          <dt>{withSubscripts(term)}</dt>
          <dd>{value}</dd>
        </div>
      ))}
      <style jsx>{`
        .stats {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 0.6rem 1rem;
          margin: 0.75rem 0 0;
          font-variant-numeric: tabular-nums;
        }
        dt {
          color: var(--fr-muted);
          font-size: 0.85rem;
          font-weight: 400;
        }
        dd {
          margin: 0;
          font-size: 1.05rem;
          font-weight: 600;
        }
        .main dd {
          text-decoration: underline solid var(--ball) 2px;
          text-underline-offset: 0.25em;
        }
      `}</style>
    </dl>
  )
}

/** The least total normal force against each unit disturbance, with a bar per row. */
function Resistance({
  rows,
  worst,
}: {
  rows: readonly { label: string; force: number }[]
  /**
   * The unit disturbances that need the most, and the force they need; null without
   * force closure.
   */
  worst: { force: number; wrenches: readonly Vec3[] } | null
}) {
  const all = [
    ...rows.map((row) => ({ ...row, last: false })),
    {
      label: "가장 버티기 어려운 방향",
      force: worst ? worst.force : Infinity,
      last: true,
    },
  ]
  const longest = Math.max(
    1,
    ...all.map((r) => (Number.isFinite(r.force) ? r.force : 0))
  )
  const directions = worst
    ? worst.wrenches.map((w) => `(${w.map((v) => num(v)).join(", ")})`)
    : []
  return (
    <>
      <table className="resistance">
        <caption>크기가 1인 외란을 버티는 데 필요한 법선력의 합</caption>
        <tbody>
          {all.map(({ label, force, last }) => (
            <tr key={label} className={last ? "worst" : undefined}>
              <th scope="row">{label}</th>
              <td>
                {Number.isFinite(force) ? (
                  <>
                    <span className="value">{num(force)}</span>
                    <span className="track">
                      <span
                        className="bar"
                        style={{ width: `${svgNum((100 * force) / longest)}%` }}
                      />
                    </span>
                  </>
                ) : (
                  <span className="none">버틸 수 없음</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {directions.length > 0 && (
        <p className="note">
          가장 버티기 어려운 외란 (m<sub>z</sub>, f<sub>x</sub>, f<sub>y</sub>
          )는 {directions.slice(0, 2).join(" 또는 ")}
          {directions.length > 2 && ` 등 ${directions.length}개`}입니다.
        </p>
      )}
      <style jsx>{`
        .resistance {
          display: table;
          width: 100%;
          margin: 0;
          border-collapse: collapse;
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
        }
        caption {
          padding: 0 0 0.3rem;
          font-weight: 600;
          text-align: left;
        }
        tr,
        th,
        td {
          border: 0;
          background: none;
        }
        th {
          padding: 0.15rem 0.75rem 0.15rem 0;
          color: var(--fr-muted);
          font-weight: 400;
          text-align: left;
          white-space: nowrap;
        }
        td {
          width: 60%;
          padding: 0.15rem 0;
        }
        .worst th,
        .worst td {
          border-top: 1px solid var(--fr-border);
          color: inherit;
          font-weight: 600;
        }
        .value {
          display: inline-block;
          width: 3rem;
        }
        .track {
          display: inline-block;
          width: calc(100% - 3.25rem);
        }
        .bar {
          display: block;
          height: 0.5rem;
          border-radius: 0 0.25rem 0.25rem 0;
          background: color-mix(in srgb, currentColor 45%, transparent);
        }
        .worst .bar {
          background: var(--ball);
        }
        .none {
          color: var(--fr-slip);
          font-weight: 600;
        }
        .note {
          margin: 0.4rem 0 0;
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
          line-height: 1.55;
        }
      `}</style>
    </>
  )
}

/** The three components of every edge wrench, in the order of the textbook. */
function EdgeTable({
  ids,
  edges,
}: {
  ids: readonly SquareContact[]
  edges: readonly Vec3[]
}) {
  return (
    <table className="edges">
      <caption>모서리의 힘이 만드는 렌치</caption>
      <thead>
        <tr>
          <th scope="col">렌치</th>
          {["m_z", "f_x", "f_y"].map((name) => (
            <th key={name} scope="col">
              {withSubscripts(name)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {edges.map((w, i) => (
          <tr key={i}>
            <th scope="row">
              <span className={`dot c${ids[Math.floor(i / 2)]}`} />w
              <sub>
                {ids[Math.floor(i / 2)]}
                {(i % 2) + 1}
              </sub>
            </th>
            {w.map((value, k) => (
              <td key={k}>{num(value)}</td>
            ))}
          </tr>
        ))}
      </tbody>
      <style jsx>{`
        .edges {
          display: table;
          width: 100%;
          max-width: 22rem;
          margin: 0;
          border-collapse: collapse;
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
        }
        caption {
          padding: 0 0 0.3rem;
          font-weight: 600;
          text-align: left;
        }
        tr,
        th,
        td {
          border: 0;
          background: none;
        }
        th,
        td {
          padding: 0.15rem 0;
          text-align: right;
        }
        th {
          color: inherit;
          font-weight: 400;
        }
        th:first-child {
          text-align: left;
        }
        thead th {
          border-bottom: 1px solid var(--fr-border);
          color: var(--fr-muted);
        }
        .dot {
          display: inline-block;
          width: 0.55rem;
          height: 0.55rem;
          margin-right: 0.4rem;
          background: var(--tone);
        }
        .c1 {
          --tone: var(--c1);
          border-radius: 50%;
        }
        .c2 {
          --tone: var(--c2);
        }
        .c3 {
          --tone: var(--c3);
          clip-path: polygon(50% 0, 100% 100%, 0 100%);
        }
      `}</style>
    </table>
  )
}

/** Why the grasp is or is not in force closure, in the words of the lesson. */
function explain(
  { hull, depth, quality }: GraspAnalysis,
  least: number,
  most: number
): string {
  if (quality > 0)
    return "force closure입니다. 원점이 W̃의 안쪽에 있습니다. 충분히 세게 쥐면 어떤 외란 렌치에도 버틸 수 있습니다."
  if (hull.volume < TOL)
    return "force closure가 아닙니다. 마찰이 없으면 옆으로 버티는 힘 f_x를 만들 수 없습니다. 3D로 보면 W̃에 f_x 방향의 두께가 없습니다."
  if (least >= -TOL)
    return "force closure가 아닙니다. 접촉 힘은 물체를 반시계 방향으로만 돌립니다. 그래서 물체를 반시계 방향으로 돌리려는 외란을 막을 수 없습니다."
  if (most <= TOL)
    return "force closure가 아닙니다. 접촉 힘은 물체를 시계 방향으로만 돌립니다. 그래서 물체를 시계 방향으로 돌리려는 외란을 막을 수 없습니다."
  if (depth >= -TOL)
    return "force closure가 아닙니다. 원점이 W̃의 경계에 있습니다. 버틸 수 없는 외란 방향이 남아 있습니다."
  return "force closure가 아닙니다. 원점이 W̃의 밖에 있습니다. 버틸 수 없는 외란 방향이 있습니다."
}

/* ---------------------------------- Widget --------------------------------- */

export function GraspWrenchHull() {
  const id = useId()
  const [grasp, setGrasp] = useState<Grasp>(PRESETS.start)
  const { selection, mu, at } = grasp
  const ids = CONTACTS[selection]
  const contacts = ids.map((n) => squareContact(n, at[n]))
  const analysis = analyseGrasp(contacts, mu)
  const { edges, space, hull, quality, touches } = analysis

  const moments = space.outline.map((p) => p[1])
  const least = Math.min(...moments)
  const most = Math.max(...moments)
  const verdict = explain(analysis, least, most)
  const closure = quality > 0

  const preset =
    PRESET_LABELS.find(({ value }) => {
      const p = PRESETS[value]
      return (
        p.selection === selection &&
        p.mu === mu &&
        ([1, 2, 3] as const).every((n) => p.at[n] === at[n])
      )
    })?.value ?? null

  const rows = DISTURBANCES.map(({ label, wrench }) => ({
    label,
    force: forceToResist(contacts, mu, wrench),
  }))
  // The ball touches the hull at the contact wrench that is hardest to make, epsilon
  // times a unit vector. The disturbance that needs it points the other way.
  const worst = closure
    ? {
        force: 1 / quality,
        wrenches: touches.map((w) => w.map((v) => -v / quality) as Vec3),
      }
    : null
  const spoken = ids.map((n) => `접촉 ${n}의 가로 위치는 ${num(at[n])}`)

  return (
    <FrictionFigure label="접촉이 만드는 렌치의 범위와 파지 품질 실습">
      <div className="hull-lab">
        <div className="layout">
          <div className="panel object-panel">
            <div className="title">정사각형을 누르는 접촉</div>
            <ObjectView
              ids={ids}
              contacts={contacts}
              mu={mu}
              turnsLeft={most > TOL}
              turnsRight={least < -TOL}
              label={`한 변이 2인 정사각형입니다. ${spoken.join(", ")}입니다. 접촉 1은 윗변을 아래로, 접촉 2와 3은 아랫변을 위로 누릅니다. 마찰 계수는 ${num(mu)}입니다.`}
            />
            <p className="caption">
              두 화살표 f<sub>i,1</sub>, f<sub>i,2</sub>는 접촉 i의 마찰 원뿔
              모서리이고 법선 성분이 1입니다. 점선은 질량 중심에서 접촉점까지의
              벡터입니다. 가운데의 굽은 화살표는 접촉 힘으로 돌릴 수 있는
              방향입니다.
            </p>
          </div>

          <div className="panel plane-panel">
            <div className="title">
              f<sub>y</sub>, m<sub>z</sub> 평면에서 본 렌치
            </div>
            <PlaneView
              ids={ids}
              analysis={analysis}
              label={`가로축은 힘 f_y, 세로축은 모멘트 m_z입니다. 회색 영역 W의 모멘트는 ${num(least)}부터 ${num(most)}까지입니다. 점의 좌표는 ${edges
                .map(
                  (w, i) => `${edgeName(ids, i)} (${num(w[2])}, ${num(w[0])})`
                )
                .join(", ")}입니다. ${verdict}`}
            />
            <Key ball={closure} />
            <p className="caption">
              W는 접촉마다 법선력이 1 이하일 때, W̃는 법선력을 모두 더해 1일 때
              만들 수 있는 렌치입니다. 정사각형 그림의 힘 f<sub>i,j</sub>가 점 w
              <sub>i,j</sub>를 만듭니다.
            </p>
          </div>

          <div className="controls-box">
            <fieldset className="controls">
              <legend>접촉과 마찰</legend>
              <RadioChoices
                name={`${id}-contacts`}
                label="접촉"
                value={selection}
                options={SELECTIONS}
                onChange={(value) =>
                  setGrasp((g) => ({ ...g, selection: value }))
                }
              />
              <RangeField
                id={`${id}-mu`}
                label="마찰 계수 μ"
                value={mu}
                min={0}
                max={1}
                step={0.05}
                display={num(mu)}
                onChange={(value) => setGrasp((g) => ({ ...g, mu: value }))}
              />
              {ids.map((n) => (
                <RangeField
                  key={n}
                  id={`${id}-at-${n}`}
                  label={`접촉 ${n}의 위치`}
                  value={at[n]}
                  min={-0.9}
                  max={0.9}
                  step={0.05}
                  display={num(at[n])}
                  onChange={(value) =>
                    setGrasp((g) => ({ ...g, at: { ...g.at, [n]: value } }))
                  }
                />
              ))}
              <p className="hint">
                위치는 변의 가운데가 0이고 오른쪽이 양수입니다. 변의 끝은
                ±1입니다.
              </p>
              <Choices
                label="예시"
                value={preset}
                options={PRESET_LABELS}
                onChange={(name) => setGrasp(PRESETS[name])}
              />
            </fieldset>
          </div>

          <div className="readout">
            <Verdict tone={closure ? "stick" : "slip"}>
              {withSubscripts(verdict)}
            </Verdict>
            <Stats
              items={[
                {
                  term: "파지 품질 ε",
                  value: num(
                    quality,
                    closure ? decimalsApart(quality, 0, 3, 6) : 3
                  ),
                  main: closure,
                },
                { term: "W̃의 부피", value: num(hull.volume, 3) },
                {
                  term: "W의 모멘트 m_z",
                  value: `${num(least)} ~ ${num(most)}`,
                },
                { term: "W의 부피", value: num(space.volume, 3) },
              ]}
            />
          </div>

          <div className="panel resist-panel">
            <Resistance rows={rows} worst={worst} />
          </div>
          <div className="panel edges-panel">
            <EdgeTable ids={ids} edges={edges} />
          </div>
        </div>
        <ModelToggle>
          <Scene ids={ids} analysis={analysis} />
        </ModelToggle>
      </div>
      <style jsx>{`
        .hull-lab {
          --c1: #2563eb;
          --c2: #ea580c;
          --c3: #0d9488;
          --ball: #be185d;
        }
        :global(.dark) .hull-lab,
        :global([data-theme="dark"]) .hull-lab {
          --c1: #3b82f6;
          --ball: #ec4899;
        }
        .layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 1rem 1.25rem;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            grid-template-areas:
              "object plane"
              "controls readout"
              "resist edges";
            align-items: start;
          }
          .object-panel {
            grid-area: object;
          }
          .plane-panel {
            grid-area: plane;
          }
          .controls-box {
            grid-area: controls;
          }
          .readout {
            grid-area: readout;
          }
          .resist-panel {
            grid-area: resist;
          }
          .edges-panel {
            grid-area: edges;
          }
        }
        .panel {
          min-width: 0;
        }
        /* On a phone the controls stand between the two drawings. */
        .object-panel {
          order: 0;
        }
        .controls-box {
          order: 1;
          min-width: 0;
          container-type: inline-size;
        }
        .plane-panel {
          order: 2;
        }
        .readout {
          order: 3;
          min-width: 0;
        }
        .resist-panel {
          order: 4;
        }
        .edges-panel {
          order: 5;
        }
        .title {
          margin-bottom: 0.35rem;
          font-weight: 600;
        }
        .caption {
          margin: 0.5rem 0 0;
          font-size: 0.85rem;
          line-height: 1.55;
        }
        .controls {
          margin: 0;
          padding: 0.6rem 0.75rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.5rem;
          min-width: 0;
        }
        legend {
          padding: 0 0.25rem;
          font-weight: 600;
        }
        .hint {
          margin: 0.2rem 0 0.4rem;
          color: var(--fr-muted);
          font-size: 0.8rem;
        }
      `}</style>
    </FrictionFigure>
  )
}
