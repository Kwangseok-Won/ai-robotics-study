"use client"

/**
 * Lesson 7, from forces to wrenches (Modern Robotics 12.2.1, pp. 485-486, Figure
 * 12.19). Once a frame is chosen, a contact force f at the point p becomes the
 * wrench F = (m_z, f_x, f_y) with m_z = p_x f_y - p_y f_x. The edges f1 and f2 of a
 * planar friction cone become the edges F1 and F2 of the wrench cone
 * WC = pos({F1, F2}), and two contacts give the composite wrench cone
 * pos({F1, ..., F4}). The plane drawing shows the forces, the oblique drawing their
 * wrenches. All friction math comes from friction.ts; this file computes only the
 * drawing geometry.
 */

import { useId, useState, type ComponentProps, type ReactNode } from "react"

import {
  contactAxes,
  frictionAngle,
  graspWrenches,
  planarConeEdges,
  planarConeWeights,
  planarWrench,
  positivelySpans3,
  rank3,
  type PlanarContact,
  type Vec2,
  type Vec3,
} from "@workspace/kinematics"

import { project, useOrbit, type P2 } from "./exp-shared"
import {
  Choices,
  Facts,
  FrictionFigure,
  Legend,
  RadioChoices,
  RangeField,
  Verdict,
  arrow,
  coneTriangle,
  fmt,
  fmtDeg,
  toSvg,
  type Tone,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgPoints, svgViewBox } from "./svg-number"

type Scene = "one" | "two"
type About = "origin" | "contact"
type Direction = "f1" | "normal" | "f2"
/** A symbol in a drawing: its letter and an optional subscript. */
type Name = readonly [base: string, sub?: string]
type LegendItem = ComponentProps<typeof Legend>["items"][number]
/** A rectangle in SVG coordinates. */
interface Box {
  x0: number
  y0: number
  x1: number
  y1: number
}

const UP = Math.PI / 2

/**
 * Figure 12.19(a): a disk of radius 1 resting on the floor, the frame at its centre
 * and the contact at the bottom. Figure 12.19(c): a bar on two contacts 2 apart, the
 * frame between them. Every normal points up, into the body.
 */
const CONTACTS: Record<Scene, readonly PlanarContact[]> = {
  one: [{ p: [0, -1], normalAngle: UP }],
  two: [
    { p: [-1, 0], normalAngle: UP },
    { p: [1, 0], normalAngle: UP },
  ],
}

/** The lesson works Figure 12.19 with mu = 0.5. */
const START = { mu: 0.5, s: 0.3, c: 1 }

const SCENES: { value: Scene; label: string }[] = [
  { value: "one", label: "접촉 하나 (그림 12.19(a), (b))" },
  { value: "two", label: "접촉 둘 (그림 12.19(c), (d))" },
]

const DIRECTIONS: { value: Direction; s: number; label: ReactNode }[] = [
  {
    value: "f1",
    s: 1,
    label: (
      <span>
        f<sub>1</sub> 방향 (s = 1)
      </span>
    ),
  },
  { value: "normal", s: 0, label: "법선 방향 (s = 0)" },
  {
    value: "f2",
    s: -1,
    label: (
      <span>
        f<sub>2</sub> 방향 (s = −1)
      </span>
    ),
  },
]

/** Subscript digits for attribute text, where <sub> cannot go. */
const SUBSCRIPT = "₀₁₂₃₄"

/* ------------------------------- Formatting ------------------------------- */

/** A readout number with a real minus sign. */
const num = (value: number, digits = 3) => fmt(value, digits).replace("-", "−")

/** A vector as "(a, b, ...)". */
const tuple = (values: readonly number[], digits = 3) =>
  `(${values.map((v) => num(v, digits)).join(", ")})`

/* ------------------------------ Drawing math ------------------------------ */

const TOL = 1e-9

const dot3 = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross3 = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const norm3 = (a: Vec3) => Math.sqrt(dot3(a, a))
const times3 = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k]

const along = (a: P2, d: P2, k: number): P2 => [
  a[0] + k * d[0],
  a[1] + k * d[1],
]
const minus = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]]
const length2 = (v: P2) => Math.hypot(v[0], v[1])
/** The unit vector along v, or null when v has no length. */
function unit2(v: P2): P2 | null {
  const length = length2(v)
  return length > TOL ? [v[0] / length, v[1] / length] : null
}
/** v turned a quarter to the left on screen, where y points down. */
const leftOf = (v: P2): P2 => [v[1], -v[0]]

/**
 * The flat sides of the cone pos(edges), as pairs of edge indices. A pair bounds a
 * side when every other edge lies on one side of the plane through the two. When all
 * edges lie in one plane (rank 2), the cone is the flat fan between the two edges
 * farthest apart: every edge here has f_y > 0, so the fan is narrower than a half
 * plane. Edges with one common direction leave a single ray and no side.
 */
function coneSides(edges: readonly Vec3[]): [number, number][] {
  const units = edges.map((w) => times3(w, 1 / norm3(w)))
  // The first edge of each direction: mu = 0 makes F1 = F2 and F3 = F4.
  const rays = units.flatMap((u, i) =>
    units
      .slice(0, i)
      .some((v) => norm3([u[0] - v[0], u[1] - v[1], u[2] - v[2]]) <= TOL)
      ? []
      : [i]
  )
  const pairs = rays.flatMap((i, a) =>
    rays.slice(a + 1).map((k): [number, number] => [i, k])
  )
  const cosine = ([i, k]: [number, number]) => dot3(units[i]!, units[k]!)
  if (rank3(edges) < 3) {
    const widest = pairs.reduce<[number, number] | null>(
      (best, pair) =>
        best === null || cosine(pair) < cosine(best) ? pair : best,
      null
    )
    return widest ? [widest] : []
  }
  return pairs.filter(([i, k]) => {
    const n = cross3(units[i]!, units[k]!)
    const length = norm3(n)
    const sides = rays
      .filter((j) => j !== i && j !== k)
      .map((j) => dot3(n, units[j]!) / length)
    return (
      length > TOL &&
      (sides.every((d) => d >= -TOL) || sides.every((d) => d <= TOL))
    )
  })
}

/** p moved into the box, at least mx from its left and right and my from the rest. */
function keepInside(p: P2, box: Box, mx: number, my: number): P2 {
  return [
    Math.min(box.x1 - mx, Math.max(box.x0 + mx, p[0])),
    Math.min(box.y1 - my, Math.max(box.y0 + my, p[1])),
  ]
}

/**
 * The tip of an arrow from `from`, which lies in the box, toward `to`, cut where it
 * comes within `margin` of the box edge. An arrow drawn to it keeps its head in the
 * drawing, while the arrow it stands for may reach beyond.
 */
function fitInBox(from: P2, to: P2, box: Box, margin: number): P2 {
  const d = minus(to, from)
  let k = 1
  for (const [i, low, high] of [
    [0, box.x0 + margin, box.x1 - margin],
    [1, box.y0 + margin, box.y1 - margin],
  ] as const) {
    const end = from[i] + k * d[i]
    if (end > high) k = (high - from[i]) / d[i]
    else if (end < low) k = (low - from[i]) / d[i]
  }
  return along(from, d, Math.max(0, k))
}

/* ---------------------------- Label placement ----------------------------- */

/** An upright rectangle around a label or a mark: its centre and half its size. */
interface Area {
  at: P2
  half: P2
}

/** What a drawing already holds, so that a new label can keep clear of it. */
interface Room {
  box: Box
  /** Labels and frame axes. A new label stays LABEL_GAP away from them. */
  texts: Area[]
  /** Arrows and dots. A new label may come up to them but not cover them. */
  marks: Area[]
  /** Gap between a label and its mark. */
  clear: number
  /** How many things the labels placed so far cover. */
  covered: number
}

/**
 * Rough width of text in em, at least as wide as common fonts draw it: Korean fonts
 * give a Hangul syllable the full em, and m and w are wider than most letters.
 */
function textWidth(text: string): number {
  let em = 0
  for (const ch of text) {
    // A combining hat, as in x̂, takes no room of its own.
    if (/\p{M}/u.test(ch)) continue
    em += /\p{Script=Hangul}/u.test(ch)
      ? 1
      : ch === " "
        ? 0.28
        : /[mwMW]/.test(ch)
          ? 0.85
          : 0.58
  }
  return em
}

/** The area of a label as SvgLabel draws it at `at` with the given text anchor. */
function labelArea(
  at: P2,
  names: readonly Name[],
  size: number,
  anchor: "start" | "middle" | "end" = "middle"
): Area {
  const em = names.reduce(
    (sum, [base, sub], i) =>
      sum +
      (i > 0 ? 0.5 : 0) +
      textWidth(base) +
      (sub === undefined ? 0 : 0.8 * textWidth(sub)),
    0
  )
  // The text reaches 0.62 of the font size above and below its middle, and a
  // subscript 0.78 below. The area takes the larger reach both ways.
  const below = names.some(([, sub]) => sub !== undefined) ? 0.78 : 0.62
  const half: P2 = [(em * size) / 2, below * size]
  const shift = anchor === "start" ? half[0] : anchor === "end" ? -half[0] : 0
  return { at: [at[0] + shift, at[1]], half }
}

const markAt = (at: P2, half: number): Area => ({ at, half: [half, half] })

/** The smallest upright rectangle around the points. */
function bounds(points: readonly P2[]): Area {
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)]
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)]
  return {
    at: [(x0 + x1) / 2, (y0 + y1) / 2],
    half: [(x1 - x0) / 2, (y1 - y0) / 2],
  }
}

/**
 * Areas along the arrow that arrow() draws from `tail` to `tip`: small squares every
 * 0.15 or less along the shaft, then the rectangle around the head, whose base is
 * 0.9 h wide.
 */
function arrowAreas(tail: P2, tip: P2, head: number): Area[] {
  const length = length2(minus(tip, tail))
  const u = unit2(minus(tip, tail))
  if (!u) return []
  const h = Math.min(head, 0.6 * length)
  const shaft = length - h
  const n = Math.ceil(shaft / 0.15)
  const base = along(tip, u, -h)
  return [
    ...Array.from({ length: n }, (_, i) =>
      markAt(along(tail, u, (shaft * (i + 0.5)) / n), 0.03)
    ),
    bounds([
      tip,
      along(base, leftOf(u), 0.45 * h),
      along(base, leftOf(u), -0.45 * h),
    ]),
  ]
}

/** Areas closer than `gap` count as overlapping. */
const overlap = (a: Area, b: Area, gap = 0) =>
  Math.abs(a.at[0] - b.at[0]) < a.half[0] + b.half[0] + gap &&
  Math.abs(a.at[1] - b.at[1]) < a.half[1] + b.half[1] + gap

/** Space between two labels, so that "F" and "F₁" never read as one word. */
const LABEL_GAP = 0.06

const neg = (v: P2): P2 => [-v[0], -v[1]]
const dot2 = (a: P2, b: P2) => a[0] * b[0] + a[1] * b[1]
/** The unit vector halfway between the perpendicular unit vectors a and b. */
const halfway = (a: P2, b: P2): P2 => [
  (a[0] + b[0]) * Math.SQRT1_2,
  (a[1] + b[1]) * Math.SQRT1_2,
]

/** Eight ways around the unit vector u, nearest first. */
function waysAround(u: P2): P2[] {
  const l = leftOf(u)
  return [
    u,
    halfway(u, l),
    halfway(u, neg(l)),
    l,
    neg(l),
    halfway(neg(u), l),
    halfway(neg(u), neg(l)),
    neg(u),
  ]
}

/** How many labels and marks in the room the area covers. */
function covers(room: Room, area: Area): number {
  return (
    room.texts.filter((t) => overlap(area, t, LABEL_GAP)).length +
    room.marks.filter((m) => overlap(area, m)).length
  )
}

/**
 * The index of the first area that covers nothing in the room, or of the first one
 * that covers the fewest things.
 */
function choose(room: Room, areas: readonly Area[]): number {
  const counts = areas.map((a) => covers(room, a))
  return counts.indexOf(Math.min(...counts))
}

/**
 * Where a label beside `mark` may go, first choice first: room.clear away from the
 * mark in each of `ways`, then the same ways further out, twice.
 */
function labelOptions(
  room: Room,
  mark: P2,
  ways: readonly P2[],
  names: readonly Name[],
  size: number
): Area[] {
  const { half } = labelArea([0, 0], names, size)
  return [0, 0.12, 0.24].flatMap((further) =>
    ways.map((w): Area => {
      const gap = room.clear + further
      // How far the centre sits from the mark so that the edge is `gap` away.
      const ax = Math.abs(w[0])
      const ay = Math.abs(w[1])
      const reach = Math.min(
        ax > TOL ? half[0] / ax : Infinity,
        ay > TOL ? half[1] / ay : Infinity
      )
      return {
        at: keepInside(
          along(mark, w, gap + reach),
          room.box,
          half[0] + 0.02,
          half[1] + 0.02
        ),
        half,
      }
    })
  )
}

/**
 * Puts a label beside `mark` where it covers the fewest things, the first such
 * option of labelOptions. The label then joins the room. Returns its centre.
 */
function place(
  room: Room,
  mark: P2,
  ways: readonly P2[],
  names: readonly Name[],
  size: number
): P2 {
  const options = labelOptions(room, mark, ways, names, size)
  const area = options[choose(room, options)]!
  room.covered += covers(room, area)
  room.texts.push(area)
  return area.at
}

/**
 * Places the label of `mark` ahead of the labels that `rest` places. Each option of
 * labelOptions is tried in turn with `rest` after it, and the first arrangement in
 * which all of these labels cover the fewest things wins. A greedy order would give
 * the first label its best place even when that place is the only free one of a
 * later label. The given room does not change; the result holds the room with the
 * winning arrangement, for labels placed after it.
 */
function placeAhead<T>(
  room: Room,
  mark: P2,
  ways: readonly P2[],
  names: readonly Name[],
  size: number,
  rest: (room: Room) => T
): { at: P2; rest: T; room: Room } {
  let best: { at: P2; rest: T; room: Room } | null = null
  for (const area of labelOptions(room, mark, ways, names, size)) {
    const trial: Room = {
      ...room,
      texts: [...room.texts, area],
      covered: room.covered + covers(room, area),
    }
    const placed = rest(trial)
    if (!best || trial.covered < best.room.covered)
      best = { at: area.at, rest: placed, room: trial }
    // These labels cover nothing: no later option can do better. This also keeps a
    // drag of the wrench drawing quick, since the first options usually do.
    if (best.room.covered === room.covered) break
  }
  return best!
}

interface PlacedLabel {
  at: P2
  names: Name[]
  /** The contact that every name belongs to, or null for a mix. */
  owner: number | null
}

/**
 * Labels for the tips of arrows that start at `origin`. Tips closer than `near` share
 * one label. A label goes away from the centre of all tips, or to the left of its
 * arrow when the tip lies near that centre, and turns aside from what the room
 * already holds.
 */
function labelTips(
  room: Room,
  origin: P2,
  tips: readonly P2[],
  names: readonly Name[],
  owners: readonly number[],
  size: number,
  near: number
): PlacedLabel[] {
  const centre: P2 = [0, 0]
  for (const tip of tips) {
    centre[0] += tip[0] / tips.length
    centre[1] += tip[1] / tips.length
  }
  const groups: { tip: P2; members: number[] }[] = []
  tips.forEach((tip, i) => {
    const group = groups.find((g) => length2(minus(g.tip, tip)) < near)
    if (group) group.members.push(i)
    else groups.push({ tip, members: [i] })
  })
  return groups.map(({ tip, members }) => {
    const away = minus(tip, centre)
    const out =
      length2(away) > near / 2
        ? unit2(away)!
        : leftOf(unit2(minus(tip, origin)) ?? [0, -1])
    const groupNames = members.map((i) => names[i]!)
    const first = owners[members[0]!]!
    return {
      at: place(room, tip, waysAround(out), groupNames, size),
      names: groupNames,
      owner: members.every((i) => owners[i] === first) ? first : null,
    }
  })
}

/**
 * Ways for the label of an arrow from `tail` to `tip`, first choice first: beside the
 * head on the side that faces `inside`, or beyond the tip. None points straight back
 * along the shaft, where the label would cover the arrow.
 */
function arrowWays(
  tail: P2,
  tip: P2,
  inside: P2,
  first: "beside" | "beyond"
): P2[] {
  const shaft = unit2(minus(tip, tail)) ?? [0, -1]
  const left = leftOf(shaft)
  // At dot2 = 0 the arrow runs along `inside`, and either side does.
  const inward = dot2(left, inside) > TOL ? left : neg(left)
  const outward = neg(inward)
  const back = [halfway(inward, neg(shaft)), halfway(outward, neg(shaft))]
  return first === "beside"
    ? [
        inward,
        halfway(inward, shaft),
        shaft,
        halfway(outward, shaft),
        outward,
        ...back,
      ]
    : [
        shaft,
        halfway(shaft, inward),
        halfway(shaft, outward),
        inward,
        outward,
        ...back,
      ]
}

const ownerTone = (owner: number | null): Tone | undefined =>
  owner === null ? undefined : owner === 0 ? "contact1" : "contact2"

/* --------------------------------- Labels --------------------------------- */

/**
 * Text in a drawing, such as "F₁, F₂", on a halo in the background colour so that it
 * stays readable where it crosses a line. Text takes no vector-effect, so the halo
 * width is in viewBox units.
 */
function SvgLabel({
  at,
  names,
  size,
  halo,
  tone,
  bold = false,
  anchor = "middle",
}: {
  at: P2
  names: readonly Name[]
  size: number
  halo: number
  tone?: Tone
  bold?: boolean
  anchor?: "start" | "middle" | "end"
}) {
  const drop = svgNum(size * 0.3)
  // A subscript lowers the glyphs after it too, so the next letter moves back up.
  const spans: ReactNode[] = []
  let lowered = false
  names.forEach(([base, sub], i) => {
    spans.push(
      <tspan key={`b${i}`} dy={lowered ? -drop : undefined}>
        {i > 0 ? `, ${base}` : base}
      </tspan>
    )
    lowered = sub !== undefined
    if (sub !== undefined)
      spans.push(
        <tspan key={`s${i}`} fontSize={svgNum(size * 0.8)} dy={drop}>
          {sub}
        </tspan>
      )
  })
  return (
    <text
      className="svg-label"
      x={svgNum(at[0])}
      y={svgNum(at[1])}
      fontSize={size}
      fontWeight={bold ? 700 : undefined}
      textAnchor={anchor}
      dominantBaseline="central"
      strokeWidth={halo}
      style={tone ? { fill: `var(--fr-${tone})` } : undefined}
    >
      {spans}
      <style jsx>{`
        .svg-label {
          fill: currentColor;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-linejoin: round;
          pointer-events: none;
        }
      `}</style>
    </text>
  )
}

/* ------------------------------- Plane view ------------------------------- */

/** Drawn length per unit force: an edge force reaches 0.7 along its normal. */
const FORCE_SCALE = 0.7
/**
 * Cones and wrench cones are shaded up to the normal force 2, the largest c, so that
 * the chosen force and its wrench always stay inside the shaded part.
 */
const REACH = 2
const PLANE_HALF_WIDTH = 2.2
const PLANE_HEIGHT = 2.55
/** Upper edge of the plane drawing in model units (y up). */
const PLANE_TOP: Record<Scene, number> = { one: 1.15, two: 1.65 }
// 4.4 units across about 324 px on a 390 px page, 74 px per unit: PLANE_FONT is
// 14.7 px with 11.8 px subscripts, and the halo is 3 px.
const PLANE_FONT = 0.2
const PLANE_HALO = 0.04
const PLANE_HEAD = 0.14
const PLANE_CLEAR = 0.07
/** Room between an arrow tip and the drawing edge, more than half a head's width. */
const PLANE_FIT = 0.08

/**
 * Where the words for the moment reference point may go, in model units, first
 * choice first. Only the frame origin of the disk lies where f can reach, at large
 * c: then the words move to the right of the frame, or below it.
 */
const ABOUT_TEXT: Record<
  Scene,
  Record<About, readonly { at: Vec2; anchor: "start" | "middle" | "end" }[]>
> = {
  one: {
    origin: [
      { at: [-0.12, 0.22], anchor: "end" },
      { at: [0.14, 0.32], anchor: "start" },
      { at: [-0.12, -0.22], anchor: "end" },
    ],
    contact: [{ at: [0, -1.24], anchor: "middle" }],
  },
  two: {
    origin: [{ at: [0, -0.26], anchor: "middle" }],
    contact: [{ at: [-1.22, -0.26], anchor: "end" }],
  },
}

/** Names of the frame axes: x with a combining hat, and the precomposed y hat. */
const AXIS_NAMES = { x: "x̂", y: "ŷ" } as const

/**
 * Places for the labels of the frame axes, in model units, first choice first. A
 * label moves on only where an arrow would cover it: f at large c crosses the x
 * label of the disk, and at large μ the inner edges f₂ and f₃ of the bar meet over
 * the y label.
 */
const FRAME_TEXT: Record<Scene, Record<"x" | "y", readonly Vec2[]>> = {
  one: {
    x: [
      [0.72, 0],
      [0.64, 0.2],
      [0.64, -0.2],
      [0.92, 0],
    ],
    y: [[0, 0.72]],
  },
  two: {
    x: [[0.68, -0.15]],
    y: [
      [0, 0.74],
      [-0.17, 0.3],
      [0.17, 0.3],
    ],
  },
}

/** The ground under the disk: the floor line at y = -1 with short hatches below. */
const HATCH = Array.from(
  { length: 21 },
  (_, i) => `M ${svgNum(-2.2 + 0.22 * i)} 1 l -0.14 0.16`
).join(" ")

function PlaneView({
  scene,
  mu,
  contacts,
  coneEdges,
  about,
  aboutChoice,
  force,
  label,
}: {
  scene: Scene
  mu: number
  contacts: readonly PlanarContact[]
  /** The edge forces of each contact, with the normal force 1. */
  coneEdges: readonly (readonly [Vec2, Vec2])[]
  about: Vec2
  aboutChoice: About
  /** The chosen force, applied at the first contact. */
  force: Vec2
  label: string
}) {
  const top = PLANE_TOP[scene]
  const box: Box = {
    x0: -PLANE_HALF_WIDTH,
    x1: PLANE_HALF_WIDTH,
    y0: -top,
    y1: PLANE_HEIGHT - top,
  }
  /** The point p + k v in SVG coordinates. */
  const at = (p: Vec2, v: Vec2, k: number): P2 =>
    toSvg([p[0] + k * v[0], p[1] + k * v[1]])

  const first = contacts[0]!
  const tail = toSvg(first.p)
  // In the bar scene f reaches past the left edge at large μ, c and s.
  const tip = fitInBox(tail, at(first.p, force, FORCE_SCALE), box, PLANE_FIT)
  const forceArrow = arrow(tail, tip, PLANE_HEAD)
  // The line of the force, long enough to cross the whole drawing.
  const direction = unit2(force)
  const forceLine =
    direction && svgLine(at(first.p, direction, -6), at(first.p, direction, 6))

  const tips = contacts.map((contact, j) =>
    coneEdges[j]!.map((e) => at(contact.p, e, FORCE_SCALE))
  )
  const edges = contacts.flatMap((contact, j) =>
    tips[j]!.map((t, i) => ({
      key: 2 * j + i,
      owner: j,
      arrow: arrow(toSvg(contact.p), t, PLANE_HEAD),
    }))
  )

  const xAxis = arrow([0, 0], toSvg([0.55, 0]), PLANE_HEAD)
  const yAxis = arrow([0, 0], toSvg([0, 0.55]), PLANE_HEAD)
  const contactTexts =
    scene === "two"
      ? contacts.map((contact, j) => ({
          at: toSvg([contact.p[0] + (j === 0 ? -0.22 : 0.22), -0.62]),
          anchor: j === 0 ? ("end" as const) : ("start" as const),
          names: [[`접촉 ${j + 1}`]] as Name[],
        }))
      : []

  // Labels that move go where they cover no other label, arrow or frame axis.
  const room: Room = {
    box,
    clear: PLANE_CLEAR,
    covered: 0,
    texts: [],
    marks: [
      ...contacts.map((contact) => markAt(toSvg(contact.p), 0.06)),
      ...contacts.flatMap((contact, j) =>
        tips[j]!.flatMap((t) => arrowAreas(toSvg(contact.p), t, PLANE_HEAD))
      ),
      ...arrowAreas(tail, tip, PLANE_HEAD),
      markAt(toSvg(about), 0.1),
    ],
  }
  // The frame labels go first, each to its first place that no arrow covers.
  const frameTexts = (["x", "y"] as const).map((axis) => {
    const names: Name[] = [[AXIS_NAMES[axis]]]
    const options = FRAME_TEXT[scene][axis].map((p) =>
      labelArea(toSvg(p), names, PLANE_FONT)
    )
    const area = options[choose(room, options)]!
    room.texts.push(area)
    return { axis, names, at: area.at }
  })
  room.texts.push(
    ...contactTexts.map((t) => labelArea(t.at, t.names, PLANE_FONT, t.anchor)),
    { at: [0.28, 0], half: [0.28, 0.05] },
    { at: [0, -0.28], half: [0.05, 0.28] }
  )
  const labelEdges = (r: Room) =>
    contacts.flatMap((contact, j) =>
      labelTips(
        r,
        toSvg(contact.p),
        tips[j]!,
        [
          ["f", String(2 * j + 1)],
          ["f", String(2 * j + 2)],
        ],
        [j, j],
        PLANE_FONT,
        0.25
      )
    )
  // The label of f goes beside its head on the side of the cone's axis, where the
  // edge labels outside the cone leave room. In a narrow cone the three heads crowd
  // together, so the label of f and the edge labels are placed together.
  const placed = forceArrow
    ? placeAhead(
        room,
        tip,
        arrowWays(tail, tip, toSvg(contactAxes(first.normalAngle).n), "beside"),
        [["f"]],
        PLANE_FONT,
        labelEdges
      )
    : { at: null, rest: labelEdges(room), room }
  const { at: forceText, rest: edgeLabels } = placed
  const aboutOptions = ABOUT_TEXT[scene][aboutChoice]
  const aboutText =
    aboutOptions[
      choose(
        placed.room,
        aboutOptions.map((o) =>
          labelArea(toSvg(o.at), [["기준점"]], PLANE_FONT, o.anchor)
        )
      )
    ]!

  return (
    <div className="plane-view">
      <svg
        className="drawing"
        viewBox={svgViewBox(box.x0, box.y0, box.x1 - box.x0, PLANE_HEIGHT)}
        role="img"
        aria-label={label}
      >
        {scene === "one" ? (
          <>
            <path className="hatch" d={HATCH} />
            <line className="floor" {...svgLine([-2.2, 1], [2.2, 1])} />
            <circle className="body" cx={0} cy={0} r={1} />
          </>
        ) : (
          <>
            {contacts.map((contact) => (
              <rect
                key={contact.p[0]}
                className="finger"
                x={svgNum(contact.p[0] - 0.13)}
                y={0}
                width={0.26}
                height={1.2}
                rx={0.13}
              />
            ))}
            <rect
              className="body"
              x={-1.75}
              y={-0.45}
              width={3.5}
              height={0.45}
            />
          </>
        )}

        {contacts.map((contact, j) => (
          <polygon
            key={j}
            className="cone"
            points={svgPoints(
              coneTriangle(
                contact.p,
                contact.normalAngle,
                mu,
                FORCE_SCALE * REACH
              ).map(toSvg)
            )}
          />
        ))}

        {forceLine && <line className="force-line" {...forceLine} />}

        {[xAxis, yAxis].map(
          (axis, i) =>
            axis && (
              <g key={i}>
                <line className="frame" {...axis.line} />
                <polygon className="frame-head" points={axis.head} />
              </g>
            )
        )}

        {edges.map(
          ({ key, owner, arrow: a }) =>
            a && (
              <g key={key} style={{ color: `var(--fr-contact${owner + 1})` }}>
                <line className="edge" {...a.line} />
                <polygon className="head" points={a.head} />
              </g>
            )
        )}

        {forceArrow && (
          <g style={{ color: "var(--fr-force)" }}>
            <line className="force" {...forceArrow.line} />
            <polygon className="head" points={forceArrow.head} />
          </g>
        )}

        {contacts.map((contact, j) => (
          <circle
            key={j}
            className="contact"
            style={{ fill: `var(--fr-contact${j + 1})` }}
            {...svgCircle(toSvg(contact.p), 0.045)}
          />
        ))}

        <circle className="about-ring" {...svgCircle(toSvg(about), 0.08)} />
        <circle className="about-dot" {...svgCircle(toSvg(about), 0.025)} />

        {frameTexts.map((t) => (
          <SvgLabel
            key={t.axis}
            at={t.at}
            names={t.names}
            size={PLANE_FONT}
            halo={PLANE_HALO}
            tone="muted"
          />
        ))}
        {contactTexts.map((t, j) => (
          <SvgLabel
            key={j}
            at={t.at}
            names={t.names}
            size={PLANE_FONT}
            halo={PLANE_HALO}
            tone={j === 0 ? "contact1" : "contact2"}
            anchor={t.anchor}
          />
        ))}
        <SvgLabel
          at={toSvg(aboutText.at)}
          names={[["기준점"]]}
          size={PLANE_FONT}
          halo={PLANE_HALO}
          anchor={aboutText.anchor}
        />
        {edgeLabels.map((l, i) => (
          <SvgLabel
            key={i}
            at={l.at}
            names={l.names}
            size={PLANE_FONT}
            halo={PLANE_HALO}
            tone={ownerTone(l.owner)}
          />
        ))}
        {forceText && (
          <SvgLabel
            at={forceText}
            names={[["f"]]}
            size={PLANE_FONT}
            halo={PLANE_HALO}
            tone="force"
            bold
          />
        )}
      </svg>
      <style jsx>{`
        .plane-view {
          min-width: 0;
        }
        .drawing {
          display: block;
          width: 100%;
          height: auto;
          max-width: 30rem;
          margin: 0 auto;
        }
        .drawing line,
        .drawing polygon,
        .drawing path,
        .drawing circle,
        .drawing rect {
          vector-effect: non-scaling-stroke;
        }
        .hatch {
          fill: none;
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .floor {
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
        }
        .body {
          fill: var(--fr-body);
          stroke: var(--fr-faint);
          stroke-width: 1.5px;
        }
        .finger {
          fill: color-mix(in srgb, var(--fr-weight) 30%, transparent);
          stroke: var(--fr-weight);
          stroke-width: 1.5px;
        }
        .cone {
          fill: color-mix(in srgb, var(--fr-cone) 18%, transparent);
          stroke: color-mix(in srgb, var(--fr-cone) 70%, transparent);
          stroke-width: 1px;
          stroke-linejoin: round;
        }
        .force-line {
          stroke: var(--fr-force);
          stroke-width: 1.25px;
          stroke-dasharray: 6 4;
        }
        .frame {
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
        }
        .frame-head {
          fill: var(--fr-muted);
        }
        .edge {
          stroke: currentColor;
          stroke-width: 2.5px;
          stroke-linecap: round;
        }
        .force {
          stroke: currentColor;
          stroke-width: 3px;
          stroke-linecap: round;
        }
        .head {
          fill: currentColor;
        }
        .contact {
          stroke: var(--fr-gap);
          stroke-width: 1px;
        }
        .about-ring {
          fill: none;
          stroke: currentColor;
          stroke-width: 2px;
        }
        .about-dot {
          fill: currentColor;
        }
      `}</style>
    </div>
  )
}

/* ------------------------------ Wrench view ------------------------------- */

/**
 * View box of the wrench space around its origin. Every edge wrench has f_y > 0,
 * which the starting view draws to the right, so the box reaches further right than
 * left. A turned view may push the far end of the shaded cone out of the box.
 */
const WRENCH_BOX: Box = { x0: -1.7, x1: 2.3, y0: -2, y1: 2 }
/**
 * The longest edge wrench is drawn this long, so every edge arrow fits in
 * WRENCH_BOX in any view. The shaded cone is REACH times as long, 2.2: in the
 * starting view both scenes fit in WRENCH_BOX.
 */
const EDGE_LENGTH = 1.1
const AXIS_LENGTH = 1.7
/** Room between an arrow tip and the drawing edge, more than half a head's width. */
const WRENCH_FIT = 0.08
/** Grid of the plane m_z = 0, which shows where the moment changes sign. */
const GRID_EXTENT = 1.2
const GRID = [-1.2, -0.6, 0.6, 1.2]
// 4 units across about 324 px on a 390 px page, 81 px per unit: WRENCH_FONT is
// 14.6 px with 11.7 px subscripts, and the halo is 3 px.
const WRENCH_FONT = 0.18
const WRENCH_HALO = 0.037
const WRENCH_HEAD = 0.13
const WRENCH_CLEAR = 0.07

/** Axes of the wrench space in the textbook's order (m_z, f_x, f_y). */
const WRENCH_AXES: { key: string; name: Name; e: Vec3 }[] = [
  { key: "mz", name: ["m", "z"], e: [1, 0, 0] },
  { key: "fx", name: ["f", "x"], e: [0, 1, 0] },
  { key: "fy", name: ["f", "y"], e: [0, 0, 1] },
]

function WrenchView({
  edges,
  owners,
  sides,
  wrench,
  c,
  label,
}: {
  /** Edge wrenches (m_z, f_x, f_y). */
  edges: readonly Vec3[]
  /** The contact of each edge wrench. */
  owners: readonly number[]
  /** Pairs of edge wrenches that bound the flat sides of the cone. */
  sides: readonly (readonly [number, number])[]
  /** Wrench of the chosen force. */
  wrench: Vec3
  /** Normal force of the chosen force. Its ray ends where F lies at c = REACH. */
  c: number
  label: string
}) {
  const orbit = useOrbit()
  /** A wrench on screen as the textbook draws it: m_z up, f_x lower left, f_y right. */
  const screen = (w: Vec3): P2 => project([w[1], w[2], w[0]], orbit.view)
  // One scale for every wrench, so that F_i and F keep their proportions.
  const scale = EDGE_LENGTH / Math.max(...edges.map(norm3))
  const at = (w: Vec3, k = 1): P2 => screen(times3(w, scale * k))
  const origin = screen([0, 0, 0])
  const box = WRENCH_BOX

  // A turned view can point an axis, or F at large c, past the edge of the box.
  // Their arrows end at the edge so that the heads stay in sight.
  const axisTips = WRENCH_AXES.map(({ e }) =>
    fitInBox(origin, screen(times3(e, AXIS_LENGTH)), box, WRENCH_FIT)
  )
  const tips = edges.map((w) => at(w))
  const tip = fitInBox(origin, at(wrench), box, WRENCH_FIT)
  const chosen = arrow(origin, tip, WRENCH_HEAD)
  // Axis labels first, then F's label together with the edge labels.
  const room: Room = {
    box,
    clear: WRENCH_CLEAR,
    covered: 0,
    texts: [],
    marks: [
      markAt(origin, 0.06),
      ...[...axisTips, ...tips, tip].flatMap((t) =>
        arrowAreas(origin, t, WRENCH_HEAD)
      ),
    ],
  }
  const axisLabels = WRENCH_AXES.map(({ key, name }, i) => ({
    key,
    name,
    at: place(
      room,
      axisTips[i]!,
      waysAround(unit2(minus(axisTips[i]!, origin)) ?? [0, -1]),
      [name],
      WRENCH_FONT
    ),
  }))
  const labelEdges = (r: Room) =>
    labelTips(
      r,
      origin,
      tips,
      edges.map((_, i): Name => ["F", String(i + 1)]),
      owners,
      WRENCH_FONT,
      0.27
    )
  // F lies in the fan of the first contact, whose middle is (F1 + F2)/2, the wrench
  // of the normal force. Its label goes beyond the tip, or to the side of that middle.
  // F moves with every control and often ends between two edge tips, so its label
  // and the edge labels are placed together.
  const middle: P2 = [
    (tips[0]![0] + tips[1]![0]) / 2 - origin[0],
    (tips[0]![1] + tips[1]![1]) / 2 - origin[1],
  ]
  const { at: chosenText, rest: edgeLabels } = chosen
    ? placeAhead(
        room,
        tip,
        arrowWays(origin, tip, middle, "beyond"),
        [["F"]],
        WRENCH_FONT,
        labelEdges
      )
    : { at: null, rest: labelEdges(room) }

  return (
    <div className="wrench-view">
      <svg
        className="drawing"
        viewBox={svgViewBox(box.x0, box.y0, box.x1 - box.x0, box.y1 - box.y0)}
        role="img"
        tabIndex={0}
        aria-label={label}
        {...orbit.handlers}
      >
        {GRID.map((g) => (
          <g key={g}>
            <line
              className="grid"
              {...svgLine(
                screen([0, g, -GRID_EXTENT]),
                screen([0, g, GRID_EXTENT])
              )}
            />
            <line
              className="grid"
              {...svgLine(
                screen([0, -GRID_EXTENT, g]),
                screen([0, GRID_EXTENT, g])
              )}
            />
          </g>
        ))}

        {WRENCH_AXES.map(({ key, e }, i) => {
          const head = arrow(origin, axisTips[i]!, WRENCH_HEAD)
          return (
            <g key={key}>
              <line
                className="axis-back"
                {...svgLine(origin, screen(times3(e, -AXIS_LENGTH)))}
              />
              {head && (
                <>
                  <line className="axis" {...head.line} />
                  <polygon className="axis-head" points={head.head} />
                </>
              )}
            </g>
          )
        })}

        {sides.map(([i, k]) => (
          <polygon
            key={`${i}-${k}`}
            className="side"
            points={svgPoints([
              origin,
              at(edges[i]!, REACH),
              at(edges[k]!, REACH),
            ])}
          />
        ))}

        {edges.map((_, i) => {
          const a = arrow(origin, tips[i]!, WRENCH_HEAD)
          return (
            a && (
              <g
                key={i}
                style={{ color: `var(--fr-contact${owners[i]! + 1})` }}
              >
                <line className="edge" {...a.line} />
                <polygon className="head" points={a.head} />
              </g>
            )
          )
        })}

        <line className="ray" {...svgLine(origin, at(wrench, REACH / c))} />
        {chosen && (
          <g style={{ color: "var(--fr-force)" }}>
            <line className="chosen" {...chosen.line} />
            <polygon className="head" points={chosen.head} />
          </g>
        )}

        {axisLabels.map((a) => (
          <SvgLabel
            key={a.key}
            at={a.at}
            names={[a.name]}
            size={WRENCH_FONT}
            halo={WRENCH_HALO}
            tone="muted"
          />
        ))}
        {edgeLabels.map((l, i) => (
          <SvgLabel
            key={i}
            at={l.at}
            names={l.names}
            size={WRENCH_FONT}
            halo={WRENCH_HALO}
            tone={ownerTone(l.owner)}
          />
        ))}
        {chosenText && (
          <SvgLabel
            at={chosenText}
            names={[["F"]]}
            size={WRENCH_FONT}
            halo={WRENCH_HALO}
            tone="force"
            bold
          />
        )}
      </svg>
      <p className="caption">
        렌치 원뿔은 원점에서 시작하는 반직선의 모임입니다. 끝없이 뻗지만 일정한
        길이까지만 그렸습니다.
      </p>
      <p className="hint">
        그림을 드래그하거나, 그림을 누른 뒤 화살표 키로 보는 방향을 바꿉니다.{" "}
        <button type="button" className="reset" onClick={orbit.reset}>
          시점 초기화
        </button>
      </p>
      <style jsx>{`
        .wrench-view {
          min-width: 0;
        }
        .drawing {
          display: block;
          width: 100%;
          height: auto;
          max-width: 26rem;
          margin: 0 auto;
          touch-action: none;
          user-select: none;
          -webkit-user-select: none;
          cursor: grab;
        }
        /* Chrome rings an SVG that a drag focused. Only keyboard focus shows. */
        .drawing:focus {
          outline: none;
        }
        .drawing:focus-visible {
          outline: 2px solid var(--fr-accent);
          outline-offset: 2px;
        }
        .drawing line,
        .drawing polygon {
          vector-effect: non-scaling-stroke;
        }
        .grid {
          stroke: var(--fr-border);
          stroke-width: 1px;
        }
        .axis {
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
        }
        .axis-back {
          stroke: var(--fr-faint);
          stroke-width: 1.25px;
          stroke-dasharray: 4 4;
        }
        .axis-head {
          fill: var(--fr-muted);
        }
        .side {
          fill: color-mix(in srgb, var(--fr-cone) 16%, transparent);
          stroke: color-mix(in srgb, var(--fr-cone) 75%, transparent);
          stroke-width: 1px;
          stroke-linejoin: round;
        }
        .edge {
          stroke: currentColor;
          stroke-width: 2.5px;
          stroke-linecap: round;
        }
        .chosen {
          stroke: currentColor;
          stroke-width: 3px;
          stroke-linecap: round;
        }
        .head {
          fill: currentColor;
        }
        .ray {
          stroke: var(--fr-force);
          stroke-width: 1.25px;
          stroke-dasharray: 5 4;
        }
        .caption,
        .hint {
          margin: 0.4rem 0 0;
          font-size: 0.8rem;
          color: var(--fr-muted);
        }
        .reset {
          margin-left: 0.25rem;
          padding: 0.15rem 0.5rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
      `}</style>
    </div>
  )
}

/* --------------------------------- Widget --------------------------------- */

export function WrenchCone() {
  const id = useId()
  const [scene, setScene] = useState<Scene>("one")
  const [mu, setMu] = useState(START.mu)
  const [aboutChoice, setAboutChoice] = useState<About>("origin")
  const [s, setS] = useState(START.s)
  const [c, setC] = useState(START.c)

  const contacts = CONTACTS[scene]
  const first = contacts[0]!
  const about: Vec2 = aboutChoice === "origin" ? [0, 0] : first.p
  const coneEdges = contacts.map((contact) =>
    planarConeEdges(contact.normalAngle, mu)
  )
  const [f1, f2] = coneEdges[0]!
  // The chosen force at the first contact, f = c (k1 f1 + k2 f2): s = 1 gives f1 and
  // s = -1 gives f2.
  const built: Vec2 = [(1 + s) / 2, (1 - s) / 2]
  const force: Vec2 = [
    c * (built[0] * f1[0] + built[1] * f2[0]),
    c * (built[0] * f1[1] + built[1] * f2[1]),
  ]
  // The readout splits f back into the edges with friction.ts. With mu = 0 the edges
  // coincide and any split works, so it keeps the weights that built f.
  const split = mu > 0 ? planarConeWeights(force, first.normalAngle, mu) : null
  const [k1, k2] = split ? [split[0] / c, split[1] / c] : built
  const arm: Vec2 = [first.p[0] - about[0], first.p[1] - about[1]]
  const wrench = planarWrench(arm, force)
  const edges = graspWrenches(contacts, mu, about)
  const owners = contacts.flatMap((_, j) => [j, j])
  const sides = coneSides(edges)
  const rank = rank3(edges)
  const spans = positivelySpans3(edges)
  const allUp = edges.every((w) => w[2] > 0)
  const alpha = frictionAngle(mu)

  let tone: "stick" | "slip" | "neutral"
  let verdict: ReactNode
  let summary: string
  if (scene === "one") {
    tone = "neutral"
    summary =
      sides.length > 0
        ? "렌치 원뿔은 F₁과 F₂ 사이의 부채꼴입니다."
        : "μ = 0이라서 F₁과 F₂가 겹치고, 렌치 원뿔이 반직선 하나로 줄어듭니다."
    verdict = (
      <>
        렌치 원뿔은 F<sub>1</sub>과 F<sub>2</sub> 사이의 부채꼴입니다. 이 접촉
        하나로 물체에 줄 수 있는 렌치는 모두 이 안에 있습니다.
        {sides.length === 0 && (
          <>
            {" "}
            지금은 μ = 0이라서 F<sub>1</sub>과 F<sub>2</sub>가 겹치고, 부채꼴이
            반직선 하나로 줄어듭니다.
          </>
        )}
      </>
    )
  } else if (spans) {
    tone = "stick"
    summary = "합성 렌치 원뿔이 렌치 공간 전체입니다."
    verdict = "합성 렌치 원뿔이 렌치 공간 전체입니다. force closure입니다."
  } else {
    tone = "slip"
    summary = `합성 렌치 원뿔은 렌치 공간 전체가 아닙니다.${
      rank < 3
        ? ` 네 모서리 렌치가 한 평면에 놓여(rank ${rank}) 합성 렌치 원뿔이 부채꼴로 납작해집니다.`
        : ""
    }`
    verdict = (
      <>
        합성 렌치 원뿔은 렌치 공간 전체가 아닙니다.
        {rank < 3 && (
          <>
            {" "}
            네 모서리 렌치가 한 평면에 놓여(rank {rank}) 합성 렌치 원뿔이
            부채꼴로 납작해집니다.
          </>
        )}{" "}
        {allUp ? (
          <>
            모든 모서리 렌치의 f<sub>y</sub>가 양수라서 물체를 아래로 당기는
            렌치는 어떤 조합으로도 만들 수 없습니다. force closure가 아닙니다.
          </>
        ) : (
          "force closure가 아닙니다."
        )}
      </>
    )
  }

  const aboutName =
    aboutChoice === "origin"
      ? "좌표계 원점"
      : scene === "one"
        ? "접촉점"
        : "왼쪽 접촉점"
  const direction = DIRECTIONS.find((o) => o.s === s)?.value ?? null

  const planeLegend: LegendItem[] = [
    { tone: "cone", shape: "fill", label: "마찰 원뿔" },
    {
      tone: "contact1",
      shape: "line",
      label: (
        <span>
          모서리 힘 f<sub>1</sub>, f<sub>2</sub>
          {scene === "two" && " (접촉 1)"}
        </span>
      ),
    },
    ...(scene === "two"
      ? [
          {
            tone: "contact2",
            shape: "line",
            label: (
              <span>
                f<sub>3</sub>, f<sub>4</sub> (접촉 2)
              </span>
            ),
          } satisfies LegendItem,
        ]
      : []),
    { tone: "force", shape: "line", label: "고른 힘 f" },
    { tone: "force", shape: "dash", label: "f를 따라 그은 직선" },
  ]
  const wrenchLegend: LegendItem[] = [
    {
      tone: "cone",
      shape: "fill",
      label: scene === "one" ? "렌치 원뿔" : "합성 렌치 원뿔",
    },
    {
      tone: "contact1",
      shape: "line",
      label: (
        <span>
          모서리 렌치 F<sub>1</sub>, F<sub>2</sub>
          {scene === "two" && " (접촉 1)"}
        </span>
      ),
    },
    ...(scene === "two"
      ? [
          {
            tone: "contact2",
            shape: "line",
            label: (
              <span>
                F<sub>3</sub>, F<sub>4</sub> (접촉 2)
              </span>
            ),
          } satisfies LegendItem,
        ]
      : []),
    { tone: "force", shape: "line", label: "고른 힘의 렌치 F" },
    {
      tone: "force",
      shape: "dash",
      label: "F의 반직선: c를 바꾸면 F가 이 위를 움직입니다",
    },
  ]

  const facts = [
    {
      term: "마찰각(friction angle) α",
      value: `${fmtDeg(alpha)} (tan α = μ)`,
    },
    {
      term: (
        <>
          가중치 k<sub>1</sub>, k<sub>2</sub>
        </>
      ),
      value: `${num(k1)}, ${num(k2)}`,
    },
    {
      term: "고른 힘 f",
      value: (
        <>
          {tuple(force)} = {fmt(c, 2)} × ({num(k1)} f<sub>1</sub> + {num(k2)} f
          <sub>2</sub>)
        </>
      ),
    },
    { term: "p = 접촉점 − 기준점", value: tuple(arm) },
    {
      term: (
        <>
          모멘트 m<sub>z</sub>
        </>
      ),
      value: (
        <>
          p<sub>x</sub> f<sub>y</sub> − p<sub>y</sub> f<sub>x</sub> = (
          {num(arm[0])})({num(force[1])}) − ({num(arm[1])})({num(force[0])}) ={" "}
          {num(wrench[0])}
        </>
      ),
    },
    {
      term: "렌치 F",
      value: (
        <>
          {tuple(wrench)} = {fmt(c, 2)} × ({num(k1)} F<sub>1</sub> + {num(k2)} F
          <sub>2</sub>)
        </>
      ),
    },
    ...(scene === "two"
      ? [{ term: "모서리 렌치 네 개의 rank", value: String(rank) }]
      : []),
  ]

  const sceneWords =
    scene === "one"
      ? "바닥에 놓인 원판과 접촉점 하나"
      : "두 손가락 위에 놓인 막대와 접촉점 둘"

  return (
    <FrictionFigure label="렌치 원뿔 실습">
      <figcaption className="intro">
        좌표계를 정하면 접촉점(contact point) p의 접촉 힘(contact force) f를
        렌치(wrench) F = (m<sub>z</sub>, f<sub>x</sub>, f<sub>y</sub>)로 쓸 수
        있습니다. 모멘트(moment) m<sub>z</sub>는 기준점에 따라 달라집니다. 마찰
        원뿔(friction cone)의 두 모서리 힘은 렌치 공간(wrench space)의 반직선 두
        개가 됩니다. 두 렌치의 positive span, 곧 음이 아닌 수를 곱해 더한 렌치
        전체가 렌치 원뿔(wrench cone)입니다. 접촉이 둘이면 네 렌치가 합성 렌치
        원뿔(composite wrench cone)을 만듭니다. 마찰 계수(friction coefficient)
        μ가 클수록 원뿔이 넓어집니다. 모서리 힘 f<sub>i</sub>는 법선력(normal
        force)을 1로 잡았습니다.
      </figcaption>
      <div className="layout">
        <div className="plane">
          <div className="title">평면: 접촉 힘과 마찰 원뿔</div>
          <PlaneView
            scene={scene}
            mu={mu}
            contacts={contacts}
            coneEdges={coneEdges}
            about={about}
            aboutChoice={aboutChoice}
            force={force}
            label={`${sceneWords}의 평면 그림. 마찰 계수 μ ${fmt(mu, 2)}, 마찰각 ${fmtDeg(alpha)}. 접촉 1의 고른 힘 f는 (${num(force[0], 2)}, ${num(force[1], 2)})이고, 모멘트 기준점은 ${aboutName}입니다.`}
          />
          <Legend items={planeLegend} />
        </div>

        <div className="controls">
          <fieldset>
            {/* "Scene" is the learner's own spelling (AGENTS.md, glossary.md). */}
            <legend>Scene과 힘</legend>
            <RadioChoices
              name={`${id}-scene`}
              label="Scene"
              value={scene}
              options={SCENES}
              onChange={setScene}
            />
            <RangeField
              id={`${id}-mu`}
              label="마찰 계수 μ"
              value={mu}
              min={0}
              max={1.5}
              step={0.01}
              display={fmt(mu, 2)}
              onChange={setMu}
            />
            <RadioChoices
              name={`${id}-about`}
              label="모멘트 기준점"
              value={aboutChoice}
              options={[
                { value: "origin", label: "좌표계 원점" },
                {
                  value: "contact",
                  label: scene === "one" ? "접촉점" : "왼쪽 접촉점",
                },
              ]}
              onChange={setAboutChoice}
            />
            <RangeField
              id={`${id}-s`}
              label="힘의 방향 s"
              value={s}
              min={-1}
              max={1}
              step={0.01}
              display={num(s, 2)}
              onChange={setS}
            />
            <Choices
              label="s 고르기"
              value={direction}
              options={DIRECTIONS}
              onChange={(d) => setS(DIRECTIONS.find((o) => o.value === d)!.s)}
            />
            {/* c scales f, but |f| = c √(1 + (μ s)²): c is the normal force of f. */}
            <RangeField
              id={`${id}-c`}
              label="법선력 c"
              value={c}
              min={0.2}
              max={2}
              step={0.05}
              display={fmt(c, 2)}
              onChange={setC}
            />
            <p className="note">
              접촉 1의 힘은 f = c (k<sub>1</sub> f<sub>1</sub> + k<sub>2</sub> f
              <sub>2</sub>)이고, k<sub>1</sub> = (1 + s)/2, k<sub>2</sub> = (1 −
              s)/2입니다. k<sub>1</sub> + k<sub>2</sub> = 1이므로 f의 법선력은
              c입니다. 두 가중치가 0 이상이므로 f는 마찰 원뿔 안에 있습니다.
            </p>
          </fieldset>
        </div>

        <div className="wrench">
          <div className="title">
            렌치 공간 (m<sub>z</sub>, f<sub>x</sub>, f<sub>y</sub>)
          </div>
          <WrenchView
            edges={edges}
            owners={owners}
            sides={sides}
            wrench={wrench}
            c={c}
            label={`렌치 공간 그림. 모서리 렌치 ${edges
              .map((w, i) => `F${SUBSCRIPT[i + 1]} ${tuple(w, 2)}`)
              .join(
                ", "
              )}. 고른 힘의 렌치 F ${tuple(wrench, 2)}. ${summary} 드래그하거나 화살표 키로 보는 방향을 바꿀 수 있습니다.`}
          />
          <Legend items={wrenchLegend} />
        </div>

        <div className="readout" aria-live="polite">
          <Verdict tone={tone}>{verdict}</Verdict>
          <table className="wrenches">
            <caption>
              모서리 렌치 F<sub>i</sub>와 고른 힘의 렌치 F (기준점: {aboutName})
            </caption>
            <thead>
              <tr>
                <th scope="col" rowSpan={2}>
                  이름
                </th>
                <th scope="colgroup" colSpan={3}>
                  렌치 (m<sub>z</sub>, f<sub>x</sub>, f<sub>y</sub>)
                </th>
              </tr>
              <tr>
                <th scope="col">
                  m<sub>z</sub>
                </th>
                <th scope="col">
                  f<sub>x</sub>
                </th>
                <th scope="col">
                  f<sub>y</sub>
                </th>
              </tr>
            </thead>
            <tbody>
              {edges.map((w, i) => (
                <tr key={i}>
                  <th scope="row">
                    F<sub>{i + 1}</sub>
                    {scene === "two" && (
                      <span className="owner"> 접촉 {owners[i]! + 1}</span>
                    )}
                  </th>
                  {w.map((v, j) => (
                    <td key={j}>{num(v)}</td>
                  ))}
                </tr>
              ))}
              <tr className="chosen-row">
                <th scope="row">F (고른 힘)</th>
                {wrench.map((v, j) => (
                  <td key={j}>{num(v)}</td>
                ))}
              </tr>
            </tbody>
          </table>
          <p className="note">
            렌치의 f<sub>x</sub>, f<sub>y</sub>는 힘 그대로이고, m<sub>z</sub>만
            기준점에 따라 달라집니다.
          </p>
          <Facts items={facts} />
        </div>
      </div>
      <style jsx>{`
        .intro {
          margin: 0 0 0.9rem;
          color: var(--fr-muted);
        }
        /* Each drawing sits next to the panel that it answers to: the plane
           drawing beside the controls, the wrench space beside the readout. */
        .layout {
          display: grid;
          gap: 1rem;
          grid-template-columns: minmax(0, 1fr);
          grid-template-areas:
            "plane"
            "controls"
            "wrench"
            "readout";
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            grid-template-areas:
              "plane controls"
              "wrench readout";
            align-items: start;
          }
        }
        .plane {
          grid-area: plane;
          min-width: 0;
        }
        .wrench {
          grid-area: wrench;
          min-width: 0;
        }
        /* Containers, so that the fields and the facts follow the width of their
           own column rather than the whole figure. */
        .controls {
          grid-area: controls;
          min-width: 0;
          container-type: inline-size;
        }
        .readout {
          grid-area: readout;
          min-width: 0;
          container-type: inline-size;
        }
        .title {
          margin-bottom: 0.35rem;
          font-weight: 600;
        }
        fieldset {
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
        .note {
          margin: 0.45rem 0 0.6rem;
          font-size: 0.8rem;
          color: var(--fr-muted);
        }
        .wrenches {
          width: 100%;
          border-collapse: collapse;
          font-variant-numeric: tabular-nums;
        }
        caption {
          margin-bottom: 0.3rem;
          font-weight: 600;
          text-align: left;
        }
        th,
        td {
          padding: 0.2rem 0.4rem;
          border-bottom: 1px solid var(--fr-border);
          text-align: right;
          white-space: nowrap;
        }
        thead th {
          font-weight: 600;
          text-align: center;
        }
        tbody th {
          font-weight: 400;
          text-align: left;
        }
        .owner {
          color: var(--fr-muted);
          font-size: 0.8rem;
        }
        .chosen-row th,
        .chosen-row td {
          color: var(--fr-force);
          font-weight: 600;
        }
      `}</style>
    </FrictionFigure>
  )
}
