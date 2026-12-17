"use client"

/**
 * Lesson 7, section "마찰 원뿔과 마찰각": the friction cone of Modern Robotics 12.2.1
 * seen from the side (eq. (12.16), Figure 12.18(b), pp. 484-485) and the coin on a
 * tilted book of 12.2.3.2 (p. 494).
 * Scene A: a finger presses a body from below with the force f. The contact sticks
 * while f lies in the cone; outside it the contact passes only the force on the cone
 * edge and the finger slides. Scene B: a coin stays on a tilted plate while the upward
 * force that holds it lies in the cone, that is while theta <= alpha.
 * All friction math comes from friction.ts; this file draws, places the labels of the
 * drawings and formats the numbers.
 */

import { useId, useState, type ComponentProps, type ReactNode } from "react"

import {
  angleFromNormal,
  coneSlack,
  frictionAngle,
  inFrictionCone,
  inclineState,
  requiredFriction,
  type InclineState,
  type Vec2,
  type Vec3,
} from "@workspace/kinematics"

import {
  Choices,
  DEG,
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
import { svgLine, svgNum, svgPoints, svgViewBox } from "./svg-number"

type Scene = "finger" | "incline"
type LegendItems = ComponentProps<typeof Legend>["items"]
/** A rectangle in drawing units, y up: min x, min y, max x, max y. */
type Box = readonly [number, number, number, number]

const SCENES: { value: Scene; label: string }[] = [
  { value: "finger", label: "손가락으로 누르기 (그림 12.18(b))" },
  { value: "incline", label: "판 기울이기 (동전과 책)" },
]

/** The tilts the lesson quotes: 20 degrees sticks and 30 degrees slides at mu 0.5. */
const TILTS = [
  { value: "20", label: "20°" },
  { value: "30", label: "30°" },
] as const

/*
 * Both drawings default to 3.4 units across, about 324 px on a 390 px page.
 * SYMBOL is then 14.7 px with 11 px subscripts and WORD 12.4 px.
 */
const SYMBOL = 0.155
const WORD = 0.13
const SUB = 0.75
const HEAD = 0.13
const THIN_HEAD = 0.1
/** Half the length of the ticks that end a marked length. */
const TICK = 0.045
/** Length of the dashed cone edges, beyond every drawing. */
const REACH = 4
/**
 * Arrows and marked lengths shorter than this, about 5 px on a phone, cannot be
 * seen, so their names are left out: a name beside nothing would seem to name the
 * nearest arrow. The readout still gives their values.
 */
const SHORT = 0.05

/* ------------------------------ Small geometry ------------------------------ */

const add = (a: Vec2, b: Vec2): Vec2 => [a[0] + b[0], a[1] + b[1]]
const scale = (a: Vec2, k: number): Vec2 => [a[0] * k, a[1] * k]
const mid = (a: Vec2, b: Vec2): Vec2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
/** A point as the SVG attributes round it, so that label placement sees the same. */
const rounded = (p: Vec2): Vec2 => [svgNum(p[0]), svgNum(p[1])]
const polar = (c: Vec2, r: number, radians: number): Vec2 => [
  c[0] + r * Math.cos(radians),
  c[1] + r * Math.sin(radians),
]

/** Points on the arc of radius r about c from the angle `from` to `to` (radians). */
function arcPoints(c: Vec2, r: number, from: number, to: number): Vec2[] {
  const steps = Math.max(2, Math.ceil(Math.abs(to - from) / (6 * DEG)))
  return Array.from({ length: steps + 1 }, (_, i) =>
    polar(c, r, from + ((to - from) * i) / steps)
  )
}

/** Points about every 0.04 units along the segment a-b, for the label placement. */
function along(a: Vec2, b: Vec2): Vec2[] {
  const p = rounded(a)
  const q = rounded(b)
  const dx = q[0] - p[0]
  const dy = q[1] - p[1]
  // Math.round keeps the count when the length moves by a last bit.
  const n = Math.max(1, Math.round(Math.sqrt(dx * dx + dy * dy) / 0.04))
  return Array.from({ length: n + 1 }, (_, i): Vec2 => [
    p[0] + (dx * i) / n,
    p[1] + (dy * i) / n,
  ])
}

interface ConeGeometry {
  /** The apex, then the corners apex + height (n - mu t) and apex + height (n + mu t). */
  tri: [Vec2, Vec2, Vec2]
  /** Points far out along the same two edges. */
  far: [Vec2, Vec2]
}

/** coneTriangle and the continuation of its edges: the cone goes on without end. */
function coneGeometry(
  apex: Vec2,
  axis: number,
  mu: number,
  height: number
): ConeGeometry {
  const tri = coneTriangle(apex, axis, mu, height)
  const k = REACH / (height * Math.sqrt(1 + mu * mu))
  const out = (p: Vec2): Vec2 => [
    apex[0] + (p[0] - apex[0]) * k,
    apex[1] + (p[1] - apex[1]) * k,
  ]
  return { tri, far: [out(tri[1]), out(tri[2])] }
}

/* ------------------------------ Label placement ----------------------------- */

interface LabelRequest {
  id: string
  base: string
  sub?: string
  size: number
  tone: Tone
  /** A fixed centre. */
  center?: Vec2
  /** Points to sit beside, each with the directions (degrees, y up) to try in order. */
  spots?: readonly { at: Vec2; angles: readonly number[] }[]
  /** Distances to try, when a label must stay close to what it names. */
  gaps?: readonly number[]
  /** Left out when every spot covers something: for names the title also gives. */
  optional?: boolean
}

interface PlacedLabel extends LabelRequest {
  /** Centre of the label's box. */
  at: Vec2
}

/** Lines that labels should not cover; faint lines cost less than solid ones. */
interface Obstacles {
  solid: readonly Vec2[]
  faint: readonly Vec2[]
}

const HANGUL = /[가-힣]/
const PAD = 0.015
/** Space kept between two labels, so that "N" and "α" do not read as "Nα". */
const MARGIN = 0.04
/** Distances between a label and the point it labels, nearest first. */
const GAPS = [0.05, 0.17, 0.3]
/**
 * Cost of each step to a farther gap. A label far from its arrow reads as the name of
 * whatever it lands next to, so it may cross a few points of a faint line to stay a
 * step closer. It never crosses a solid line for that (4 per point).
 */
const FARTHER = 3

/**
 * Estimated width in em: Hangul syllables are about square, Latin capitals such as
 * N and W a little narrower, small Latin and Greek letters narrower still.
 */
function textEm(text: string): number {
  let em = 0
  for (const ch of text)
    em += HANGUL.test(ch)
      ? 0.95
      : ch === " "
        ? 0.3
        : /[A-Z]/.test(ch)
          ? 0.75
          : 0.62
  return em
}

function labelSize({ base, sub, size }: LabelRequest): Vec2 {
  const w = textEm(base) * size + (sub ? textEm(sub) * size * SUB : 0)
  return [w + 2 * PAD, size * (sub ? 1.35 : 1.05) + 2 * PAD]
}

/** The request in a list when it is shown, for spreading into a list of requests. */
const when = (shown: boolean, request: LabelRequest): LabelRequest[] =>
  shown ? [request] : []

/** true when a length, rounded like the SVG attributes, is long enough to see. */
const visible = (length: number) => svgNum(length) >= SHORT

const boxAt = (c: Vec2, [w, h]: Vec2): Box => [
  c[0] - w / 2,
  c[1] - h / 2,
  c[0] + w / 2,
  c[1] + h / 2,
]

const covers = (b: Box, p: Vec2) =>
  p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3]

/**
 * Leaving the frame is worst, then touching another label, then lines. A label on
 * its halo stays readable across a line, but two labels that touch do not.
 */
function placementCost(
  box: Box,
  frame: Box,
  taken: readonly Box[],
  obstacles: Obstacles
): number {
  let cost =
    box[0] < frame[0] ||
    box[1] < frame[1] ||
    box[2] > frame[2] ||
    box[3] > frame[3]
      ? 1000
      : 0
  for (const t of taken)
    if (
      box[0] < t[2] + MARGIN &&
      t[0] < box[2] + MARGIN &&
      box[1] < t[3] + MARGIN &&
      t[1] < box[3] + MARGIN
    )
      cost += 300
  for (const p of obstacles.solid) if (covers(box, p)) cost += 4
  for (const p of obstacles.faint) if (covers(box, p)) cost += 1
  return cost
}

/**
 * Puts each label, in order, at the spot among its candidates that covers the least,
 * counting FARTHER for each step away from what it names; an optional label goes to
 * its first free spot or is left out. The drawings change with every control, so
 * fixed label positions would cover arrows in some states. Candidates go nearest
 * first, every spot at one gap before any spot at the next. Every number here is
 * rounded like the SVG attributes, so the server and the browser choose the same
 * spots.
 */
function placeLabels(
  requests: readonly LabelRequest[],
  frame: Box,
  obstacles: Obstacles
): PlacedLabel[] {
  const taken: Box[] = []
  const placed: PlacedLabel[] = []
  for (const request of requests) {
    const size = labelSize(request)
    const candidates: { at: Vec2; step: number }[] = request.center
      ? [{ at: request.center, step: 0 }]
      : (request.gaps ?? GAPS).flatMap((gap, step) =>
          (request.spots ?? []).flatMap(({ at, angles }) =>
            angles.map((deg) => {
              const c = Math.cos(deg * DEG)
              const s = Math.sin(deg * DEG)
              // Distance from the point to the box centre, so that the near side of
              // the box keeps the gap in every direction.
              const reach =
                gap + (Math.abs(c) * size[0] + Math.abs(s) * size[1]) / 2
              return {
                at: rounded([at[0] + c * reach, at[1] + s * reach]),
                step,
              }
            })
          )
        )
    let best = candidates[0]?.at ?? [0, 0]
    let bestCost = Infinity
    for (const { at, step } of candidates) {
      // Candidates come in steps, so none after this one can cost less.
      if (bestCost <= FARTHER * step) break
      const cover = placementCost(boxAt(at, size), frame, taken, obstacles)
      if (request.optional && cover > 0) continue
      const cost = cover + (request.optional ? 0 : FARTHER * step)
      if (cost < bestCost) {
        best = at
        bestCost = cost
      }
    }
    if (bestCost === Infinity) continue
    // Keep the label inside the drawing even when every spot leaves it.
    const half = scale(size, 0.5)
    const at = rounded([
      Math.min(frame[2] - half[0], Math.max(frame[0] + half[0], best[0])),
      Math.min(frame[3] - half[1], Math.max(frame[1] + half[1], best[1])),
    ])
    taken.push(boxAt(at, size))
    placed.push({ ...request, at })
  }
  return placed
}

/* ----------------------------- Drawing primitives ---------------------------- */

/** The SVG of a scene: frame in drawing units, y up. */
function Drawing({
  frame,
  label,
  children,
}: {
  frame: Box
  label: string
  children: ReactNode
}) {
  return (
    <svg
      className="drawing"
      viewBox={svgViewBox(
        frame[0],
        -frame[3],
        frame[2] - frame[0],
        frame[3] - frame[1]
      )}
      role="img"
      aria-label={label}
    >
      {children}
      <style jsx>{`
        .drawing {
          display: block;
          width: 100%;
          height: auto;
          max-width: 28rem;
          margin: 0 auto;
          overflow: hidden;
        }
      `}</style>
    </svg>
  )
}

/** An arrow in the colour of `tone`; null when it has no length. */
function Arrow({
  from,
  to,
  tone,
  kind = "solid",
}: {
  from: Vec2
  to: Vec2
  tone: Tone
  kind?: "solid" | "dashed"
}) {
  const a = arrow(toSvg(from), toSvg(to), kind === "solid" ? HEAD : THIN_HEAD)
  if (!a) return null
  return (
    <g className={kind} style={{ color: `var(--fr-${tone})` }}>
      <line className="shaft" {...a.line} />
      <polygon className="head" points={a.head} />
      <style jsx>{`
        .shaft {
          stroke: currentColor;
          stroke-width: 3px;
          stroke-linecap: round;
          vector-effect: non-scaling-stroke;
        }
        .dashed .shaft {
          stroke-width: 2px;
          stroke-dasharray: 5 3;
          stroke-linecap: butt;
        }
        .head {
          fill: currentColor;
        }
      `}</style>
    </g>
  )
}

/**
 * A thin guide line: "axis" for the cone axis, "reference" for the vertical and the
 * horizontal, both dashed, and "dotted" for projections.
 */
function Guide({
  from,
  to,
  kind,
}: {
  from: Vec2
  to: Vec2
  kind: "axis" | "reference" | "dotted"
}) {
  return (
    <g className={kind}>
      <line className="guide" {...svgLine(toSvg(from), toSvg(to))} />
      <style jsx>{`
        .guide {
          stroke: var(--fr-faint);
          stroke-width: 1.25px;
          vector-effect: non-scaling-stroke;
        }
        .axis .guide {
          stroke-dasharray: 6 4;
        }
        .reference .guide {
          stroke: var(--fr-muted);
          stroke-dasharray: 6 4;
        }
        .dotted .guide {
          stroke: var(--fr-muted);
          stroke-dasharray: 2 3;
        }
      `}</style>
    </g>
  )
}

/** The friction cone cut at its normal force, with its edges continued dashed. */
function ConeShape({ cone }: { cone: ConeGeometry }) {
  const apex = toSvg(cone.tri[0])
  const right = toSvg(cone.tri[1])
  const left = toSvg(cone.tri[2])
  return (
    <g>
      <polygon className="fill" points={svgPoints([apex, right, left])} />
      <line className="more" {...svgLine(right, toSvg(cone.far[0]))} />
      <line className="more" {...svgLine(left, toSvg(cone.far[1]))} />
      <line className="top" {...svgLine(right, left)} />
      <line className="edge" {...svgLine(apex, right)} />
      <line className="edge" {...svgLine(apex, left)} />
      <style jsx>{`
        .fill {
          fill: color-mix(in srgb, var(--fr-cone) 20%, transparent);
        }
        line {
          stroke: var(--fr-cone);
          vector-effect: non-scaling-stroke;
        }
        .edge {
          stroke-width: 2.5px;
          stroke-linecap: round;
        }
        .top {
          stroke-width: 1.5px;
        }
        .more {
          stroke-width: 1.25px;
          stroke-dasharray: 5 4;
          opacity: 0.7;
        }
      `}</style>
    </g>
  )
}

/**
 * A length on a horizontal segment, marked as on a drawing: the segment drawn bold
 * with a tick at each end. Figure 12.18(b) marks mu f_z on the cone's top this way.
 */
function LengthMark({ from, to, tone }: { from: Vec2; to: Vec2; tone: Tone }) {
  const ticks = [from, to].map((p) =>
    svgLine(toSvg([p[0], p[1] - TICK]), toSvg([p[0], p[1] + TICK]))
  )
  return (
    <g style={{ color: `var(--fr-${tone})` }}>
      <line className="span" {...svgLine(toSvg(from), toSvg(to))} />
      {ticks.map((tick, i) => (
        <line key={i} className="tick" {...tick} />
      ))}
      <style jsx>{`
        line {
          stroke: currentColor;
          stroke-linecap: round;
          vector-effect: non-scaling-stroke;
        }
        .span {
          stroke-width: 3.5px;
        }
        .tick {
          stroke-width: 2px;
        }
      `}</style>
    </g>
  )
}

function AngleArc({ points, tone }: { points: Vec2[]; tone: Tone }) {
  return (
    <g style={{ color: `var(--fr-${tone})` }}>
      <polyline className="arc" points={svgPoints(points.map(toSvg))} />
      <style jsx>{`
        .arc {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.75px;
          vector-effect: non-scaling-stroke;
        }
      `}</style>
    </g>
  )
}

/**
 * Text on a halo in the background colour, so that it stays readable where it crosses
 * a line. Text takes no vector-effect, so the halo width is in drawing units: 0.035 is
 * about 3 px on a 390 px page. The colour is mixed with the text colour, which keeps
 * light tones such as the cone's readable on a white page.
 */
function SvgLabel({ label }: { label: PlacedLabel }) {
  const { at, base, sub, size, tone } = label
  // The subscript hangs below the line, so the letters sit a little above the centre.
  const p = toSvg([at[0], at[1] + (sub ? 0.15 * size : 0)])
  return (
    <text
      className="label"
      x={svgNum(p[0])}
      y={svgNum(p[1])}
      fontSize={size}
      textAnchor="middle"
      dominantBaseline="central"
      style={{
        fill: `color-mix(in srgb, var(--fr-${tone}) 72%, currentColor)`,
      }}
    >
      {base}
      {sub && (
        <tspan fontSize={svgNum(size * SUB)} dy={svgNum(size * 0.3)}>
          {sub}
        </tspan>
      )}
      <style jsx>{`
        .label {
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 0.035px;
          stroke-linejoin: round;
          font-weight: 600;
          pointer-events: none;
        }
      `}</style>
    </text>
  )
}

/* ------------------------- Scene A: pressing a finger ------------------------ */

/** Model units are force units; the contact is at the origin and the normal points up. */
const FINGER_BOTTOM = -0.55
/** Thickness of the body above the contact. */
const SLAB = 0.24
/** Radius of the fingertip, which is also half the finger's width. */
const TIP_R = 0.17
const FINGER_PATH = `M ${-TIP_R} 0.6 L ${-TIP_R} ${TIP_R} A ${TIP_R} ${TIP_R} 0 0 1 ${TIP_R} ${TIP_R} L ${TIP_R} 0.6 Z`
const FINGER_OUTLINE: Vec2[] = [
  ...along([-TIP_R, FINGER_BOTTOM], [-TIP_R, -TIP_R]),
  ...arcPoints([0, -TIP_R], TIP_R, Math.PI, 0).map(rounded),
  ...along([TIP_R, -TIP_R], [TIP_R, FINGER_BOTTOM]),
]
const R_ALPHA_FINGER = 0.32

interface FingerForce {
  phiDeg: number
  /** 1 when the tangential part points right (also for phi = 0), -1 for left. */
  side: 1 | -1
  /** Tangential part, positive to the right. */
  ft: number
  /** Normal part, along the contact normal. */
  fn: number
  /** (f_t, 0, f_n) in the contact frame of (12.16). */
  f: Vec3
  inside: boolean
}

/** The finger's force on the body, f = |f| (sin phi, cos phi). */
function fingerForce(phiDeg: number, mag: number, mu: number): FingerForce {
  const ft = mag * Math.sin(phiDeg * DEG)
  const fn = mag * Math.cos(phiDeg * DEG)
  const f: Vec3 = [ft, 0, fn]
  return {
    phiDeg,
    side: phiDeg < 0 ? -1 : 1,
    ft,
    fn,
    f,
    inside: inFrictionCone(f, mu),
  }
}

function FingerScene({
  mu,
  force,
  label,
}: {
  mu: number
  force: FingerForce
  label: string
}) {
  const { side: s, ft, fn, inside, phiDeg } = force
  const alpha = frictionAngle(mu)
  const origin: Vec2 = [0, 0]
  const tip: Vec2 = [ft, fn]
  const foot: Vec2 = [ft, 0]
  const top: Vec2 = [0, fn]
  const cone = coneGeometry(origin, Math.PI / 2, mu, fn)
  // Leave room for both cone corners and the tick at the end of μ f_n.
  const halfWidth = Math.max(1.7, mu * fn + 0.08)
  const frame: Box = [-halfWidth, FINGER_BOTTOM, halfWidth, 1.85]
  // The corner on the side of the force, (s mu f_n, f_n), and the one opposite.
  const near = s > 0 ? cone.tri[1] : cone.tri[2]
  const far = s > 0 ? cone.tri[2] : cone.tri[1]
  // Alpha and the length mu f_n are marked on the side away from the force, where
  // the drawing has room.
  const alphaArc =
    mu > 0
      ? arcPoints(origin, R_ALPHA_FINGER, Math.PI / 2, Math.PI / 2 + s * alpha)
      : []
  // At phi = 0 the force has no tangential part to draw or label.
  const tangential = phiDeg !== 0

  const beta = 90 - phiDeg
  const away = s > 0 ? 180 : 0
  const toward = s > 0 ? 0 : 180
  const alphaMid = 90 + (s * alpha) / (2 * DEG)
  // Labels go in order, so the ones with the fewest good spots come first.
  const requests: LabelRequest[] = [
    {
      id: "body",
      base: "물체",
      size: WORD,
      tone: "muted",
      center: [-s * 1.38, SLAB / 2],
    },
    {
      id: "finger",
      base: "손가락",
      size: WORD,
      tone: "muted",
      center: [-s * 0.62, -0.3],
    },
    {
      id: "f",
      base: "f",
      size: SYMBOL,
      tone: "force",
      spots: [
        {
          at: tip,
          angles: [beta, beta - 40 * s, beta + 40 * s, beta - 90 * s],
        },
        { at: mid(origin, tip), angles: [beta - 90 * s, beta + 90 * s] },
      ],
    },
    // Alpha has only the spots beside its arc, which a thin cone keeps close to the
    // arrows, so it goes before the names of the slip arrows.
    ...when(mu > 0, {
      id: "alpha",
      base: "α",
      size: SYMBOL,
      tone: "cone",
      spots: [
        {
          at: polar(origin, R_ALPHA_FINGER, alphaMid * DEG),
          angles: [alphaMid, alphaMid + 30 * s, alphaMid - 30 * s],
        },
      ],
    }),
    ...when(!inside && visible(Math.abs(tip[0] - near[0])), {
      id: "rest",
      base: "남는 접선력",
      size: WORD,
      tone: "slip",
      spots: [
        { at: mid(near, tip), angles: [90, -90] },
        { at: tip, angles: [toward, 90 - 45 * s, -90 + 45 * s] },
      ],
    }),
    ...when(!inside && visible(Math.hypot(near[0], near[1])), {
      id: "sent",
      base: "전달되는 접촉 힘",
      size: WORD,
      tone: "cone",
      spots: [
        { at: near, angles: [90, 90 + 35 * s, 90 - 35 * s, away] },
        { at: mid(origin, near), angles: [away, 90 + 60 * s] },
      ],
    }),
    ...when(visible(Math.abs(ft)), {
      id: "ft",
      base: "f",
      sub: "t",
      size: SYMBOL,
      tone: "tangent",
      spots: [
        { at: mid(origin, foot), angles: [-90] },
        { at: foot, angles: [-90, -90 + 40 * s, toward] },
      ],
    }),
    ...when(visible(mu * fn), {
      id: "mufn",
      base: "μf",
      sub: "n",
      size: SYMBOL,
      tone: "cone",
      spots: [
        { at: mid(top, far), angles: [90] },
        { at: far, angles: [away, 90 + 45 * s, 90] },
      ],
    }),
    ...when(visible(fn), {
      id: "fn",
      base: "f",
      sub: "n",
      size: SYMBOL,
      tone: "normal",
      spots: [
        { at: [0, 0.7 * fn], angles: [away, toward] },
        { at: top, angles: [90, 90 - 45 * s, 90 + 45 * s] },
        { at: [0, 0.45 * fn], angles: [away, toward] },
      ],
    }),
  ]
  const labels = placeLabels(requests, frame, {
    solid: [
      ...FINGER_OUTLINE,
      ...along(origin, tip),
      ...along(origin, top),
      ...(tangential ? [...along(origin, foot), ...along(tip, foot)] : []),
      ...along(origin, cone.tri[1]),
      ...along(origin, cone.tri[2]),
      ...along(cone.tri[1], cone.tri[2]),
      ...(inside ? [] : along(near, tip)),
      ...alphaArc.map(rounded),
    ],
    // The outline of the body is a long straight edge that a label on its halo can
    // cross. A small cone lies inside the body, and its labels would otherwise move
    // far away from it.
    faint: [
      ...along([frame[0], 0], [frame[2], 0]),
      ...along([frame[0], SLAB], [frame[2], SLAB]),
      ...along(cone.tri[1], cone.far[0]),
      ...along(cone.tri[2], cone.far[1]),
      ...along(top, [0, frame[3]]),
    ],
  })

  return (
    <Drawing frame={frame} label={label}>
      <rect
        className="body"
        x={svgNum(frame[0] - 0.1)}
        y={-SLAB}
        width={svgNum(frame[2] - frame[0] + 0.2)}
        height={SLAB}
      />
      <path className="finger" d={FINGER_PATH} />
      <Guide from={origin} to={[0, frame[3]]} kind="axis" />
      <ConeShape cone={cone} />
      {/* The transmitted force lies on the cone edge, and just past the edge f lies
          on it too, so a wide band under both keeps it visible. */}
      {!inside && (
        <line className="band" {...svgLine(toSvg(origin), toSvg(near))} />
      )}
      {mu > 0 && (
        <>
          <AngleArc points={alphaArc} tone="cone" />
          <LengthMark from={top} to={far} tone="cone" />
        </>
      )}
      {tangential && (
        <>
          <Guide from={tip} to={foot} kind="dotted" />
          <Arrow from={origin} to={foot} tone="tangent" kind="dashed" />
        </>
      )}
      <Arrow from={origin} to={top} tone="normal" kind="dashed" />
      {!inside && (
        <>
          <Arrow from={origin} to={near} tone="cone" />
          <Arrow from={near} to={tip} tone="slip" />
        </>
      )}
      <Arrow from={origin} to={tip} tone="force" />
      {labels.map((l) => (
        <SvgLabel key={l.id} label={l} />
      ))}
      <style jsx>{`
        .body {
          fill: var(--fr-body);
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
          vector-effect: non-scaling-stroke;
        }
        .finger {
          fill: color-mix(in srgb, currentColor 22%, var(--fr-gap));
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
          vector-effect: non-scaling-stroke;
        }
        .band {
          stroke: var(--fr-cone);
          stroke-width: 10px;
          stroke-linecap: round;
          opacity: 0.35;
          vector-effect: non-scaling-stroke;
        }
      `}</style>
    </Drawing>
  )
}

/* ---------------------------- Scene B: tilted plate --------------------------- */

/**
 * Model units are multiples of the coin's weight W. The origin is the contact: the
 * point of the plate straight below the coin's centre, so that the weight and the
 * support force act along one vertical line.
 */
// The upper cone corner reaches (1 + sqrt(1 + μ²)) / 2 ≈ 1.402 at μ = 1.5.
const INCLINE_FRAME: Box = [-1.7, -1.42, 1.7, 1.47]
/** Half the coin's length along the plate and half its thickness. */
const COIN_HALF = 0.26
const COIN_HALF_T = 0.05
/** The plate runs PLATE_UP uphill and PLATE_DOWN downhill from the contact. */
const PLATE_UP = 2.6
const PLATE_DOWN = 1.25
const PLATE_T = 0.09
const R_THETA = 0.56
const R_ALPHA_PLATE = 0.36
const R_TILT = 0.45
/** Length of the horizontal line that the plate's tilt is measured from. */
const REFERENCE = 0.8

function InclineScene({
  mu,
  thetaDeg,
  state,
  label,
}: {
  mu: number
  thetaDeg: number
  state: InclineState
  label: string
}) {
  const theta = thetaDeg * DEG
  const alpha = frictionAngle(mu)
  const origin: Vec2 = [0, 0]
  // n: the contact normal, into the coin. u: up the slope, n turned a quarter turn
  // counterclockwise like the t of coneTriangle. d: down the slope.
  const n: Vec2 = [Math.sin(theta), Math.cos(theta)]
  const u: Vec2 = [-n[1], n[0]]
  const d: Vec2 = [n[1], -n[0]]
  const centre: Vec2 = [0, COIN_HALF_T / n[1]]
  const normalTip = scale(n, state.normal)
  const support: Vec2 = [0, 1]
  const weightTip: Vec2 = [centre[0], centre[1] - 1]
  const cone = coneGeometry(origin, Math.PI / 2 - theta, mu, state.normal)
  const slides = !state.sticks

  const below = scale(n, -PLATE_T)
  const upper = scale(u, PLATE_UP)
  const lower = scale(d, PLATE_DOWN)
  const plate: Vec2[] = [upper, lower, add(lower, below), add(upper, below)]
  // The tilt to the horizontal is marked on the underside right below the contact,
  // under the theta between the vertical and the normal, so the two equal angles sit
  // together. A mark at the plate's low end would meet the weight arrow at steep tilts.
  const tiltApex = below
  const horizon = add(tiltApex, [-REFERENCE, 0])
  const coin: Vec2[] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([a, b]) =>
    add(centre, add(scale(d, a! * COIN_HALF), scale(n, b! * COIN_HALF_T)))
  )
  const coinCentre = toSvg(centre)
  const frictionTip = scale(u, state.friction)
  const pullTip = add(centre, scale(d, state.demand))

  const thetaArc =
    thetaDeg > 0
      ? arcPoints(origin, R_THETA, Math.PI / 2 - theta, Math.PI / 2)
      : []
  // Alpha is marked on the downhill side of the normal. On the uphill side it would
  // share the narrow wedge between the vertical and the normal with theta.
  const alphaArc =
    mu > 0
      ? arcPoints(
          origin,
          R_ALPHA_PLATE,
          Math.PI / 2 - theta - alpha,
          Math.PI / 2 - theta
        )
      : []
  const tiltArc =
    thetaDeg > 0 ? arcPoints(tiltApex, R_TILT, Math.PI - theta, Math.PI) : []

  const nDeg = 90 - thetaDeg
  const uDeg = 180 - thetaDeg
  const dDeg = -thetaDeg
  const alphaMid = nDeg - alpha / (2 * DEG)
  const requests: LabelRequest[] = [
    {
      id: "support",
      base: "버티는 데 필요한 힘",
      size: WORD,
      tone: "force",
      spots: [{ at: support, angles: [180, 0, 90, 150, 30] }],
    },
    {
      id: "weight",
      base: "W",
      size: SYMBOL,
      tone: "weight",
      spots: [{ at: weightTip, angles: [-90, 180, 0, -135, -45] }],
    },
    ...when(slides && visible(state.demand), {
      id: "pull",
      base: "W sin θ",
      size: SYMBOL,
      tone: "slip",
      spots: [{ at: pullTip, angles: [dDeg, nDeg, dDeg + 45, dDeg - 90] }],
    }),
    ...when(slides && visible(state.friction), {
      id: "friction",
      base: "μN",
      size: SYMBOL,
      tone: "tangent",
      spots: [{ at: frictionTip, angles: [uDeg, nDeg, uDeg - 45] }],
    }),
    ...when(thetaDeg > 0, {
      id: "theta",
      base: "θ",
      size: SYMBOL,
      tone: "muted",
      spots: [
        {
          at: polar(origin, R_THETA, (90 - thetaDeg / 2) * DEG),
          angles: [90 - thetaDeg / 2, 120 - thetaDeg / 2, 60 - thetaDeg / 2],
        },
        // Beside the arc's end on the vertical, for tilts too small to leave room
        // inside the arc.
        { at: [0, R_THETA], angles: [180, 150] },
      ],
    }),
    // N before alpha: both like the downhill side of the normal, and alpha can
    // slide along its arc where N would leave its arrow.
    {
      id: "normal",
      base: "N",
      size: SYMBOL,
      tone: "normal",
      // At the arrowhead like the other forces, off the dashed line of the normal.
      spots: [
        { at: normalTip, angles: [nDeg - 40, nDeg] },
        { at: mid(origin, normalTip), angles: [dDeg] },
        { at: normalTip, angles: [dDeg] },
      ],
    },
    ...when(mu > 0, {
      id: "alpha",
      base: "α",
      size: SYMBOL,
      tone: "cone",
      spots: [
        {
          at: polar(origin, R_ALPHA_PLATE, alphaMid * DEG),
          angles: [alphaMid, alphaMid - 30, alphaMid + 30],
        },
      ],
    }),
    ...when(thetaDeg > 0, {
      id: "tilt",
      base: "θ",
      size: SYMBOL,
      tone: "muted",
      spots: [
        {
          at: polar(tiltApex, R_TILT, (180 - thetaDeg / 2) * DEG),
          angles: [180 - thetaDeg / 2, 210 - thetaDeg / 2, 150 - thetaDeg / 2],
        },
      ],
    }),
    {
      id: "coin",
      base: "동전",
      size: WORD,
      tone: "muted",
      spots: [
        {
          at: add(centre, add(scale(u, COIN_HALF), scale(n, COIN_HALF_T))),
          angles: [uDeg - 40, uDeg - 75, uDeg, nDeg],
        },
        {
          at: add(centre, add(scale(d, COIN_HALF), scale(n, COIN_HALF_T))),
          angles: [dDeg + 40, dDeg + 75, dDeg],
        },
      ],
      // Farther away the word would seem to name something else. At steep tilts
      // the arrows leave no room by the coin, and the title names it.
      gaps: [0.05, 0.17],
      optional: true,
    },
    {
      id: "plate",
      base: "판",
      size: WORD,
      tone: "muted",
      spots: [
        {
          at: add(scale(u, 1.3), below),
          angles: [nDeg + 180, nDeg + 150, nDeg + 210],
        },
      ],
    },
  ]
  const labels = placeLabels(requests, INCLINE_FRAME, {
    solid: [
      ...plate.flatMap((p, i) => along(p, plate[(i + 1) % plate.length]!)),
      ...coin.flatMap((p, i) => along(p, coin[(i + 1) % coin.length]!)),
      ...along(origin, support),
      ...along(centre, weightTip),
      ...along(origin, normalTip),
      ...along(normalTip, support),
      ...along(origin, cone.tri[1]),
      ...along(origin, cone.tri[2]),
      ...along(cone.tri[1], cone.tri[2]),
      ...(slides
        ? [...along(origin, frictionTip), ...along(centre, pullTip)]
        : []),
      ...[...thetaArc, ...alphaArc, ...tiltArc].map(rounded),
    ],
    faint: [
      ...along(cone.tri[1], cone.far[0]),
      ...along(cone.tri[2], cone.far[1]),
      ...along([0, INCLINE_FRAME[1]], [0, INCLINE_FRAME[3]]),
      ...(thetaDeg > 0 ? along(tiltApex, horizon) : []),
      ...along(normalTip, scale(n, 2)),
    ],
  })

  return (
    <Drawing frame={INCLINE_FRAME} label={label}>
      <Guide
        from={[0, INCLINE_FRAME[1]]}
        to={[0, INCLINE_FRAME[3]]}
        kind="reference"
      />
      {thetaDeg > 0 && <Guide from={tiltApex} to={horizon} kind="reference" />}
      <polygon className="plate" points={svgPoints(plate.map(toSvg))} />
      {/* A coin seen from the side: a thin rectangle with rounded edges, turned
          with the plate. coin holds its corners for the label placement. */}
      <rect
        className="coin"
        x={svgNum(coinCentre[0] - COIN_HALF)}
        y={svgNum(coinCentre[1] - COIN_HALF_T)}
        width={2 * COIN_HALF}
        height={2 * COIN_HALF_T}
        rx={COIN_HALF_T / 2}
        transform={`rotate(${svgNum(thetaDeg)} ${svgNum(coinCentre[0])} ${svgNum(coinCentre[1])})`}
      />
      {tiltArc.length > 0 && <AngleArc points={tiltArc} tone="muted" />}
      <Guide from={origin} to={scale(n, REACH)} kind="axis" />
      <ConeShape cone={cone} />
      {alphaArc.length > 0 && <AngleArc points={alphaArc} tone="cone" />}
      {thetaArc.length > 0 && <AngleArc points={thetaArc} tone="muted" />}
      <Guide from={normalTip} to={support} kind="dotted" />
      <Arrow from={origin} to={normalTip} tone="normal" kind="dashed" />
      <Arrow from={centre} to={weightTip} tone="weight" />
      <Arrow from={origin} to={support} tone="force" />
      {slides && (
        <>
          <Arrow from={centre} to={pullTip} tone="slip" />
          <Arrow from={origin} to={frictionTip} tone="tangent" />
        </>
      )}
      {labels.map((l) => (
        <SvgLabel key={l.id} label={l} />
      ))}
      <style jsx>{`
        .plate {
          fill: var(--fr-body);
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
          stroke-linejoin: round;
          vector-effect: non-scaling-stroke;
        }
        .coin {
          fill: color-mix(in srgb, currentColor 16%, var(--fr-gap));
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
          stroke-linejoin: round;
          vector-effect: non-scaling-stroke;
        }
      `}</style>
    </Drawing>
  )
}

/* --------------------------------- Widget --------------------------------- */

/**
 * A whole number with a real minus sign, "−40": screen readers read the hyphen of
 * "-40" as a dash or skip it.
 */
const signed = (n: number) => (n < 0 ? `−${-n}` : `${n}`)

/**
 * Decimals for the two sides of "a > b": `digits`, or up to two more while both sides
 * print the same number. At mu 0.52 and theta 27.5° one decimal would read
 * "27.5° > 27.5°"; two read "27.50° > 27.47°".
 */
function strictDigits(a: number, b: number, digits: number): number {
  let d = digits
  while (d < digits + 2 && fmt(a, d) === fmt(b, d)) d++
  return d
}

export function FrictionConeSide() {
  const id = useId()
  const [scene, setScene] = useState<Scene>("finger")
  const [mu, setMu] = useState(0.5)
  const [phiDeg, setPhiDeg] = useState(20)
  const [mag, setMag] = useState(1)
  const [thetaDeg, setThetaDeg] = useState(20)

  const alpha = frictionAngle(mu)
  const alphaText = fmtDeg(alpha, 1)
  const muText = fmt(mu, 2)

  let tone: "stick" | "slip"
  let verdict: string
  let facts: ComponentProps<typeof Facts>["items"]
  let legend: LegendItems
  let drawing: ReactNode

  if (scene === "finger") {
    const force = fingerForce(phiDeg, mag, mu)
    const angle = angleFromNormal(force.f)
    const slack = coneSlack(force.f, mu)
    const required = requiredFriction(force.f)
    const sign = force.inside ? "≤" : ">"
    // Equal numbers read true beside "≤", so only ">" may need more decimals.
    const angleDigits = force.inside
      ? 1
      : strictDigits(angle / DEG, alpha / DEG, 1)
    const requiredDigits = force.inside ? 3 : strictDigits(required, mu, 3)
    tone = force.inside ? "stick" : "slip"
    verdict = force.inside
      ? "고착(stick): 힘이 마찰 원뿔 안에 있습니다. 손가락이 미끄러지지 않습니다."
      : `미끄러짐(slip): 힘이 마찰 원뿔 밖으로 나갔습니다. 손가락이 ${force.side > 0 ? "오른쪽" : "왼쪽"}으로 미끄러집니다.`
    facts = [
      { term: "힘과 법선 사이의 각 |φ|", value: fmtDeg(angle, 1) },
      { term: "마찰각 α = tan⁻¹ μ", value: alphaText },
      {
        term: (
          <>
            법선력 f<sub>n</sub> = |f| cos φ
          </>
        ),
        value: fmt(force.fn, 3),
      },
      {
        term: (
          <>
            접선력 f<sub>t</sub> = |f| |sin φ|
          </>
        ),
        value: fmt(Math.abs(force.ft), 3),
      },
      {
        term: (
          <>
            버틸 수 있는 가장 큰 접선력 μf<sub>n</sub>
          </>
        ),
        value: fmt(mu * force.fn, 3),
      },
      {
        term: (
          <>
            필요한 마찰 계수 f<sub>t</sub>/f<sub>n</sub> = |tan φ|
          </>
        ),
        value: `${fmt(required, requiredDigits)} ${sign} μ = ${muText}`,
      },
      force.inside
        ? {
            term: (
              <>
                더 버틸 수 있는 접선력 μf<sub>n</sub> − f<sub>t</sub>
              </>
            ),
            value: fmt(slack, 3),
          }
        : {
            term: (
              <>
                남는 접선력 f<sub>t</sub> − μf<sub>n</sub>
              </>
            ),
            // Positive while slipping, so it must not print as 0.000.
            value: fmt(-slack, strictDigits(-slack, 0, 3)),
          },
      {
        term: "판정 규칙",
        value: `|φ| ≤ α이면 고착입니다. 지금은 ${fmtDeg(angle, angleDigits)} ${sign} ${fmtDeg(alpha, angleDigits)}입니다.`,
      },
    ]
    legend = [
      {
        tone: "cone",
        shape: "fill",
        label:
          mu > 0 ? (
            <span>
              마찰 원뿔 (윗변의 높이가 법선력 f<sub>n</sub>)
            </span>
          ) : (
            "마찰 원뿔 (μ = 0이면 법선 방향의 반직선 하나)"
          ),
      },
      { tone: "force", shape: "line", label: "손가락이 물체에 가하는 힘 f" },
      {
        tone: "normal",
        shape: "dash",
        label: (
          <span>
            법선력 f<sub>n</sub>
          </span>
        ),
      },
      // At phi = 0 no f_t is drawn, and the legend names only what is drawn.
      ...(phiDeg === 0
        ? []
        : ([
            {
              tone: "tangent",
              shape: "dash",
              label: (
                <span>
                  접선력 f<sub>t</sub>
                </span>
              ),
            },
          ] satisfies LegendItems)),
      ...(force.inside
        ? []
        : ([
            {
              tone: "cone",
              shape: "line",
              label: "전달되는 접촉 힘 (원뿔의 모서리 위)",
            },
            {
              tone: "slip",
              shape: "line",
              label: (
                <span>
                  남는 접선력 f<sub>t</sub> − μf<sub>n</sub>
                </span>
              ),
            },
          ] satisfies LegendItems)),
    ]
    drawing = (
      <FingerScene
        mu={mu}
        force={force}
        label={`손가락이 아래에서 물체를 미는 그림. 마찰 계수 μ ${muText}, 마찰각 α ${fmt(alpha / DEG, 1)}도, 힘의 방향 φ ${signed(phiDeg)}도, 힘의 크기 ${fmt(mag, 2)}. 힘이 마찰 원뿔 ${force.inside ? "안에 있어 고착입니다" : `밖에 있어 손가락이 ${force.side > 0 ? "오른쪽" : "왼쪽"}으로 미끄러집니다`}.`}
      />
    )
  } else {
    const theta = thetaDeg * DEG
    const state = inclineState(theta, mu, mu, 1)
    const thetaText = `${fmt(thetaDeg, 1)}°`
    const ruleDigits = state.sticks ? 1 : strictDigits(thetaDeg, alpha / DEG, 1)
    tone = state.sticks ? "stick" : "slip"
    verdict = state.sticks
      ? // The drawing and the legend name this force "버티는 데 필요한 힘".
        "고착(stick): 버티는 데 필요한 힘이 마찰 원뿔 안에 있습니다. 동전이 멈춰 있습니다."
      : "미끄러짐(slip): 판의 기울기가 마찰각 α를 넘었습니다. 동전이 미끄러져 내려갑니다."
    facts = [
      { term: "판의 기울기 θ", value: thetaText },
      { term: "마찰각 α = tan⁻¹ μ", value: alphaText },
      { term: "법선력 N = W cos θ", value: `${fmt(state.normal, 3)} W` },
      {
        term: "판을 따라가는 무게 성분 W sin θ",
        value: `${fmt(state.demand, 3)} W`,
      },
      {
        term: "최대 정지 마찰력 μN = μW cos θ",
        value: `${fmt(state.limit, 3)} W`,
      },
      {
        term: "마찰력",
        value: `${fmt(state.friction, 3)} W (${state.sticks ? "W sin θ와 같습니다" : "μN과 같습니다"})`,
      },
      {
        term: "가속도 a = g (sin θ − μ cos θ)",
        // Positive while sliding, so it must not print as 0.000 g.
        value: state.sticks
          ? "0 (멈춰 있습니다)"
          : `${fmt(state.accelOverG, strictDigits(state.accelOverG, 0, 3))} g`,
      },
      {
        term: "판정 규칙",
        value: `θ ≤ α이면 고착입니다. 지금은 ${fmt(thetaDeg, ruleDigits)}° ${state.sticks ? "≤" : ">"} ${fmtDeg(alpha, ruleDigits)}입니다.`,
      },
    ]
    legend = [
      { tone: "cone", shape: "fill", label: "마찰 원뿔" },
      { tone: "weight", shape: "line", label: "무게 W (무게중심에서)" },
      { tone: "force", shape: "line", label: "버티는 데 필요한 힘 (−W)" },
      { tone: "normal", shape: "dash", label: "법선력 N" },
      {
        tone: "muted",
        shape: "dash",
        label: thetaDeg > 0 ? "연직선과 수평선" : "연직선",
      },
      // At mu = 0 the friction arrow has no length and is not drawn.
      ...(state.sticks || mu === 0
        ? []
        : ([
            {
              tone: "tangent",
              shape: "line",
              label: "마찰력 μN (판을 따라 위로)",
            },
          ] satisfies LegendItems)),
      ...(state.sticks
        ? []
        : ([
            {
              tone: "slip",
              shape: "line",
              label: "판을 따라가는 무게 성분 W sin θ",
            },
          ] satisfies LegendItems)),
    ]
    drawing = (
      <InclineScene
        mu={mu}
        thetaDeg={thetaDeg}
        state={state}
        label={`기울인 판 위의 동전 그림. 판의 기울기 θ ${fmt(thetaDeg, 1)}도, 마찰 계수 μ ${muText}, 마찰각 α ${fmt(alpha / DEG, 1)}도. 버티는 데 필요한 연직 위 방향의 힘이 마찰 원뿔 ${state.sticks ? "안에 있어 동전이 멈춰 있습니다" : "밖에 있어 동전이 미끄러져 내려갑니다"}.`}
      />
    )
  }

  const tilt = thetaDeg === 20 ? "20" : thetaDeg === 30 ? "30" : null

  return (
    <FrictionFigure label="마찰 원뿔과 마찰각 실습">
      <figcaption className="intro">
        마찰 원뿔(friction cone)은 접촉점(contact point)을 지나 전달될 수 있는
        접촉 힘(contact force)을 모두 모은 것입니다(식 (12.16)). 옆에서 보면
        꼭짓점이 접촉점에 있고 축이 접촉 법선(contact normal)인 삼각형으로
        보입니다. 원뿔의 반각(half-angle)이 마찰각(friction angle) α = tan⁻¹
        μ입니다. 교재처럼 정지 마찰 계수(static friction coefficient) μ
        <sub>s</sub>와 운동 마찰 계수(kinetic friction coefficient) μ
        <sub>k</sub>를 같은 마찰 계수(friction coefficient) μ로 둡니다. 힘이
        원뿔 안에 있으면 고착(stick)이고, 밖으로 나가면 미끄러짐(slip)입니다.
      </figcaption>
      <div className="layout">
        <div>
          <div className="title">
            {scene === "finger"
              ? "옆에서 본 마찰 원뿔 (그림 12.18(b))"
              : "기울인 판 위의 동전 (494쪽)"}
          </div>
          {drawing}
          <Legend items={legend} />
          <p className="hint">
            {scene === "finger" ? (
              <>
                손가락의 힘 f는 접촉 법선 방향의 법선력(normal force) f
                <sub>n</sub>과 접촉면 방향의 접선력(tangential force) f
                <sub>t</sub>로 나뉩니다. 원뿔은 높이 f<sub>n</sub>에서 잘라
                그렸습니다. 윗변 절반의 길이 μf<sub>n</sub>이 마찰력(friction
                force)이 버틸 수 있는 가장 큰 접선력입니다. 원뿔 모서리의 점선은
                원뿔이 위로 끝없이 이어진다는 뜻입니다.
              </>
            ) : (
              <>
                힘은 모두 동전의 무게 W를 1로 놓고 그렸습니다. 동전이 멈춰
                있으려면 판이 무게와 크기가 같은 연직 위 방향의 힘을 주어야
                합니다. 이 힘과 접촉 법선 사이의 각은 판의 기울기 θ와 같습니다.
              </>
            )}
          </p>
        </div>

        <div className="side">
          <fieldset>
            {/* "Scene" is the learner's own spelling (AGENTS.md, glossary.md). */}
            <legend>Scene과 마찰</legend>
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
              display={muText}
              onChange={setMu}
            />
            {scene === "finger" ? (
              <>
                <RangeField
                  id={`${id}-phi`}
                  label="힘의 방향 φ"
                  value={phiDeg}
                  min={-80}
                  max={80}
                  step={1}
                  display={`${signed(phiDeg)}°`}
                  onChange={setPhiDeg}
                />
                <RangeField
                  id={`${id}-mag`}
                  label="힘의 크기 |f|"
                  value={mag}
                  min={0.2}
                  max={1.5}
                  step={0.05}
                  display={fmt(mag, 2)}
                  onChange={setMag}
                />
                <p className="hint">
                  φ는 접촉 법선에서 잰 각이고, 양수는 오른쪽입니다.
                </p>
              </>
            ) : (
              <>
                <Choices
                  label="예시"
                  value={tilt}
                  options={TILTS}
                  onChange={(v) => setThetaDeg(Number(v))}
                />
                <RangeField
                  id={`${id}-theta`}
                  label="판의 기울기 θ"
                  value={thetaDeg}
                  min={0}
                  max={70}
                  step={0.5}
                  display={`${fmt(thetaDeg, 1)}°`}
                  onChange={setThetaDeg}
                />
                <p className="hint">θ = 0°이면 판이 수평입니다.</p>
              </>
            )}
          </fieldset>

          <div className="readout" aria-live="polite">
            <Verdict tone={tone}>{verdict}</Verdict>
            <Facts items={facts} />
          </div>
        </div>
      </div>
      <style jsx>{`
        .intro {
          margin: 0 0 0.9rem;
          color: var(--fr-muted);
        }
        /* The drawing, then the controls and the readout beside it from 640 px. */
        .layout {
          display: grid;
          gap: 1rem;
          grid-template-columns: minmax(0, 1fr);
          align-items: start;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          }
        }
        .layout > div {
          min-width: 0;
        }
        /* RangeField and Facts follow the width of this column. */
        .side {
          container-type: inline-size;
        }
        .title {
          margin-bottom: 0.35rem;
          font-weight: 600;
        }
        .hint {
          margin: 0.4rem 0 0;
          font-size: 0.8rem;
          color: var(--fr-muted);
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
        .readout {
          margin-top: 1rem;
        }
      `}</style>
    </FrictionFigure>
  )
}
