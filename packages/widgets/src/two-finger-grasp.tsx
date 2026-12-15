"use client"

import { useId, useMemo, useState, type MouseEvent } from "react"

import {
  TRIANGLE,
  TRIANGLE_GRASPS,
  closureWeights,
  contactAxes,
  frictionAngle,
  graspQuality,
  graspWrenches,
  lineOfSight,
  planarConeEdges,
  planarForceClosure,
  rank3,
  triangleGraspContacts,
  type PlanarContact,
  type TriangleGrasp,
  type Vec2,
} from "@workspace/kinematics"

import {
  Choices,
  DEG,
  Facts,
  FrictionFigure,
  RangeField,
  Verdict,
  arrow,
  fmt,
  fmtDeg,
  svgPointer,
  toSvg,
  wedge,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgPoints, svgViewBox } from "./svg-number"

type PresetName = keyof typeof TRIANGLE_GRASPS

const PRESETS: readonly { value: PresetName; label: string }[] = [
  { value: "a", label: "그림 12.22(a)" },
  { value: "b", label: "그림 12.22(b)" },
  { value: "level", label: "같은 높이, μ = tan 30°" },
]

/* ------------------------------ Grasp drawing ------------------------------ */

/**
 * The drawing in model units (y up; the triangle has side 1). Wide enough for the
 * finger names at every placement and for cones that reach below the base.
 */
const VIEW = { left: -0.8, right: 0.8, bottom: -0.62, top: 0.79 }
/** About 12 px on screen when the drawing is 320 px wide. */
const FONT = 0.06
const SUB_FONT = svgNum(0.7 * FONT)
const SUB_SHIFT = svgNum(0.3 * FONT)
/**
 * Half-sizes of the labels, for placing them: measured in Chromium (a Korean glyph
 * is about 1 em, "line of sight" 5.7 em), with room for wider fonts.
 */
const LABEL_HALF_HEIGHT = 0.6 * FONT
const FINGER_NAME_HALF = 2 * FONT
const ARC_NAME_HALF = 0.6 * FONT
const SIGHT_NAME_HALF = 3.15 * FONT
const FORCE_NAME_HALF = 3.5 * FONT
const CONE_LENGTH = 0.35
const NORMAL_LENGTH = 0.22
const FINGER_LENGTH = 0.2
const FINGER_RADIUS = 0.045
/** Height of a finger name above the outer end of its finger. */
const FINGER_NAME_RISE = 0.095
const ARC_RADIUS = 0.1
/** A smaller arc would hide under the contact dot. */
const MIN_ARC_RADIUS = 0.04
const ARC_NAME = 0.19
/** Room between an angle name and its arc, and between the two angle names. */
const MARK_GAP = 0.018
const SIGHT_EXTENSION = 0.1
const FORCE_LENGTH = 0.3
/** Shorter force arrows would be lost among the contact dots and the angle arcs. */
const MIN_FORCE_LENGTH = 0.1
const FORCE_HEAD = 0.055

/** The point at the distance r from p in the direction angle. */
const polar = (p: Vec2, angle: number, r: number): Vec2 => [
  p[0] + r * Math.cos(angle),
  p[1] + r * Math.sin(angle),
]

/** x and y attributes of a model point. */
const svgXY = (p: Vec2) => {
  const q = toSvg(p)
  return { x: svgNum(q[0]), y: svgNum(q[1]) }
}

/** A label's box in model units: its centre and half-sizes. */
interface Box {
  c: Vec2
  w: number
  h: number
}

const overlaps = (a: Box, b: Box) =>
  Math.abs(a.c[0] - b.c[0]) < a.w + b.w && Math.abs(a.c[1] - b.c[1]) < a.h + b.h

const inView = (b: Box) =>
  b.c[0] - b.w >= VIEW.left &&
  b.c[0] + b.w <= VIEW.right &&
  b.c[1] - b.h >= VIEW.bottom &&
  b.c[1] + b.h <= VIEW.top

/**
 * A spot for a horizontal label of the half-width w beside the line of sight, across
 * from its midpoint: on the side `up` first, then on the other side, one label height
 * farther out at each try, until the label keeps clear of the boxes `taken`. The
 * first spot on each side just clears the line itself.
 */
function besideLine(
  mid: Vec2,
  up: Vec2,
  w: number,
  taken: readonly Box[]
): Box {
  const h = LABEL_HALF_HEIGHT
  const clear = 0.02 + w * Math.abs(up[0]) + h * Math.abs(up[1])
  const spots = [1, -1, 2, -2, 3, -3].map((k): Box => {
    const s = Math.sign(k) * (clear + (Math.abs(k) - 1) * 2.2 * h)
    return { c: [mid[0] + s * up[0], mid[1] + s * up[1]], w, h }
  })
  return (
    spots.find((b) => inView(b) && !taken.some((t) => overlaps(b, t))) ??
    spots[0]!
  )
}

/**
 * The contact force k_a f_a + k_b f_b that the solution of (12.14) puts on the two
 * cone edges of a contact, in the order of planarConeEdges and graspWrenches.
 */
function contactForce(
  contact: PlanarContact,
  mu: number,
  ka: number,
  kb: number
): Vec2 {
  const [fa, fb] = planarConeEdges(contact.normalAngle, mu)
  return [ka * fa[0] + kb * fb[0], ka * fa[1] + kb * fb[1]]
}

function GraspView({
  contacts,
  mu,
  closure,
  forces,
  label,
}: {
  contacts: readonly [PlanarContact, PlanarContact]
  mu: number
  closure: boolean
  /** Balancing contact forces from (12.14), or null without force closure. */
  forces: readonly [Vec2, Vec2] | null
  label: string
}) {
  const alpha = frictionAngle(mu)
  const [c1, c2] = contacts
  const d: Vec2 = [c2.p[0] - c1.p[0], c2.p[1] - c1.p[1]]
  const dist = Math.hypot(d[0], d[1])
  const u: Vec2 = [d[0] / dist, d[1] / dist]
  // Across the line of sight, toward the top vertex.
  const up: Vec2 = u[0] >= 0 ? [-u[1], u[0]] : [u[1], -u[0]]
  const mid: Vec2 = [(c1.p[0] + c2.p[0]) / 2, (c1.p[1] + c2.p[1]) / 2]
  // How far the box of a beta name reaches along the line of sight from its centre.
  const nameReach =
    ARC_NAME_HALF * Math.abs(u[0]) + LABEL_HALF_HEIGHT * Math.abs(u[1])

  const marks = contacts.map((c, i) => {
    const { n } = contactAxes(c.normalAngle)
    const toward: Vec2 = i === 0 ? u : [-u[0], -u[1]]
    // Signed turn from the normal to the line of sight, in (-pi, pi]: the arc of beta.
    let turn = Math.atan2(toward[1], toward[0]) - c.normalAngle
    turn -= 2 * Math.PI * Math.round(turn / (2 * Math.PI))
    const bisector = c.normalAngle + turn / 2
    // The name of beta sits on the bisector and stays on its own half of the line of
    // sight, with the arc inside the name, so that two contacts close together keep
    // their marks apart. Without room for both, the marks are left out.
    const nameRadius = Math.min(
      ARC_NAME,
      (dist / 2 - nameReach - MARK_GAP / 2) / Math.cos(turn / 2)
    )
    const arcRadius = Math.min(
      ARC_RADIUS,
      nameRadius - ARC_NAME_HALF - MARK_GAP
    )
    const angleMark =
      arcRadius >= MIN_ARC_RADIUS
        ? {
            arc: wedge(c.p, bisector, Math.abs(turn) / 2, arcRadius, 12)
              .slice(1)
              .map(toSvg),
            name: polar(c.p, bisector, nameRadius),
          }
        : null
    // The finger lies outside the body, along the outward normal -n.
    const end: Vec2 = [
      c.p[0] - FINGER_LENGTH * n[0],
      c.p[1] - FINGER_LENGTH * n[1],
    ]
    const at = toSvg(c.p)
    return {
      p: c.p,
      tone: i === 0 ? "t1" : "t2",
      at,
      cone: wedge(c.p, c.normalAngle, alpha, CONE_LENGTH).map(toSvg),
      edges: [-alpha, alpha].map((a) =>
        toSvg(polar(c.p, c.normalAngle + a, CONE_LENGTH))
      ),
      normal: toSvg(polar(c.p, c.normalAngle, NORMAL_LENGTH)),
      angleMark,
      // A capsule drawn along +x, turned to the outward normal. SVG angles grow
      // clockwise because the SVG y axis points down.
      finger: `translate(${svgNum(at[0])} ${svgNum(at[1])}) rotate(${svgNum(
        -Math.atan2(-n[1], -n[0]) / DEG
      )})`,
      end,
      fingerName: [end[0], end[1] + FINGER_NAME_RISE] as Vec2,
    }
  })

  // Both arrows share one scale. They stop short of each other, so that two contacts
  // close together still show two arrows meeting head to head. Contacts nearly on
  // top of each other leave no room for them; the readout still lists k.
  const forceLength = Math.min(FORCE_LENGTH, 0.42 * dist)
  let arrows: { tone: string; shape: NonNullable<ReturnType<typeof arrow>> }[] =
    []
  if (forces && forceLength >= MIN_FORCE_LENGTH) {
    const longest = Math.max(...forces.map((f) => Math.hypot(f[0], f[1])))
    const scale = forceLength / longest
    arrows = forces.flatMap((f, i) => {
      const p = contacts[i]!.p
      const shape = arrow(
        toSvg(p),
        toSvg([p[0] + scale * f[0], p[1] + scale * f[1]]),
        FORCE_HEAD
      )
      return shape ? [{ tone: i === 0 ? "t1" : "t2", shape }] : []
    })
  }

  // The two line labels avoid the angle names, the finger names and the fingers.
  const taken: Box[] = marks.flatMap((m) => [
    ...(m.angleMark
      ? [{ c: m.angleMark.name, w: ARC_NAME_HALF, h: LABEL_HALF_HEIGHT }]
      : []),
    { c: m.fingerName, w: FINGER_NAME_HALF, h: LABEL_HALF_HEIGHT },
    {
      c: [(m.p[0] + m.end[0]) / 2, (m.p[1] + m.end[1]) / 2],
      w: Math.abs(m.end[0] - m.p[0]) / 2 + FINGER_RADIUS,
      h: Math.abs(m.end[1] - m.p[1]) / 2 + FINGER_RADIUS,
    },
  ])
  const sightName = besideLine(mid, up, SIGHT_NAME_HALF, taken)
  const forceName =
    arrows.length > 0
      ? besideLine(mid, up, FORCE_NAME_HALF, [...taken, sightName])
      : null

  return (
    <svg
      className="grasp"
      viewBox={svgViewBox(
        VIEW.left,
        -VIEW.top,
        VIEW.right - VIEW.left,
        VIEW.top - VIEW.bottom
      )}
      role="img"
      aria-label={label}
    >
      <polygon className="body" points={svgPoints(TRIANGLE.map(toSvg))} />
      {marks.map((m) => (
        <g key={m.tone} className={m.tone}>
          <polygon className="cone" points={svgPoints(m.cone)} />
          {m.edges.map((e, k) => (
            <line key={k} className="edge" {...svgLine(m.at, e)} />
          ))}
          <line className="normal" {...svgLine(m.at, m.normal)} />
        </g>
      ))}
      <line
        className={closure ? "sight stick" : "sight slip"}
        {...svgLine(
          toSvg([
            c1.p[0] - SIGHT_EXTENSION * u[0],
            c1.p[1] - SIGHT_EXTENSION * u[1],
          ]),
          toSvg([
            c2.p[0] + SIGHT_EXTENSION * u[0],
            c2.p[1] + SIGHT_EXTENSION * u[1],
          ])
        )}
      />
      {marks.map(
        (m) =>
          m.angleMark && (
            <polyline
              key={m.tone}
              className="arc"
              points={svgPoints(m.angleMark.arc)}
            />
          )
      )}
      {arrows.map(({ tone, shape }) => (
        <g key={tone} className={tone}>
          <line className="shaft" {...shape.line} />
          <polygon className="head" points={shape.head} />
        </g>
      ))}
      {marks.map((m) => (
        <g key={m.tone} className={m.tone}>
          <g transform={m.finger}>
            <rect
              className="finger"
              x={0}
              y={-FINGER_RADIUS}
              width={FINGER_LENGTH}
              height={2 * FINGER_RADIUS}
              rx={FINGER_RADIUS}
            />
          </g>
          <circle className="contact" {...svgCircle(m.at, 0.02)} />
        </g>
      ))}
      {marks.map((m, i) => (
        <g key={m.tone}>
          <text
            className="name"
            {...svgXY(m.fingerName)}
            dy="0.35em"
            textAnchor="middle"
            fontSize={FONT}
          >
            손가락 {i + 1}
          </text>
          {m.angleMark && (
            <text
              className="name"
              {...svgXY(m.angleMark.name)}
              dy="0.35em"
              textAnchor="middle"
              fontSize={FONT}
            >
              β
              <tspan fontSize={SUB_FONT} dy={SUB_SHIFT}>
                {i + 1}
              </tspan>
            </text>
          )}
        </g>
      ))}
      <text
        className="name"
        {...svgXY(sightName.c)}
        dy="0.35em"
        textAnchor="middle"
        fontSize={FONT}
      >
        line of sight
      </text>
      {forceName && (
        <text
          className="name"
          {...svgXY(forceName.c)}
          dy="0.35em"
          textAnchor="middle"
          fontSize={FONT}
        >
          서로 누르는 힘
        </text>
      )}
      <style jsx>{`
        .grasp {
          display: block;
          width: 100%;
          height: auto;
          max-width: 28rem;
          margin: 0 auto;
        }
        .t1 {
          --tone: var(--fr-contact1);
        }
        .t2 {
          --tone: var(--fr-contact2);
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
          stroke-linejoin: round;
        }
        .cone {
          fill: var(--tone);
          fill-opacity: 0.2;
          stroke: none;
        }
        .edge {
          stroke: var(--tone);
          stroke-width: 1.75px;
          stroke-linecap: round;
        }
        .normal {
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
          stroke-dasharray: 3 3;
        }
        .sight {
          stroke-width: 2px;
          stroke-dasharray: 7 4;
        }
        .stick {
          stroke: var(--fr-stick);
        }
        .slip {
          stroke: var(--fr-slip);
        }
        .arc {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.25px;
        }
        .shaft {
          stroke: var(--tone);
          stroke-width: 2.5px;
        }
        .head {
          fill: var(--tone);
          stroke: none;
        }
        .finger {
          fill: var(--tone);
          fill-opacity: 0.85;
          stroke: var(--tone);
          stroke-width: 1px;
        }
        .contact {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .name {
          fill: currentColor;
          font-weight: 600;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 0.013;
          stroke-linejoin: round;
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------- Map of placements ---------------------------- */

/** Cell centres of the map: finger positions 0.05, 0.10, ..., 0.95. */
const MAP_POSITIONS = Array.from({ length: 19 }, (_, i) => (i + 1) / 20)
const MAP_SIZE = MAP_POSITIONS.length

/** Upper bounds of the colour bins of the required friction coefficient. */
const BIN_BOUNDS = [0.7, 0.9, 1.2, 2] as const
const BIN_LABELS = ["0.7 미만", "0.7 ~ 0.9", "0.9 ~ 1.2", "1.2 ~ 2", "2 이상"]

function heatBin(required: number): number {
  const bin = BIN_BOUNDS.findIndex((bound) => required < bound)
  return bin === -1 ? BIN_BOUNDS.length : bin
}

/**
 * The map draws a finger position p at 100 p: x for the left finger, y = 100 - 100 p
 * for the right finger, so the cells are 5 units wide. The margins hold the ticks
 * and the axis names; the font is about 12 px when the map is 320 px wide.
 */
const MAP_FONT = 4.6
const MAP_TICKS = [
  { at: 5, text: "0.05" },
  { at: 50, text: "0.5" },
  { at: 95, text: "0.95" },
]

function PlacementMap({
  left,
  right,
  mu,
  onPick,
}: {
  left: number
  right: number
  mu: number
  onPick: (left: number, right: number) => void
}) {
  // Index j * MAP_SIZE + i for the right finger at position j and the left at i.
  const required = useMemo(
    () =>
      MAP_POSITIONS.flatMap((r) =>
        MAP_POSITIONS.map((l) => {
          const [c1, c2] = triangleGraspContacts({ left: l, right: r })
          return lineOfSight(c1, c2).requiredMu
        })
      ),
    []
  )
  const closure = useMemo(
    () =>
      MAP_POSITIONS.flatMap((r) =>
        MAP_POSITIONS.map((l) =>
          planarForceClosure(triangleGraspContacts({ left: l, right: r }), mu)
        )
      ),
    [mu]
  )
  const count = closure.filter(Boolean).length

  const pick = (e: MouseEvent<SVGSVGElement>) => {
    const p = svgPointer(e.currentTarget, e.clientX, e.clientY)
    if (!p) return
    const i = Math.round(p[0] / 5) - 1
    const j = Math.round((100 - p[1]) / 5) - 1
    if (i < 0 || i >= MAP_SIZE || j < 0 || j >= MAP_SIZE) return
    onPick((i + 1) / 20, (j + 1) / 20)
  }
  const ring: Vec2 = [100 * left, 100 - 100 * right]

  return (
    <>
      <svg
        className="map"
        viewBox="-20 -3 122 120"
        role="img"
        aria-label={`가로축이 왼쪽 손가락 위치, 세로축이 오른쪽 손가락 위치인 19 × 19 격자입니다. 칸의 색은 force closure에 필요한 마찰 계수를 다섯 구간으로 나눠 보여 줍니다. 같은 높이인 대각선의 칸이 0.577로 가장 작습니다. 지금 μ에서 force closure인 칸은 ${count}개입니다. 고리는 지금 손가락 위치 (${fmt(left, 2)}, ${fmt(right, 2)})입니다.`}
        onClick={pick}
      >
        {required.map((value, n) => (
          <rect
            key={n}
            className="cell"
            x={5 * (n % MAP_SIZE) + 2.5}
            y={92.5 - 5 * Math.floor(n / MAP_SIZE)}
            width={5}
            height={5}
            style={{ fill: `var(--fr-heat-${heatBin(value)})` }}
          />
        ))}
        <rect className="frame" x={2.5} y={2.5} width={95} height={95} />
        {closure.map(
          (ok, n) =>
            ok && (
              <circle
                key={n}
                className="dot"
                cx={5 * (n % MAP_SIZE) + 5}
                cy={95 - 5 * Math.floor(n / MAP_SIZE)}
                r={1.3}
              />
            )
        )}
        <circle className="ring-halo" {...svgCircle(ring, 3.6)} />
        <circle className="ring" {...svgCircle(ring, 3.6)} />
        {MAP_TICKS.map((t) => (
          <g key={t.at}>
            <line className="tick" x1={t.at} y1={97.5} x2={t.at} y2={99.5} />
            <text
              className="tick-label"
              x={t.at}
              y={104.5}
              dy="0.35em"
              textAnchor="middle"
              fontSize={MAP_FONT}
            >
              {t.text}
            </text>
            <line
              className="tick"
              x1={2.5}
              y1={100 - t.at}
              x2={0.5}
              y2={100 - t.at}
            />
            <text
              className="tick-label"
              x={-0.5}
              y={100 - t.at}
              dy="0.35em"
              textAnchor="end"
              fontSize={MAP_FONT}
            >
              {t.text}
            </text>
          </g>
        ))}
        <text
          className="axis-label"
          x={50}
          y={112.5}
          dy="0.35em"
          textAnchor="middle"
          fontSize={MAP_FONT}
        >
          왼쪽 손가락 위치
        </text>
        <text
          className="axis-label"
          transform="translate(-15.5 50) rotate(-90)"
          dy="0.35em"
          textAnchor="middle"
          fontSize={MAP_FONT}
        >
          오른쪽 손가락 위치
        </text>
      </svg>
      <div className="key">
        <span className="key-title">필요한 마찰 계수</span>
        {BIN_LABELS.map((text, bin) => (
          <span key={bin} className="key-item">
            <span
              className="swatch"
              style={{ background: `var(--fr-heat-${bin})` }}
            />
            {text}
          </span>
        ))}
      </div>
      <div className="key">
        <span className="key-item">
          <span className="swatch dot-swatch" />
          지금 μ에서 force closure
        </span>
        <span className="key-item">
          <span className="swatch ring-swatch" />
          지금 손가락 위치
        </span>
      </div>
      <p className="hint">
        칸을 누르면 두 손가락이 그 칸의 위치로 옮겨 갑니다.
      </p>
      <style jsx>{`
        .map {
          display: block;
          width: 100%;
          height: auto;
          max-width: 24rem;
          margin: 0 auto;
          cursor: pointer;
          touch-action: manipulation;
        }
        rect,
        line,
        circle {
          vector-effect: non-scaling-stroke;
        }
        .cell {
          stroke: var(--fr-gap);
          stroke-width: 0.75px;
        }
        .frame {
          fill: none;
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .dot {
          fill: var(--fr-stick);
          stroke: var(--fr-gap);
          stroke-width: 1px;
        }
        .ring-halo {
          fill: none;
          stroke: var(--fr-gap);
          stroke-width: 5px;
        }
        .ring {
          fill: none;
          stroke: currentColor;
          stroke-width: 2.5px;
        }
        .tick {
          stroke: var(--fr-muted);
          stroke-width: 1px;
        }
        .tick-label,
        .axis-label {
          fill: currentColor;
          font-variant-numeric: tabular-nums;
        }
        .axis-label {
          font-weight: 600;
        }
        .key {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.25rem 0.75rem;
          margin-top: 0.4rem;
          font-size: 0.8rem;
        }
        .key-title {
          font-weight: 600;
        }
        .key-item {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          font-variant-numeric: tabular-nums;
        }
        .swatch {
          display: inline-block;
          flex: none;
          width: 0.85rem;
          height: 0.85rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.2rem;
        }
        .dot-swatch {
          width: 0.55rem;
          height: 0.55rem;
          border-radius: 50%;
          border-color: var(--fr-gap);
          background: var(--fr-stick);
        }
        .ring-swatch {
          border: 2.5px solid currentColor;
          border-radius: 50%;
        }
        .hint {
          margin: 0.4rem 0 0;
          color: var(--fr-muted);
          font-size: 0.8rem;
        }
      `}</style>
    </>
  )
}

/* --------------------------------- Widget ---------------------------------- */

export function TwoFingerGrasp() {
  const id = useId()
  const [grasp, setGrasp] = useState<TriangleGrasp>(TRIANGLE_GRASPS.a)
  const { left, right, mu } = grasp

  const contacts = triangleGraspContacts(grasp)
  const alpha = frictionAngle(mu)
  const sight = lineOfSight(contacts[0], contacts[1])
  const wrenches = graspWrenches(contacts, mu)
  // The textbook test (rank F = 3 and a solution of (12.14)). Comparing mu with
  // sight.requiredMu instead can differ in the last bit: at the preset "level",
  // mu = tan 30 deg is 2 ULPs above the computed requiredMu.
  const closure = planarForceClosure(contacts, mu)
  const k = closureWeights(wrenches)
  const forces: [Vec2, Vec2] | null = k
    ? [
        contactForce(contacts[0], mu, k[0], k[1]),
        contactForce(contacts[1], mu, k[2], k[3]),
      ]
    : null
  const quality = graspQuality(contacts, mu, [0, 0], TRIANGLE[2][1])
  const onEdge = Math.abs(mu - sight.requiredMu) < 1e-9

  let verdict: string
  let summary: string
  if (closure) {
    verdict =
      "force closure입니다. 두 접촉점을 잇는 직선(line of sight)이 두 마찰 원뿔 안에 있습니다. 두 손가락이 서로 마주 누르는 힘으로 어떤 외부 렌치에도 버틸 수 있습니다."
    summary = "두 각이 모두 α보다 작아서 force closure입니다."
  } else if (sight.requiredMu === Infinity) {
    verdict =
      "force closure가 아닙니다. 이 위치에서는 마찰 계수를 아무리 키워도 두 접촉점을 잇는 직선이 마찰 원뿔 안에 들어오지 않습니다."
    summary = "어떤 마찰 계수로도 force closure가 되지 않습니다."
  } else if (onEdge) {
    verdict =
      "force closure가 아닙니다. μ가 필요한 값과 같아서 직선이 마찰 원뿔의 모서리에 놓입니다. μ를 조금만 키우면 force closure가 됩니다."
    summary = "큰 쪽의 β가 α와 같아서 force closure가 아닙니다."
  } else {
    verdict =
      "force closure가 아닙니다. 두 접촉점을 잇는 직선이 마찰 원뿔 밖으로 나갑니다."
    summary = "α보다 큰 β가 있어서 force closure가 아닙니다."
  }

  const preset =
    PRESETS.find(({ value }) => {
      const p = TRIANGLE_GRASPS[value]
      return p.left === left && p.right === right && p.mu === mu
    })?.value ?? null

  return (
    <FrictionFigure label="두 손가락 파지와 force closure 실습">
      <div className="layout">
        <div className="panel grasp-panel">
          <div className="title">그림 12.22의 정삼각형과 두 손가락</div>
          <GraspView
            contacts={contacts}
            mu={mu}
            closure={closure}
            forces={forces}
            label={`두 손가락이 정삼각형의 왼쪽 변 ${fmt(left, 2)} 위치와 오른쪽 변 ${fmt(right, 2)} 위치를 누릅니다. 마찰각 α는 ${fmtDeg(alpha)}, β₁은 ${fmtDeg(sight.beta1)}, β₂는 ${fmtDeg(sight.beta2)}입니다. ${summary}`}
          />
          <p className="caption">
            색칠한 부채꼴은 접촉점(contact point)의 마찰 원뿔(friction
            cone)입니다. 원뿔의 반각은 마찰각(friction angle) α = tan⁻¹ μ라서
            마찰 계수(friction coefficient) μ가 클수록 넓어집니다. 짧은 점선은
            법선력(normal force) 방향이고, β<sub>1</sub>, β<sub>2</sub>는 이
            방향과 두 접촉점을 잇는 직선(line of sight) 사이의 각입니다. 두 각이
            모두 α보다 작으면 force closure입니다. 이때 두 마찰 원뿔로 어떤
            렌치(wrench)도 만들 수 있습니다. force closure이면 화살표로 식
            (12.14)의 해 k가 만드는 두 접촉 힘(contact force)을 그립니다. 두
            힘은 크기가 같고 방향이 반대입니다. 두 접촉점이 아주 가까우면 겹치지
            않도록 화살표와 β 표시를 생략합니다.
          </p>
        </div>

        <div className="controls-box">
          <fieldset className="controls">
            <legend>손가락과 마찰</legend>
            <RangeField
              id={`${id}-mu`}
              label="마찰 계수 μ"
              value={mu}
              min={0}
              max={1.5}
              step={0.01}
              display={
                // The preset keeps the exact tan 30 deg; the thumb shows the
                // nearest step. Two lines keep the text inside the value column.
                mu === TRIANGLE_GRASPS.level.mu ? (
                  <>
                    0.577 <br />
                    (tan 30°)
                  </>
                ) : (
                  fmt(mu, 3)
                )
              }
              onChange={(v) => setGrasp((g) => ({ ...g, mu: v }))}
            />
            <RangeField
              id={`${id}-left`}
              label="왼쪽 손가락 위치"
              value={left}
              min={0.05}
              max={0.95}
              step={0.01}
              display={fmt(left, 2)}
              onChange={(v) => setGrasp((g) => ({ ...g, left: v }))}
            />
            <RangeField
              id={`${id}-right`}
              label="오른쪽 손가락 위치"
              value={right}
              min={0.05}
              max={0.95}
              step={0.01}
              display={fmt(right, 2)}
              onChange={(v) => setGrasp((g) => ({ ...g, right: v }))}
            />
            <p className="hint">
              위치는 변을 따라 아래 꼭짓점 0에서 위 꼭짓점 1까지입니다.
            </p>
            <Choices
              label="예"
              value={preset}
              options={PRESETS}
              onChange={(name) => setGrasp(TRIANGLE_GRASPS[name])}
            />
          </fieldset>
        </div>

        <div className="readout" aria-live="polite">
          <Verdict tone={closure ? "stick" : "slip"}>{verdict}</Verdict>
          <Facts
            items={[
              { term: "force closure", value: closure ? "예" : "아니요" },
              { term: "마찰각 α", value: fmtDeg(alpha) },
              {
                term: (
                  <>
                    β<sub>1</sub>, β<sub>2</sub>
                  </>
                ),
                value: `${fmtDeg(sight.beta1)}, ${fmtDeg(sight.beta2)}`,
              },
              {
                term: "필요한 마찰 계수",
                value: (
                  <>
                    {fmt(sight.requiredMu, 3)} (마찰각{" "}
                    {fmtDeg(frictionAngle(sight.requiredMu))})
                    <span className="note">μ가 이 값보다 커야 합니다.</span>
                  </>
                ),
              },
              {
                term: "rank F",
                value: (
                  <>
                    {rank3(wrenches)}
                    <span className="note">
                      F의 열은 두 마찰 원뿔 모서리의 렌치 네 개입니다. force
                      closure에는 3이 필요합니다.
                    </span>
                  </>
                ),
              },
              {
                term: "선형 계획법 (12.14)",
                value: (
                  <>
                    {k
                      ? `k = (${k.map((v) => fmt(v, 2)).join(", ")})`
                      : "해가 없습니다"}
                    <span className="note">
                      선형 계획법(linear programming)으로 F k = 0이고 모든 k
                      <sub>i</sub> ≥ 1인 k를 찾습니다.
                    </span>
                  </>
                ),
              },
              {
                term: "파지 품질 ε",
                value: (
                  <>
                    {fmt(quality, 3)}
                    <span className="note">
                      파지 품질(grasp quality)은 렌치의 convex hull(네 렌치를
                      모두 감싸는 가장 작은 볼록한 영역) 안에 들어가는 원점 중심
                      공의 가장 큰 반지름입니다. 모멘트(moment)는 외접원
                      반지름으로 나누어 힘과 단위를 맞췄습니다. 0이면 force
                      closure가 아닙니다.
                    </span>
                  </>
                ),
              },
            ]}
          />
        </div>

        <div className="panel map-panel">
          <div className="title">손가락 위치마다 필요한 마찰 계수</div>
          <PlacementMap
            left={left}
            right={right}
            mu={mu}
            onPick={(l, r) => setGrasp((g) => ({ ...g, left: l, right: r }))}
          />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 1rem;
          grid-template-columns: minmax(0, 1fr);
          grid-template-areas:
            "grasp"
            "controls"
            "readout"
            "map";
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            grid-template-areas:
              "grasp controls"
              "grasp readout"
              "map readout";
            align-items: start;
          }
        }
        .panel {
          min-width: 0;
        }
        .grasp-panel {
          grid-area: grasp;
        }
        .map-panel {
          grid-area: map;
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
        /* Containers, so that the fields and the facts follow the width of their
           own column rather than the whole figure. */
        .controls-box {
          grid-area: controls;
          min-width: 0;
          container-type: inline-size;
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
        .readout {
          grid-area: readout;
          min-width: 0;
          container-type: inline-size;
        }
        .note {
          display: block;
          color: var(--fr-muted);
          font-size: 0.8rem;
        }
      `}</style>
    </FrictionFigure>
  )
}
