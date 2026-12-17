"use client"

import {
  useId,
  useMemo,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react"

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
/** The subscripts of beta, about 10 px on screen. */
const SUB_FONT = svgNum(0.8 * FONT)
const SUB_SHIFT = svgNum(0.3 * FONT)
/**
 * Half-sizes of the labels, for placing them: measured in Chromium (a Korean glyph
 * is about 1 em, "line of sight" 5.7 em), with room for wider fonts. An angle name
 * reaches lower than the others because of its lowered subscript.
 */
const LABEL_HALF_HEIGHT = 0.6 * FONT
const FINGER_NAME_HALF = 2 * FONT
const ARC_NAME_HALF = 0.6 * FONT
const ARC_NAME_HALF_HEIGHT = 0.8 * FONT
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
/** Room between a label and the line of sight, more than half an arrow head. */
const LINE_CLEAR = 0.03
/** Room between two labels, or a label and a finger. */
const LABEL_GAP = 0.01
const SIGHT_EXTENSION = 0.1
/**
 * The line of sight is drawn at least this long, so that it still shows beside the
 * fingers and the contact dots when the contacts are close together.
 */
const MIN_SIGHT_LENGTH = 0.5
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

/** true when two boxes come closer than LABEL_GAP, so that their halos would touch. */
const overlaps = (a: Box, b: Box) =>
  Math.abs(a.c[0] - b.c[0]) < a.w + b.w + LABEL_GAP &&
  Math.abs(a.c[1] - b.c[1]) < a.h + b.h + LABEL_GAP

const inView = (b: Box) =>
  b.c[0] - b.w >= VIEW.left &&
  b.c[0] + b.w <= VIEW.right &&
  b.c[1] - b.h >= VIEW.bottom &&
  b.c[1] + b.h <= VIEW.top

/**
 * Spots for a horizontal label of the half-width w beside the line of sight, across
 * from its midpoint: on the side `up` first, then on the other side, one label height
 * and some room farther out at each try, so that two labels on one side keep clear
 * of each other. The first spot on each side just clears the line.
 */
function spotsBeside(mid: Vec2, up: Vec2, w: number): Box[] {
  const h = LABEL_HALF_HEIGHT
  const clear = LINE_CLEAR + w * Math.abs(up[0]) + h * Math.abs(up[1])
  const next = 2 * h + 2 * LABEL_GAP
  return [1, -1, 2, -2, 3, -3].map((k): Box => {
    const s = Math.sign(k) * (clear + (Math.abs(k) - 1) * next)
    return { c: [mid[0] + s * up[0], mid[1] + s * up[1]], w, h }
  })
}

/** The first spot inside the view that keeps clear of the boxes `taken`. */
const freeSpot = (spots: readonly Box[], taken: readonly Box[]) =>
  spots.find((b) => inView(b) && !taken.some((t) => overlaps(b, t)))

/**
 * The arc of the angle beta at a contact and the spot for its name. `toward` is the
 * unit vector from this contact to the other one, `half` half their distance.
 *
 * The name keeps clear of the line of sight, where the force arrows lie: it sits on
 * the bisector of the angle, or turned farther toward the normal when the angle is
 * too small for that. It also stays on its own half of the line of sight, with the
 * arc inside it, so that two contacts close together keep their marks apart. null
 * when there is no room for both.
 */
function angleMark(
  c: PlanarContact,
  toward: Vec2,
  half: number
): { arc: Vec2[]; name: Vec2 } | null {
  // Signed turn from the normal to the line of sight, in (-pi, pi]: the arc of beta.
  let turn = Math.atan2(toward[1], toward[0]) - c.normalAngle
  turn -= 2 * Math.PI * Math.round(turn / (2 * Math.PI))
  const halfTurn = Math.abs(turn) / 2
  // Across the line of sight, on the side of the normal.
  const side = turn < 0 ? -1 : 1
  const across: Vec2 = [side * toward[1], -side * toward[0]]
  // How far the box of the name reaches along the line and across it.
  const reach =
    ARC_NAME_HALF * Math.abs(toward[0]) +
    ARC_NAME_HALF_HEIGHT * Math.abs(toward[1])
  const clear =
    ARC_NAME_HALF * Math.abs(across[0]) +
    ARC_NAME_HALF_HEIGHT * Math.abs(across[1]) +
    LINE_CLEAR
  const room = half - reach - MARK_GAP / 2
  if (room <= 0) return null
  const angle = Math.max(halfTurn, Math.asin(clear / ARC_NAME))
  let along = ARC_NAME * Math.cos(angle)
  let off = ARC_NAME * Math.sin(angle)
  if (along > room) {
    // Nearer the contact, still clear of the line and not inside the bisector.
    along = room
    off = Math.max(clear, room * Math.tan(halfTurn))
  }
  const arcRadius = Math.min(
    ARC_RADIUS,
    Math.hypot(along, off) - ARC_NAME_HALF_HEIGHT - MARK_GAP
  )
  if (arcRadius < MIN_ARC_RADIUS) return null
  return {
    arc: wedge(c.p, c.normalAngle + turn / 2, halfTurn, arcRadius, 12)
      .slice(1)
      .map(toSvg),
    name: [
      c.p[0] + along * toward[0] + off * across[0],
      c.p[1] + along * toward[1] + off * across[1],
    ],
  }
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
  // How far the line of sight runs past each contact.
  const extension = Math.max(SIGHT_EXTENSION, (MIN_SIGHT_LENGTH - dist) / 2)

  const marks = contacts.map((c, i) => {
    const { n } = contactAxes(c.normalAngle)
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
      angleMark: angleMark(c, i === 0 ? u : [-u[0], -u[1]], dist / 2),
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

  // The names of the line of sight and of the arrows keep clear of the finger names,
  // the fingers (squares along each one, tighter than a box around the slanted
  // finger) and the angle names. Where they find no room, the angle marks give way,
  // since the readout lists beta; where they still find none, they take the first
  // spot.
  const fingerBoxes: Box[] = marks.flatMap((m) => [
    { c: m.fingerName, w: FINGER_NAME_HALF, h: LABEL_HALF_HEIGHT },
    ...[0, 0.25, 0.5, 0.75, 1].map((s): Box => ({
      c: [m.p[0] + s * (m.end[0] - m.p[0]), m.p[1] + s * (m.end[1] - m.p[1])],
      w: FINGER_RADIUS,
      h: FINGER_RADIUS,
    })),
  ])
  const angleBoxes: Box[] = marks.flatMap((m) =>
    m.angleMark
      ? [{ c: m.angleMark.name, w: ARC_NAME_HALF, h: ARC_NAME_HALF_HEIGHT }]
      : []
  )
  const sightSpots = spotsBeside(mid, up, SIGHT_NAME_HALF)
  const forceSpots = spotsBeside(mid, up, FORCE_NAME_HALF)
  const place = (taken: readonly Box[]) => {
    const sight = freeSpot(sightSpots, taken)
    if (!sight) return null
    if (arrows.length === 0) return { sight, force: null }
    const force = freeSpot(forceSpots, [...taken, sight])
    return force ? { sight, force } : null
  }
  const withAngles = place([...fingerBoxes, ...angleBoxes])
  const showAngles = withAngles !== null
  // The last resort puts the two names on opposite sides of the line.
  const { sight: sightName, force: forceName } = withAngles ??
    place(fingerBoxes) ?? {
      sight: sightSpots[0]!,
      force: arrows.length > 0 ? forceSpots[1]! : null,
    }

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
          toSvg([c1.p[0] - extension * u[0], c1.p[1] - extension * u[1]]),
          toSvg([c2.p[0] + extension * u[0], c2.p[1] + extension * u[1]])
        )}
      />
      {marks.map(
        (m) =>
          showAngles &&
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
          {showAngles && m.angleMark && (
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

  // The sliders move in 0.01 steps. Start keyboard navigation at the nearest
  // map cell, but keep the ring at the actual grasp until activation.
  const [cursor, setCursor] = useState<Vec2 | null>(null)
  const [col, row]: Vec2 = cursor ?? [
    Math.round(20 * left),
    Math.round(20 * right),
  ]
  const select = (x: number, y: number) => {
    setCursor(null)
    onPick(x / 20, y / 20)
  }
  const navigate = (e: KeyboardEvent<SVGSVGElement>) => {
    const clamp = (n: number) => Math.max(1, Math.min(MAP_SIZE, n))
    switch (e.key) {
      case "ArrowLeft":
        setCursor([clamp(col - 1), row])
        break
      case "ArrowRight":
        setCursor([clamp(col + 1), row])
        break
      case "ArrowDown":
        setCursor([col, clamp(row - 1)])
        break
      case "ArrowUp":
        setCursor([col, clamp(row + 1)])
        break
      case "Enter":
      case " ":
        select(col, row)
        break
      default:
        return
    }
    e.preventDefault()
  }
  const pick = (e: MouseEvent<SVGSVGElement>) => {
    // Assistive technology can activate the button without pointer coordinates.
    if (e.detail === 0) return select(col, row)
    const p = svgPointer(e.currentTarget, e.clientX, e.clientY)
    if (!p) return
    const i = Math.round(p[0] / 5) - 1
    const j = Math.round((100 - p[1]) / 5) - 1
    if (i < 0 || i >= MAP_SIZE || j < 0 || j >= MAP_SIZE) return
    select(i + 1, j + 1)
  }
  const ring: Vec2 = [100 * left, 100 - 100 * right]

  return (
    <>
      <svg
        className="map"
        viewBox="-20 -3 122 120"
        role="button"
        tabIndex={0}
        onKeyDown={navigate}
        onBlur={() => setCursor(null)}
        aria-label={`손가락 위치 지도. 방향키로 칸을 옮기고 Enter 또는 스페이스바로 선택합니다. 가로축이 왼쪽 손가락 위치, 세로축이 오른쪽 손가락 위치인 19 × 19 격자입니다. 칸의 색은 force closure에 필요한 마찰 계수를 다섯 구간으로 나눠 보여 줍니다. 같은 높이인 대각선의 칸이 0.577로 가장 작습니다. 지금 μ에서 force closure인 칸은 ${count}개입니다. 고리는 지금 손가락 위치인 (${fmt(left, 2)}, ${fmt(right, 2)})에 있습니다.`}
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
        {cursor && (
          <rect
            className="cursor"
            x={5 * col - 2.5}
            y={97.5 - 5 * row}
            width={5}
            height={5}
          />
        )}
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
      <p className="hint" aria-live="polite">
        {cursor
          ? `왼쪽 ${fmt(col / 20, 2)}, 오른쪽 ${fmt(row / 20, 2)}입니다. Enter 또는 스페이스바로 선택하십시오.`
          : "칸을 누르거나 방향키로 이동한 뒤 Enter 또는 스페이스바로 선택하십시오."}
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
        .map:focus-visible {
          outline: 2px solid currentColor;
          outline-offset: 2px;
        }
        .cursor {
          fill: none;
          stroke: currentColor;
          stroke-width: 2px;
          filter: drop-shadow(0 0 1px var(--fr-gap));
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

/**
 * The decimals, at least `digits` and at most `most`, that write a and b as two
 * different numbers, so that a value just past a threshold never reads the same as
 * the threshold.
 */
function decimalsApart(a: number, b: number, digits: number, most: number) {
  let d = digits
  while (d < most && fmt(a, d) === fmt(b, d)) d++
  return d
}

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
  // Near the boundary of force closure, mu and the required mu, or alpha and the
  // larger beta, can round to the same number, and epsilon to 0. More decimals keep
  // the readout in line with the verdict there.
  const muDigits = onEdge ? 3 : decimalsApart(mu, sight.requiredMu, 3, 6)
  const angleDigits = onEdge
    ? 1
    : decimalsApart(alpha / DEG, Math.max(sight.beta1, sight.beta2) / DEG, 1, 4)
  const qualityDigits = closure ? decimalsApart(quality, 0, 3, 8) : 3
  const labelDigits = Math.min(angleDigits, 2)

  let verdict: string
  let summary: string
  if (closure) {
    verdict =
      "force closure입니다. 두 접촉점을 잇는 직선(line of sight)이 두 마찰 원뿔 안에 있습니다. 두 손가락이 서로 마주 누르는 힘이 충분히 크면 어떤 외부 렌치에도 버틸 수 있습니다."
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
            label={`두 손가락이 정삼각형의 왼쪽 변 ${fmt(left, 2)} 위치와 오른쪽 변 ${fmt(right, 2)} 위치를 누릅니다. 마찰각 α는 ${fmtDeg(alpha, labelDigits)}, β₁은 ${fmtDeg(sight.beta1, labelDigits)}, β₂는 ${fmtDeg(sight.beta2, labelDigits)}입니다. ${summary}`}
          />
          <p className="caption">
            색칠한 부채꼴은 접촉점(contact point)의 마찰 원뿔(friction
            cone)입니다. 원뿔의 반각은 마찰각(friction angle) α = tan⁻¹ μ라서
            마찰 계수(friction coefficient) μ가 클수록 넓어집니다. 짧은 점선은
            법선력(normal force) 방향입니다. 긴 점선은 두 접촉점을 잇는
            직선(line of sight)이고, β<sub>1</sub>, β<sub>2</sub>는 이 직선과
            법선력 방향 사이의 각입니다. 두 각이 모두 α보다 작으면 force
            closure이고 긴 점선이 빨간색에서 초록색으로 바뀝니다. 이때 두 마찰
            원뿔로 어떤 렌치(wrench)도 만들 수 있습니다. force closure이면 식
            (12.14)의 해 k로 만든 두 접촉 힘(contact force)을 화살표로 그립니다.
            두 힘은 크기가 같고 방향이 반대입니다. 두 접촉점이 가까워 자리가
            모자라면 화살표와 β 표시를 생략합니다.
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
              label="예시"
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
              { term: "마찰각 α", value: fmtDeg(alpha, angleDigits) },
              {
                term: (
                  <>
                    β<sub>1</sub>, β<sub>2</sub>
                  </>
                ),
                value: `${fmtDeg(sight.beta1, angleDigits)}, ${fmtDeg(sight.beta2, angleDigits)}`,
              },
              {
                term: "필요한 마찰 계수",
                value: (
                  <>
                    {fmt(sight.requiredMu, muDigits)} (마찰각{" "}
                    {fmtDeg(frictionAngle(sight.requiredMu), angleDigits)})
                    <span className="note">
                      force closure가 되려면 μ가 이 값보다 커야 합니다.
                    </span>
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
                term: "식 (12.14)의 선형 계획법(linear programming)",
                value: (
                  <>
                    {k
                      ? `k = (${k.map((v) => fmt(v, 2)).join(", ")})`
                      : "해가 없습니다"}
                    <span className="note">
                      F k = 0이고 모든 k<sub>i</sub> ≥ 1인 k 가운데 성분의 합이
                      가장 작은 것을 찾습니다.
                    </span>
                  </>
                ),
              },
              {
                term: "파지 품질(grasp quality) ε",
                value: (
                  <>
                    {fmt(quality, qualityDigits)}
                    <span className="note">
                      F의 네 렌치가 이루는 convex hull(네 렌치를 모두 감싸는
                      가장 작은 볼록한 영역) 안에 들어가는, 원점이 중심인 공의
                      가장 큰 반지름입니다. 모멘트(moment)는 삼각형의 중심에서
                      꼭짓점까지의 거리로 나누어 힘과 단위를 맞췄습니다. 0이면
                      force closure가 아닙니다.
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
