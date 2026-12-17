"use client"

/**
 * Lesson 7, pyramid approximation: the friction cone (12.16) cut at f_z = 1 and its
 * inscribed and circumscribed pyramids (Modern Robotics 12.2.1, Figure 12.18(a) and
 * (c), p. 485).
 * The learner moves the tangential force f_t = (f_x, f_y) with f_z = 1 and sees where
 * the circle and the polygons disagree. All friction math comes from friction.ts.
 */

import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent,
} from "react"

import {
  circumscribedAreaRatio,
  circumscribedWorstRatio,
  inFrictionCone,
  inPyramid,
  inscribedAreaRatio,
  inscribedWorstRatio,
  pyramidEdges,
  pyramidWeights,
  tangentialCapacity,
  type Vec2,
  type Vec3,
} from "@workspace/kinematics"

import { labelAt, project, useOrbit, type P2, type View } from "./exp-shared"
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
  fmt,
  svgId,
  svgPointer,
  toSvg,
  type Tone,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgPoints, svgViewBox } from "./svg-number"

type Shown = "inscribed" | "circumscribed" | "both"
type Preset = "book" | "n8" | "n16"
/** A legend entry, drawn only when `show` holds. */
type LegendEntry = ComponentProps<typeof Legend>["items"][number] & {
  show: boolean
}

/** Figure 12.18(c): mu 0.5 and four sides, with the force at 45 degrees. */
const BOOK = { mu: 0.5, n: 4, shown: "both" as Shown, gamma: 45, ft: 0.4 }
const FT_MAX = 1.5

const SHOWN: { value: Shown; label: string }[] = [
  { value: "inscribed", label: "내접" },
  { value: "circumscribed", label: "외접" },
  { value: "both", label: "둘 다" },
]

const PRESETS: { value: Preset; label: string }[] = [
  { value: "book", label: "교재 그림 (n = 4)" },
  { value: "n8", label: "n = 8" },
  { value: "n16", label: "n = 16" },
]

/*
 * Top view, in units of force with f_z = 1 (y up in the model, down in the SVG). It
 * holds the largest |f_t|, 1.5, at a fixed scale, so the circle grows with mu. The
 * grid ends at AXIS; the margins on the left and at the bottom hold its values.
 */
const AXIS = 1.55
const RAY = 1.6
const GRID = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5]
/** Grid values as labels, with a real minus sign. */
const gridText = (c: number) => (c < 0 ? `−${-c}` : String(c))
// The SVG is 3.6 units and about 324 px wide on a 390 px page, 90 px per unit:
// FONT is 15 px with 11.5 px subscripts, TICK_FONT 11.7 px.
const FONT = 0.17
const TICK_FONT = 0.13
/** Distance of the e_i labels beyond the vertices. */
const LABEL_GAP = 0.18
/** Shortest distance between neighbouring e_i labels along their circle. */
const LABEL_SPACING = 0.3
/** Vertex dots closer than this would merge into one blot, so they are left out. */
const DOT_SPACING = 0.1
/** Radius of the transparent grab circle: about 49 px across on a 390 px page. */
const HIT = 0.27
/**
 * Radius of the visible ring at the force point. A small ring keeps the boundary
 * just in front of and behind the point in sight: at the default state the point
 * lies 0.05 outside the inscribed pyramid and 0.1 inside the cone.
 */
const KNOB = 0.05

/* Oblique view: the camera of Figure 12.18(a) a little higher, turning about f_z = 0.5. */
const OBLIQUE_VIEW: View = { az: 30 * DEG, el: 25 * DEG }
const CENTER: Vec3 = [0, 0, 0.5]
/** Length of the f_x and f_y axes while every shape fits inside them. */
const AXIS_3D = 1
/** How far the f_x and f_y axes reach beyond the widest shape once they grow. */
const AXIS_3D_BEYOND = 0.25
/** How far the f_z axis reaches above the rim at f_z = 1, at zoom 1. */
const Z_AXIS_3D_BEYOND = 0.35
/**
 * Half size of the square view box at zoom 1. The axis ends lie hypot(1, 0.5) = 1.12
 * from CENTER and their labels reach about 0.25 farther, so nothing leaves the box at
 * any camera angle.
 */
const OBLIQUE_HALF = 1.42
// 2.84 units across about 324 px on a 390 px page: OBLIQUE_FONT is 15.4 px with
// 11.6 px subscripts.
const OBLIQUE_FONT = 0.135
const RIM_STEPS = 72

/** Path of the circle of radius r about the origin, as two half circles. */
function circlePath(r: number): string {
  const a = svgNum(r)
  const b = svgNum(-r)
  return `M ${a} 0 A ${a} ${a} 0 1 0 ${b} 0 A ${a} ${a} 0 1 0 ${a} 0 Z`
}

/** Path of a closed polygon. */
function polygonPath(points: readonly Vec2[]): string {
  const corners = points.map((p) => `${svgNum(p[0])} ${svgNum(p[1])}`)
  return `M ${corners.join(" L ")} Z`
}

/** The (f_x, f_y) corners of pyramid edges in SVG coordinates. */
const slice = (edges: readonly Vec3[]) => edges.map((e) => toSvg([e[0], e[1]]))

/**
 * Text in a drawing, with an optional subscript, on a halo in the background colour
 * so that it stays readable where it crosses a line. Text takes no vector-effect, so
 * the halo is set in viewBox units, a fifth of the font size: about 3 px around
 * 15 px text.
 */
function SvgText({
  at,
  size,
  base,
  sub,
  anchor = "middle",
  tone,
  bold = false,
}: {
  at: P2
  size: number
  base: string
  sub?: string
  anchor?: "start" | "middle" | "end"
  tone?: Tone
  bold?: boolean
}) {
  return (
    <text
      className="svg-text"
      x={svgNum(at[0])}
      y={svgNum(at[1])}
      fontSize={svgNum(size)}
      strokeWidth={svgNum(size * 0.2)}
      fontWeight={bold ? 600 : undefined}
      textAnchor={anchor}
      dominantBaseline="central"
      style={tone ? { fill: `var(--fr-${tone})` } : undefined}
    >
      {base}
      {sub && (
        <tspan fontSize={svgNum(size * 0.75)} dy={svgNum(size * 0.3)}>
          {sub}
        </tspan>
      )}
      <style jsx>{`
        .svg-text {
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

/* -------------------------------- Top view -------------------------------- */

function TopView({
  mu,
  n,
  showIns,
  showCir,
  ft,
  gamma,
  dir,
  capIns,
  capCir,
  label,
  onDrag,
  onMagnitude,
  onDirection,
}: {
  mu: number
  n: number
  showIns: boolean
  showCir: boolean
  /** |f_t|, the length of the tangential force. */
  ft: number
  gamma: number
  /** Unit vector in the direction gamma. */
  dir: Vec2
  capIns: number
  capCir: number
  label: string
  /** The force point was dragged to (f_x, f_y). */
  onDrag: (fx: number, fy: number) => void
  onMagnitude: (value: number) => void
  onDirection: (value: number) => void
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  // The pointer that holds the handle, and where it grabbed it relative to the point,
  // so that the point does not jump to the pointer.
  const grab = useRef<{ id: number; offset: Vec2 } | null>(null)
  const clipId = svgId(useId(), "plot")

  /** The point at the distance r along gamma, moved `side` to the left of the ray. */
  const along = (r: number, side = 0): Vec2 =>
    toSvg([r * dir[0] - side * dir[1], r * dir[1] + side * dir[0]])

  const inscribed = pyramidEdges(mu, n, "inscribed")
  const insCorners = slice(inscribed)
  const cirCorners = slice(pyramidEdges(mu, n, "circumscribed"))
  const tip = along(ft)
  const force = arrow([0, 0], tip, 0.12)
  const xHead = arrow([0, 0], [AXIS, 0], 0.09)
  const yHead = arrow([0, 0], [0, -AXIS], 0.09)

  // Label every stride-th edge so that neighbouring labels keep LABEL_SPACING apart,
  // and drop the last ones when they would crowd e_1 from the other side.
  const labelRadius = mu + LABEL_GAP
  const stride = Math.ceil(LABEL_SPACING / ((2 * Math.PI * labelRadius) / n))
  const edgeLabels = inscribed.flatMap((e, i) =>
    i % stride === 0 && (i === 0 || n - i >= stride)
      ? [
          {
            i,
            at: toSvg([(e[0] / mu) * labelRadius, (e[1] / mu) * labelRadius]),
          },
        ]
      : []
  )
  const [first, second] = insCorners as [Vec2, Vec2]
  const showDots =
    Math.hypot(second[0] - first[0], second[1] - first[1]) >= DOT_SPACING

  // The f_t label goes at the first place that keeps clear of the e_i labels: left
  // of the tip, right of it, back along the arrow, or beyond the tip on the ray
  // while that stays inside the plot area. The force often ends near the circle,
  // where the e_i labels are.
  const clearOfEdgeLabels = (p: Vec2) =>
    !showIns ||
    edgeLabels.every(
      ({ at }) =>
        Math.abs(at[0] - p[0]) >= 0.24 || Math.abs(at[1] - p[1]) >= 0.2
    )
  const ftLabelAt =
    [
      along(ft, 0.21),
      along(ft, -0.21),
      along(ft - Math.min(0.3, 0.6 * ft), 0.14),
      ...(ft <= 1.25 ? [along(ft + 0.25)] : []),
    ].find(clearOfEdgeLabels) ?? along(ft, 0.21)

  // Where each shape ends along the ray: longer ticks under shorter ones, so that
  // ticks at the same place all stay visible. A circumscribed polygon of few sides
  // can end beyond the ray (2.4 at n 3, mu 1.2); the readout still gives the value.
  const ticks = (
    [
      { tone: "cone", r: mu, half: 0.12, show: true },
      { tone: "circumscribed", r: capCir, half: 0.095, show: showCir },
      { tone: "inscribed", r: capIns, half: 0.07, show: showIns },
    ] satisfies { tone: Tone; r: number; half: number; show: boolean }[]
  ).filter((t) => t.show && t.r <= RAY)

  const pointer = (e: PointerEvent<Element>): Vec2 | null => {
    const svg = svgRef.current
    const p = svg && svgPointer(svg, e.clientX, e.clientY)
    return p ? [p[0], -p[1]] : null
  }
  const release = () => {
    grab.current = null
  }
  // The circumscribed polygon of a few sides can reach 2.4 at mu 1.2: the plot area
  // cuts it off before it covers the values in the margins.
  const clip = `url(#${clipId})`

  return (
    <div className="top-view">
      <svg
        ref={svgRef}
        className="drawing"
        viewBox={svgViewBox(-1.95, -1.65, 3.6, 3.6)}
        role="group"
        aria-label={label}
        onPointerMove={(e) => {
          const held = grab.current
          if (!held || held.id !== e.pointerId) return
          const p = pointer(e)
          if (p) onDrag(p[0] - held.offset[0], p[1] - held.offset[1])
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
      >
        <defs>
          <clipPath id={clipId}>
            <rect
              x={-AXIS}
              y={-AXIS}
              width={svgNum(2 * AXIS)}
              height={svgNum(2 * AXIS)}
            />
          </clipPath>
        </defs>
        {GRID.map((c) => (
          <g key={c}>
            {c !== 0 && (
              <>
                <line className="grid" {...svgLine([c, -AXIS], [c, AXIS])} />
                <line className="grid" {...svgLine([-AXIS, c], [AXIS, c])} />
              </>
            )}
            <SvgText
              at={[c, AXIS + 0.17]}
              size={TICK_FONT}
              base={gridText(c)}
              tone="muted"
            />
            <SvgText
              at={[-AXIS - 0.07, -c]}
              size={TICK_FONT}
              base={gridText(c)}
              anchor="end"
              tone="muted"
            />
          </g>
        ))}

        {/* What each pyramid gets wrong: the even-odd rule fills only the ring
            between the circle and the polygon. */}
        <g clipPath={clip}>
          {showIns && (
            <path
              className="under"
              d={`${circlePath(mu)} ${polygonPath(insCorners)}`}
            />
          )}
          {showCir && (
            <path
              className="over"
              d={`${polygonPath(cirCorners)} ${circlePath(mu)}`}
            />
          )}
        </g>

        <line className="axis" {...svgLine([-AXIS, 0], [AXIS, 0])} />
        <line className="axis" {...svgLine([0, AXIS], [0, -AXIS])} />
        {xHead && <polygon className="axis-head" points={xHead.head} />}
        {yHead && <polygon className="axis-head" points={yHead.head} />}

        <g clipPath={clip}>
          <circle className="cone" {...svgCircle([0, 0], mu)} />
          {showCir && (
            <polygon className="cir" points={svgPoints(cirCorners)} />
          )}
          {showIns && (
            <>
              <polygon className="ins" points={svgPoints(insCorners)} />
              {showDots &&
                insCorners.map((p, i) => (
                  <circle key={i} className="vertex" {...svgCircle(p, 0.035)} />
                ))}
            </>
          )}
        </g>

        <line className="ray" {...svgLine([0, 0], along(RAY))} />
        {force && (
          <>
            <line className="force-line" {...force.line} />
            <polygon className="force-head" points={force.head} />
          </>
        )}
        {ticks.map((t) => (
          <line
            key={t.tone}
            className="tick"
            style={{ stroke: `var(--fr-${t.tone})` }}
            {...svgLine(along(t.r, -t.half), along(t.r, t.half))}
          />
        ))}

        {/* Below the x axis and right of the y axis, clear of the e_i labels on
            the axes even at mu 1.2. */}
        <SvgText
          at={[AXIS - 0.02, 0.27]}
          size={FONT}
          base="f"
          sub="x"
          anchor="end"
        />
        <SvgText
          at={[0.17, -AXIS + 0.06]}
          size={FONT}
          base="f"
          sub="y"
          anchor="start"
        />
        {showIns &&
          edgeLabels.map(({ i, at }) => (
            <SvgText
              key={i}
              at={at}
              size={FONT}
              base="e"
              sub={String(i + 1)}
              tone="inscribed"
            />
          ))}
        {force && (
          <SvgText
            at={ftLabelAt}
            size={FONT}
            base="f"
            sub="t"
            tone="force"
            bold
          />
        )}

        <g
          className="handle"
          role="slider"
          tabIndex={0}
          aria-label="접선력 손잡이. 위아래 방향키로 크기, 좌우 방향키로 방향을 조절합니다."
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={FT_MAX}
          aria-valuenow={ft}
          aria-valuetext={`크기 ${fmt(ft, 2)}, 방향 ${gamma}도`}
          onKeyDown={(e) => {
            // Use the same increments and limits as the two range inputs.
            switch (e.key) {
              case "ArrowUp":
              case "ArrowDown": {
                const delta = e.key === "ArrowUp" ? 1 : -1
                const next = (Math.round(ft * 100) + delta) / 100
                onMagnitude(Math.max(0, Math.min(FT_MAX, next)))
                break
              }
              case "ArrowLeft":
                onDirection(Math.max(0, gamma - 1))
                break
              case "ArrowRight":
                onDirection(Math.min(360, gamma + 1))
                break
              case "Home":
                onMagnitude(0)
                break
              case "End":
                onMagnitude(FT_MAX)
                break
              default:
                return
            }
            e.preventDefault()
          }}
          onPointerDown={(e) => {
            const svg = svgRef.current
            const p = pointer(e)
            if (!svg || !p) return
            svg.setPointerCapture(e.pointerId)
            grab.current = {
              id: e.pointerId,
              offset: [p[0] - ft * dir[0], p[1] - ft * dir[1]],
            }
            e.preventDefault()
          }}
        >
          <circle className="hit" {...svgCircle(tip, HIT)} />
          <circle className="knob" {...svgCircle(tip, KNOB)} />
        </g>
      </svg>
      <style jsx>{`
        .top-view {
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
        }
        .drawing line,
        .drawing circle,
        .drawing polygon,
        .drawing path {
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
        .axis-head {
          fill: var(--fr-muted);
        }
        .under {
          fill: color-mix(in srgb, var(--fr-inscribed) 28%, transparent);
          fill-rule: evenodd;
        }
        .over {
          fill: color-mix(in srgb, var(--fr-circumscribed) 30%, transparent);
          fill-rule: evenodd;
        }
        .cone {
          fill: none;
          stroke: var(--fr-cone);
          stroke-width: 2.5px;
        }
        .ins {
          fill: none;
          stroke: var(--fr-inscribed);
          stroke-width: 2px;
          stroke-linejoin: round;
        }
        .cir {
          fill: none;
          stroke: var(--fr-circumscribed);
          stroke-width: 2px;
          stroke-linejoin: round;
        }
        .vertex {
          fill: var(--fr-inscribed);
        }
        .ray {
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
          stroke-dasharray: 5 4;
        }
        .tick {
          stroke-width: 3px;
          stroke-linecap: round;
        }
        .force-line {
          stroke: var(--fr-force);
          stroke-width: 3px;
          stroke-linecap: round;
        }
        .force-head {
          fill: var(--fr-force);
        }
        /* A ring, so that the boundary ticks under the point stay visible. */
        .knob {
          fill: none;
          stroke: var(--fr-force);
          stroke-width: 2px;
        }
        .handle:focus-visible .hit {
          stroke: currentColor;
          stroke-width: 2px;
          stroke-dasharray: 4 2;
        }
        .hit {
          fill: transparent;
          cursor: grab;
        }
      `}</style>
    </div>
  )
}

/* ------------------------------ Oblique view ------------------------------ */

function ObliqueView({
  mu,
  n,
  showIns,
  showCir,
  f,
  label,
}: {
  mu: number
  n: number
  showIns: boolean
  showCir: boolean
  f: Vec3
  label: string
}) {
  const orbit = useOrbit(OBLIQUE_VIEW)
  const P = (p: Vec3): P2 => project(p, orbit.view, CENTER)

  const inscribed = showIns ? pyramidEdges(mu, n, "inscribed") : []
  const circumscribed = showCir ? pyramidEdges(mu, n, "circumscribed") : []
  // The widest shape at f_z = 1 sets the length of the f_x and f_y axes, and the
  // view box grows with their ends, which lie farthest from CENTER. The box does not
  // depend on the camera, so turning the view never cuts anything off. Text, gaps,
  // arrowheads and the part of the f_z axis above the rim grow with the box, so
  // they keep their size on screen.
  const reach = Math.max(
    mu,
    Math.hypot(f[0], f[1]),
    ...circumscribed.map((e) => Math.hypot(e[0], e[1]))
  )
  const axis = Math.max(AXIS_3D, reach + AXIS_3D_BEYOND)
  const zoom =
    axis > AXIS_3D
      ? Math.hypot(axis, CENTER[2]) / Math.hypot(AXIS_3D, CENTER[2])
      : 1
  const half = OBLIQUE_HALF * zoom
  const font = OBLIQUE_FONT * zoom
  const gap = 0.13 * zoom

  const apex = P([0, 0, 0])
  const rim = Array.from({ length: RIM_STEPS }, (_, k) => {
    const a = (2 * Math.PI * k) / RIM_STEPS
    return P([mu * Math.cos(a), mu * Math.sin(a), 1])
  })
  // Every sixth rim point: twelve generators, 30 degrees apart.
  const generators = rim.filter((_, k) => k % 6 === 0)
  const pyramids = [
    { kind: "cir", corners: circumscribed.map(P) },
    { kind: "ins", corners: inscribed.map(P) },
  ].filter((p) => p.corners.length > 0)
  const axes = [
    { sub: "x", end: P([axis, 0, 0]) },
    { sub: "y", end: P([0, axis, 0]) },
    { sub: "z", end: P([0, 0, 1 + Z_AXIS_3D_BEYOND * zoom]) },
  ].map((a) => ({ ...a, at: labelAt(apex, a.end, gap) }))
  const tip = P(f)
  const force = arrow(apex, tip, 0.1 * zoom)

  // The f label goes beyond the tip, or beside it where it would cover an axis
  // label: in the picture f runs up the f_z axis when it points away from the
  // camera, and lies close to f_x or f_y when the camera looks from far above.
  const beyond = labelAt(apex, tip, gap)
  // beyond - tip points along f; a quarter turn of it, 1.6 times as long, points
  // across f to beside the tip.
  const across: P2 = [1.6 * (tip[1] - beyond[1]), 1.6 * (beyond[0] - tip[0])]
  const clearOfAxisLabels = (p: P2) =>
    axes.every(({ at }) => Math.hypot(p[0] - at[0], p[1] - at[1]) >= 1.5 * font)
  const fLabelAt =
    (
      [
        beyond,
        [tip[0] + across[0], tip[1] + across[1]],
        [tip[0] - across[0], tip[1] - across[1]],
      ] satisfies P2[]
    ).find(clearOfAxisLabels) ?? beyond

  return (
    <div className="oblique-view">
      <svg
        className="drawing"
        viewBox={svgViewBox(-half, -half, 2 * half, 2 * half)}
        role="img"
        tabIndex={0}
        aria-label={label}
        {...orbit.handlers}
      >
        {axes.map(({ sub, end }) => {
          const head = arrow(apex, end, 0.08 * zoom)
          return (
            <g key={sub}>
              <line className="axis" {...svgLine(apex, end)} />
              {head && <polygon className="axis-head" points={head.head} />}
            </g>
          )
        })}

        {generators.map((q, k) => (
          <line key={k} className="generator" {...svgLine(apex, q)} />
        ))}
        <polygon className="disk" points={svgPoints(rim)} />

        {pyramids.map(({ kind, corners }) => (
          <g key={kind} className={kind}>
            {corners.map((q, i) => (
              <line key={i} {...svgLine(apex, q)} />
            ))}
            <polygon points={svgPoints(corners)} />
          </g>
        ))}

        <line className="tangent" {...svgLine(P([0, 0, 1]), tip)} />
        {force && (
          <>
            <line className="force-line" {...force.line} />
            <polygon className="force-head" points={force.head} />
          </>
        )}

        {axes.map(({ sub, at }) => (
          <SvgText key={sub} at={at} size={font} base="f" sub={sub} />
        ))}
        <SvgText at={fLabelAt} size={font} base="f" tone="force" bold />
      </svg>
      <p className="hint">
        그림을 드래그하거나 화살표 키를 눌러 보는 방향을 바꿉니다. 색은 위에서
        본 단면과 같습니다.{" "}
        <button type="button" className="reset" onClick={orbit.reset}>
          시점 초기화
        </button>
      </p>
      <style jsx>{`
        .oblique-view {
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
        .axis {
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
        }
        .axis-head {
          fill: var(--fr-muted);
        }
        .generator {
          stroke: color-mix(in srgb, var(--fr-cone) 45%, transparent);
          stroke-width: 1px;
        }
        .disk {
          fill: color-mix(in srgb, var(--fr-cone) 12%, transparent);
          stroke: var(--fr-cone);
          stroke-width: 2px;
          stroke-linejoin: round;
        }
        .ins line,
        .cir line {
          stroke-width: 1.25px;
        }
        .ins polygon,
        .cir polygon {
          fill: none;
          stroke-width: 2px;
          stroke-linejoin: round;
        }
        .ins line,
        .ins polygon {
          stroke: var(--fr-inscribed);
        }
        .cir line,
        .cir polygon {
          stroke: var(--fr-circumscribed);
        }
        .tangent {
          stroke: var(--fr-force);
          stroke-width: 1.5px;
          stroke-dasharray: 4 3;
        }
        .force-line {
          stroke: var(--fr-force);
          stroke-width: 3px;
          stroke-linecap: round;
        }
        .force-head {
          fill: var(--fr-force);
        }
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

export function FrictionPyramid() {
  const id = useId()
  const [mu, setMu] = useState(BOOK.mu)
  const [n, setN] = useState(BOOK.n)
  const [shown, setShown] = useState<Shown>(BOOK.shown)
  const [gamma, setGamma] = useState(BOOK.gamma)
  const [ft, setFt] = useState(BOOK.ft)

  const g = gamma * DEG
  const dir: Vec2 = [Math.cos(g), Math.sin(g)]
  const f: Vec3 = [ft * dir[0], ft * dir[1], 1]
  const showIns = shown !== "circumscribed"
  const showCir = shown !== "inscribed"
  const inCone = inFrictionCone(f, mu)
  const inIns = inPyramid(f, mu, n, "inscribed")
  const inCir = inPyramid(f, mu, n, "circumscribed")
  const capIns = tangentialCapacity(g, mu, n, "inscribed")
  const capCir = tangentialCapacity(g, mu, n, "circumscribed")
  const weights = showIns ? pyramidWeights(f, mu, n) : null

  let tone: "stick" | "slip" | "neutral"
  let verdict: string
  if (inCone && showIns && !inIns) {
    tone = "neutral"
    verdict =
      "원뿔 안이지만 내접 피라미드 밖입니다. 실제로는 버티는 힘을 내접 피라미드는 버티지 못한다고 봅니다(과소평가, 안전한 쪽)."
  } else if (inCone) {
    tone = "stick"
    verdict = `원뿔 안이고 ${showIns ? "내접" : "외접"} 피라미드 안입니다. 실제로도 버티고 근사도 버틴다고 판단합니다.`
  } else if (showCir && inCir) {
    tone = "slip"
    verdict =
      "원뿔 밖이지만 외접 피라미드 안입니다. 외접 피라미드는 버틴다고 보지만 실제로는 미끄러집니다(과대평가)."
  } else {
    tone = "slip"
    verdict = "원뿔 밖입니다. 접촉이 미끄러집니다."
  }

  const side = (inside: boolean) => (inside ? "안" : "밖")
  const where = [
    `원뿔 ${side(inCone)}`,
    ...(showIns ? [`내접 피라미드 ${side(inIns)}`] : []),
    ...(showCir ? [`외접 피라미드 ${side(inCir)}`] : []),
  ].join(", ")

  const preset: Preset | null =
    mu === BOOK.mu &&
    n === BOOK.n &&
    shown === BOOK.shown &&
    gamma === BOOK.gamma &&
    ft === BOOK.ft
      ? "book"
      : n === 8
        ? "n8"
        : n === 16
          ? "n16"
          : null
  const applyPreset = (p: Preset) => {
    if (p === "book") {
      setMu(BOOK.mu)
      setN(BOOK.n)
      setShown(BOOK.shown)
      setGamma(BOOK.gamma)
      setFt(BOOK.ft)
    } else {
      setN(p === "n8" ? 8 : 16)
    }
  }

  // Dragging rounds like the sliders do, so that both stay in step.
  const dragTo = (fx: number, fy: number) => {
    const size = Math.round(Math.min(FT_MAX, Math.hypot(fx, fy)) * 100) / 100
    setFt(size)
    if (size > 0) setGamma((Math.round(Math.atan2(fy, fx) / DEG) + 360) % 360)
  }

  const legend: LegendEntry[] = [
    {
      tone: "cone",
      shape: "line",
      label: "마찰 원뿔의 단면 (반지름 μ)",
      show: true,
    },
    { tone: "inscribed", shape: "line", label: "내접 피라미드", show: showIns },
    {
      tone: "circumscribed",
      shape: "line",
      label: "외접 피라미드",
      show: showCir,
    },
    {
      tone: "inscribed",
      shape: "fill",
      label:
        "원 안, 내접 피라미드 밖: 내접 피라미드가 놓치는 마찰력 (과소평가)",
      show: showIns,
    },
    {
      tone: "circumscribed",
      shape: "fill",
      label: "원 밖, 외접 피라미드 안: 실제로는 낼 수 없는 마찰력 (과대평가)",
      show: showCir,
    },
    {
      tone: "force",
      shape: "line",
      // One span: each child of a legend item is a flex item, and a flex item
      // drops the lowering of <sub>.
      label: (
        <span>
          접선력 f<sub>t</sub>
        </span>
      ),
      show: true,
    },
    {
      tone: "muted",
      shape: "dash",
      label: "γ 방향 반직선 (눈금: 원과 피라미드의 경계)",
      show: true,
    },
  ]

  // An exceeded limit can round to the load itself (e.g. 0.369707… and
  // 0.37 at μ = 0.5, n = 4, γ = 28°). Keep the readout consistent with the verdict.
  const capacity = (limit: number, inside: boolean) => {
    let digits = 3
    while (!inside && digits < 8 && fmt(limit, digits) === fmt(ft, digits)) {
      digits++
    }
    return fmt(limit, digits)
  }
  const capacities = [
    { term: "원뿔 (μ)", value: fmt(mu, 3) },
    ...(showIns
      ? [{ term: "내접 피라미드", value: capacity(capIns, inIns) }]
      : []),
    ...(showCir
      ? [{ term: "외접 피라미드", value: capacity(capCir, inCir) }]
      : []),
    {
      term: (
        <>
          지금 접선력 |f<sub>t</sub>|
        </>
      ),
      value: fmt(ft, 3),
    },
  ]

  return (
    <FrictionFigure label="마찰 원뿔과 피라미드 근사 실습">
      <figcaption className="intro">
        접촉 힘(contact force) f = (f<sub>x</sub>, f<sub>y</sub>, f<sub>z</sub>
        )의 법선력(normal force) f<sub>z</sub>를 1로 고정하고, 마찰력(friction
        force)인 접선력(tangential force) f<sub>t</sub> = (f<sub>x</sub>, f
        <sub>y</sub>)를 바꿉니다. 마찰 원뿔(friction cone) (12.16)을 f
        <sub>z</sub> = 1에서 자른 단면은 반지름이 마찰 계수(friction
        coefficient) μ인 원입니다. 이 단면에서 내접 피라미드(inscribed
        pyramid)는 꼭짓점이 원 위에 놓인 n각형이고, 외접 피라미드(circumscribed
        pyramid)는 변이 원에 닿는 n각형입니다. 원 대신 n각형을 쓰면 조건이 일차
        부등식이 되어 선형 계획법(linear programming)으로 풀 수 있습니다.
      </figcaption>
      <div className="layout">
        <div className="top">
          <div className="title">
            위에서 본 단면 (f<sub>z</sub> = 1)
          </div>
          <TopView
            mu={mu}
            n={n}
            showIns={showIns}
            showCir={showCir}
            ft={ft}
            gamma={gamma}
            dir={dir}
            capIns={capIns}
            capCir={capCir}
            label={`법선력이 1인 단면을 위에서 본 그림. 마찰 계수 μ ${fmt(mu, 2)}, 옆면 ${n}개, 접선력 크기 ${fmt(ft, 2)}, 방향 ${gamma}도. 힘의 끝점은 ${where}에 있습니다.`}
            onDrag={dragTo}
            onMagnitude={setFt}
            onDirection={setGamma}
          />
          <Legend items={legend.filter((item) => item.show)} />
          <p className="hint">
            화살표 끝의 손잡이를 끌거나 Tab으로 선택하십시오. 위아래 방향키로
            크기를, 좌우 방향키로 방향을 조절합니다.
          </p>
        </div>

        <div className="controls">
          <fieldset>
            <legend>원뿔과 피라미드</legend>
            <Choices
              label="예시"
              value={preset}
              options={PRESETS}
              onChange={applyPreset}
            />
            <RangeField
              id={`${id}-mu`}
              label="마찰 계수 μ"
              value={mu}
              min={0.1}
              max={1.2}
              step={0.01}
              display={fmt(mu, 2)}
              onChange={setMu}
            />
            <RangeField
              id={`${id}-n`}
              label="피라미드 옆면 수 n"
              value={n}
              min={3}
              max={16}
              step={1}
              display={String(n)}
              onChange={setN}
            />
            <RadioChoices
              name={`${id}-shown`}
              label="피라미드"
              value={shown}
              options={SHOWN}
              onChange={setShown}
            />
            <RangeField
              id={`${id}-gamma`}
              label="접선력 방향 γ"
              value={gamma}
              min={0}
              max={360}
              step={1}
              display={`${gamma}°`}
              onChange={setGamma}
            />
            <RangeField
              id={`${id}-ft`}
              label={
                <>
                  접선력 크기 |f<sub>t</sub>|
                </>
              }
              value={ft}
              min={0}
              max={FT_MAX}
              step={0.01}
              display={fmt(ft, 2)}
              onChange={setFt}
            />
          </fieldset>
        </div>

        <div className="readout">
          <div aria-live="polite">
            <Verdict tone={tone}>{verdict}</Verdict>
            <p className="sub">
              γ = {gamma}° 방향으로 허용하는 가장 큰 접선력 (f<sub>z</sub> = 1)
            </p>
            <Facts items={capacities} />
            {showIns && (
              <>
                <p className="sub">
                  내접 피라미드의 모서리 벡터 e<sub>i</sub>로 나타내기
                </p>
                <p className="note">
                  e<sub>i</sub> = (μ cos θ<sub>i</sub>, μ sin θ<sub>i</sub>, 1),
                  θ<sub>i</sub> = 360° × (i − 1)/n
                </p>
                {weights ? (
                  <>
                    <p className="line">
                      f = Σ k<sub>i</sub> e<sub>i</sub>, 모든 k<sub>i</sub> ≥ 0
                    </p>
                    <p className="weights">
                      {weights.map((k, i) => (
                        <span key={i}>
                          k<sub>{i + 1}</sub> = {fmt(k, 3)}
                        </span>
                      ))}
                    </p>
                    <p className="line">
                      Σ k<sub>i</sub> ={" "}
                      {fmt(
                        weights.reduce((sum, k) => sum + k, 0),
                        3
                      )}{" "}
                      = f<sub>z</sub>
                    </p>
                    {n >= 4 && (
                      <p className="note">
                        옆면이 4개 이상이고 힘이 피라미드 내부에 있으면 가중치를
                        여러 가지로 정할 수 있습니다. 여기서는 γ 양쪽의 두
                        모서리에 먼저 나누고, 남은 몫을 모든 모서리에 고르게
                        더했습니다.
                      </p>
                    )}
                  </>
                ) : (
                  <p className="line">
                    모서리 벡터 e<sub>i</sub>에 음이 아닌 가중치를 곱해 더하는
                    방법(positive span)으로는 만들 수 없습니다.
                  </p>
                )}
              </>
            )}
          </div>

          <table className="ratios">
            <caption>가장 나쁜 방향의 허용 비율과 넓이 비율, 원뿔 = 1</caption>
            <thead>
              <tr>
                <th scope="col">n = {n}</th>
                <th scope="col">가장 나쁜 방향</th>
                <th scope="col">넓이</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">내접 피라미드</th>
                <td>{fmt(inscribedWorstRatio(n), 3)}</td>
                <td>{fmt(inscribedAreaRatio(n), 3)}</td>
              </tr>
              <tr>
                <th scope="row">외접 피라미드</th>
                <td>{fmt(circumscribedWorstRatio(n), 3)}</td>
                <td>{fmt(circumscribedAreaRatio(n), 3)}</td>
              </tr>
            </tbody>
          </table>
          <p className="note">
            내접 피라미드는 가장 나쁜 방향에서 원뿔의 cos(180°/n)배만 허용하고,
            외접 피라미드는 1/cos(180°/n)배까지 허용합니다. 넓이 비율은 f
            <sub>z</sub> = 1인 단면에서 다각형의 넓이를 원의 넓이로 나눈
            값입니다.
          </p>
        </div>

        <div className="oblique">
          <div className="title">비스듬히 본 원뿔과 피라미드</div>
          <ObliqueView
            mu={mu}
            n={n}
            showIns={showIns}
            showCir={showCir}
            f={f}
            label={`마찰 원뿔과 피라미드를 비스듬히 본 그림. 힘 f는 (${fmt(f[0], 2)}, ${fmt(f[1], 2)}, 1)이고 ${where}에 있습니다. 드래그하거나 화살표 키로 보는 방향을 바꿀 수 있습니다.`}
          />
        </div>
      </div>
      <style jsx>{`
        .intro {
          margin: 0 0 0.9rem;
          color: var(--fr-muted);
        }
        .layout {
          display: grid;
          gap: 1rem;
          grid-template-columns: minmax(0, 1fr);
          grid-template-areas:
            "top"
            "controls"
            "readout"
            "oblique";
        }
        /* Two columns: the drawings on the left, and the readout right below the
           controls, so that the verdict stays in view while a slider moves. */
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            grid-template-areas:
              "top controls"
              "top readout"
              "oblique readout";
            align-items: start;
          }
        }
        .layout > div {
          min-width: 0;
        }
        .top {
          grid-area: top;
        }
        /* A query container, so that RangeField stacks its label above the slider
           in the narrow column of the two-column layout. */
        .controls {
          grid-area: controls;
          container-type: inline-size;
        }
        .readout {
          grid-area: readout;
        }
        .oblique {
          grid-area: oblique;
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
        .hint {
          margin: 0.4rem 0 0;
          font-size: 0.8rem;
          color: var(--fr-muted);
        }
        .sub {
          margin: 0.75rem 0 0.3rem;
          font-weight: 600;
        }
        .line {
          margin: 0.2rem 0;
        }
        .weights {
          display: flex;
          flex-wrap: wrap;
          gap: 0.1rem 0.8rem;
          margin: 0.2rem 0;
          font-variant-numeric: tabular-nums;
        }
        .weights span {
          white-space: nowrap;
        }
        .note {
          margin: 0.3rem 0 0;
          font-size: 0.8rem;
          color: var(--fr-muted);
        }
        .ratios {
          width: 100%;
          margin-top: 1rem;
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
          padding: 0.25rem 0.4rem;
          border-bottom: 1px solid var(--fr-border);
          text-align: right;
        }
        thead th:first-child,
        tbody th {
          text-align: left;
        }
        thead th {
          font-weight: 600;
        }
        tbody th {
          font-weight: 400;
        }
      `}</style>
    </FrictionFigure>
  )
}
