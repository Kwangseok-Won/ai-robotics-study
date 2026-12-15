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

import { labelAt, project, useOrbit, type P2 } from "./exp-shared"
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

interface PlacedLabel {
  at: P2
  names: Name[]
  /** The contact that every name belongs to, or null for a mix. */
  owner: number | null
}

/**
 * Labels for the tips of arrows that start at `origin`. Tips closer than `near` share
 * one label. A label sits `gap` beyond its tip, away from the centre of all tips, or
 * to the left of its arrow when the tip lies near that centre.
 */
function placeLabels(
  origin: P2,
  tips: readonly P2[],
  names: readonly Name[],
  owners: readonly number[],
  gap: number,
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
    const first = owners[members[0]!]!
    return {
      at: along(tip, out, gap),
      names: members.map((i) => names[i]!),
      owner: members.every((i) => owners[i] === first) ? first : null,
    }
  })
}

/** p moved into the box, at least mx from its left and right and my from the rest. */
function keepInside(p: P2, box: Box, mx: number, my: number): P2 {
  return [
    Math.min(box.x1 - mx, Math.max(box.x0 + mx, p[0])),
    Math.min(box.y1 - my, Math.max(box.y0 + my, p[1])),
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

/** Drawn length per unit force: an edge force with the normal force 1 is 0.7 long. */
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
const PLANE_GAP = 0.2

/** Where the words for the moment reference point go, in model units. */
const ABOUT_TEXT: Record<
  Scene,
  Record<About, { at: Vec2; anchor: "middle" | "end" }>
> = {
  one: {
    origin: { at: [-0.12, 0.22], anchor: "end" },
    contact: { at: [0, -1.24], anchor: "middle" },
  },
  two: {
    origin: { at: [0, -0.26], anchor: "middle" },
    contact: { at: [-1.22, -0.26], anchor: "end" },
  },
}

/** Labels of the frame axes, in model units. */
const FRAME_TEXT: Record<Scene, { x: Vec2; y: Vec2 }> = {
  one: { x: [0.72, 0], y: [0, 0.72] },
  two: { x: [0.68, -0.15], y: [0, 0.74] },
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
  const tip = at(first.p, force, FORCE_SCALE)
  const forceArrow = arrow(tail, tip, PLANE_HEAD)
  // The label of f goes beside its head, on the side of the cone's axis: beyond the
  // tip it would sit on the frame origin, and outside the cone on the edge labels.
  const shaft = unit2(minus(tip, tail)) ?? [0, -1]
  const normal = toSvg(contactAxes(first.normalAngle).n)
  const left = leftOf(shaft)
  const inward: P2 =
    left[0] * normal[0] + left[1] * normal[1] > TOL
      ? left
      : [-left[0], -left[1]]
  const forceText = keepInside(
    along(along(tip, shaft, -0.06), inward, 0.17),
    box,
    0.12,
    0.14
  )
  // The line of the force, long enough to cross the whole drawing.
  const direction = unit2(force)
  const forceLine =
    direction && svgLine(at(first.p, direction, -6), at(first.p, direction, 6))

  const edges = contacts.flatMap((contact, j) =>
    coneEdges[j]!.map((e, i) => ({
      key: 2 * j + i,
      owner: j,
      arrow: arrow(toSvg(contact.p), at(contact.p, e, FORCE_SCALE), PLANE_HEAD),
    }))
  )
  const edgeLabels = contacts.flatMap((contact, j) =>
    placeLabels(
      toSvg(contact.p),
      coneEdges[j]!.map((e) => at(contact.p, e, FORCE_SCALE)),
      [
        ["f", String(2 * j + 1)],
        ["f", String(2 * j + 2)],
      ],
      [j, j],
      PLANE_GAP,
      0.25
    )
  )

  const xAxis = arrow([0, 0], toSvg([0.55, 0]), PLANE_HEAD)
  const yAxis = arrow([0, 0], toSvg([0, 0.55]), PLANE_HEAD)
  const aboutText = ABOUT_TEXT[scene][aboutChoice]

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

        <SvgLabel
          at={toSvg(FRAME_TEXT[scene].x)}
          names={[["x̂"]]}
          size={PLANE_FONT}
          halo={PLANE_HALO}
          tone="muted"
        />
        <SvgLabel
          at={toSvg(FRAME_TEXT[scene].y)}
          names={[["ŷ"]]}
          size={PLANE_FONT}
          halo={PLANE_HALO}
          tone="muted"
        />
        {scene === "two" &&
          contacts.map((contact, j) => (
            <SvgLabel
              key={j}
              at={toSvg([contact.p[0] + (j === 0 ? -0.22 : 0.22), -0.62])}
              names={[[`접촉 ${j + 1}`]]}
              size={PLANE_FONT}
              halo={PLANE_HALO}
              tone={j === 0 ? "contact1" : "contact2"}
              anchor={j === 0 ? "end" : "start"}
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
            at={keepInside(l.at, box, 0.15 + 0.25 * (l.names.length - 1), 0.14)}
            names={l.names}
            size={PLANE_FONT}
            halo={PLANE_HALO}
            tone={ownerTone(l.owner)}
          />
        ))}
        {forceArrow && (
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

/** Half the size of the square view box around the origin of the wrench space. */
const WRENCH_HALF = 2.4
/**
 * The longest edge wrench is drawn this long. The shaded cone reaches REACH times
 * as far, 2.2, which stays inside WRENCH_HALF at every camera angle.
 */
const EDGE_LENGTH = 1.1
const AXIS_LENGTH = 1.7
/** Grid of the plane m_z = 0, which shows where the moment changes sign. */
const GRID_EXTENT = 1.5
const GRID = [-1.5, -0.75, 0.75, 1.5]
// 4.8 units across about 324 px on a 390 px page, 67.5 px per unit: WRENCH_FONT is
// 14.9 px with 11.9 px subscripts, and the halo is 3 px.
const WRENCH_FONT = 0.22
const WRENCH_HALO = 0.045
const WRENCH_HEAD = 0.16
const WRENCH_GAP = 0.22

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
  /** Size of the chosen force. */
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
  const box: Box = {
    x0: -WRENCH_HALF,
    x1: WRENCH_HALF,
    y0: -WRENCH_HALF,
    y1: WRENCH_HALF,
  }

  const edgeLabels = placeLabels(
    origin,
    edges.map((w) => at(w)),
    edges.map((_, i): Name => ["F", String(i + 1)]),
    owners,
    WRENCH_GAP,
    0.32
  )
  const tip = at(wrench)
  const chosen = arrow(origin, tip, WRENCH_HEAD)
  const chosenText = keepInside(
    along(tip, unit2(minus(tip, origin)) ?? [0, -1], WRENCH_GAP + 0.06),
    box,
    0.15,
    0.15
  )

  return (
    <div className="wrench-view">
      <svg
        className="drawing"
        viewBox={svgViewBox(
          -WRENCH_HALF,
          -WRENCH_HALF,
          2 * WRENCH_HALF,
          2 * WRENCH_HALF
        )}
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

        {WRENCH_AXES.map(({ key, e }) => {
          const head = arrow(
            origin,
            screen(times3(e, AXIS_LENGTH)),
            WRENCH_HEAD
          )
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

        {edges.map((w, i) => {
          const a = arrow(origin, at(w), WRENCH_HEAD)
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

        {WRENCH_AXES.map(({ key, name, e }) => (
          <SvgLabel
            key={key}
            at={labelAt(origin, screen(times3(e, AXIS_LENGTH)), 0.24)}
            names={[name]}
            size={WRENCH_FONT}
            halo={WRENCH_HALO}
            tone="muted"
          />
        ))}
        {edgeLabels.map((l, i) => (
          <SvgLabel
            key={i}
            at={keepInside(l.at, box, 0.18 + 0.3 * (l.names.length - 1), 0.15)}
            names={l.names}
            size={WRENCH_FONT}
            halo={WRENCH_HALO}
            tone={ownerTone(l.owner)}
          />
        ))}
        {chosen && (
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
    summary = "렌치 원뿔은 F₁과 F₂ 사이의 부채꼴입니다."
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
    summary = "합성 렌치 원뿔은 렌치 공간 전체가 아닙니다."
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
        좌표계를 정하면 접촉점(contact point) p에 작용하는 접촉 힘(contact
        force) f를 렌치(wrench) F = (m<sub>z</sub>, f<sub>x</sub>, f<sub>y</sub>
        )로 쓸 수 있습니다. 모멘트(moment) m<sub>z</sub> = p<sub>x</sub> f
        <sub>y</sub> − p<sub>y</sub> f<sub>x</sub>는 어느 점을 기준으로 재느냐에
        따라 달라집니다. 마찰 원뿔(friction cone)의 두 모서리 힘 f<sub>1</sub>,
        f<sub>2</sub>를 법선력(normal force) 1로 잡아 렌치로 바꾸면 렌치
        공간(wrench space)의 반직선 두 개가 됩니다. 두 렌치의 positive span, 곧
        음이 아닌 수를 곱해 더한 모든 렌치가 렌치 원뿔(wrench cone)입니다.
        접촉이 둘이면 네 렌치가 합성 렌치 원뿔(composite wrench cone)을
        만듭니다. 마찰 계수(friction coefficient) μ가 클수록 원뿔이 넓어집니다.
      </figcaption>
      <div className="layout">
        <div>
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
            <legend>장면과 힘</legend>
            <RadioChoices
              name={`${id}-scene`}
              label="장면"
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
              display={fmt(s, 2)}
              onChange={setS}
            />
            <Choices
              label="s 고르기"
              value={direction}
              options={DIRECTIONS}
              onChange={(d) => setS(DIRECTIONS.find((o) => o.value === d)!.s)}
            />
            <RangeField
              id={`${id}-c`}
              label="힘의 크기 c"
              value={c}
              min={0.2}
              max={2}
              step={0.05}
              display={fmt(c, 2)}
              onChange={setC}
            />
            <p className="note">
              접촉 1의 힘 f = c (k<sub>1</sub> f<sub>1</sub> + k<sub>2</sub> f
              <sub>2</sub>), k<sub>1</sub> = (1 + s)/2, k<sub>2</sub> = (1 −
              s)/2입니다. 두 가중치가 0 이상이므로 f는 마찰 원뿔 안에 있습니다.
            </p>
          </fieldset>
        </div>

        <div>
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
        /*
         * One column below 640 px and two from 640 px. A column is at least 19.5rem
         * wide, or half the row once that is wider, so a second column fits from
         * 2 x 19.5rem + 1rem = 640 px and never a third. The switch uses no container
         * query: the styled-jsx Babel transform of apps/docs breaks @container blocks.
         * Two columns hold the plane drawing and the controls, then the wrench space
         * and the readout.
         */
        .layout {
          display: grid;
          gap: 1rem;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, max(19.5rem, calc((100% - 1rem) / 2))), 1fr)
          );
          align-items: start;
        }
        .layout > div {
          min-width: 0;
        }
        /* RangeField stacks its label above the slider in a narrow column. */
        .controls {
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
