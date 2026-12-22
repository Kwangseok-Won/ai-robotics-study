"use client"

/**
 * Lesson on non-Euclidean geometry, the two disks that the last details block describes in
 * words: the Poincare disk, where geodesics are arcs that meet the edge at right angles,
 * and the Klein disk, where they are straight chords. The figure draws the same two points
 * and the same geodesic in both. Moving a point outward shows that the distance grows
 * without limit although the point hardly moves in the picture.
 *
 * The math is hyperbolic-disks.ts, tested against Octave.
 */

import { useId, useRef, useState, type PointerEvent } from "react"

import type { Vec2 } from "@workspace/kinematics"
import {
  diskRadius,
  edgeAngle,
  fromDisk,
  geodesicThrough,
  hyperbolicDistance,
  onDisk,
  type DiskModel,
  type Geodesic,
  type HyperbolicPoint,
} from "@workspace/kinematics/hyperbolic-disks"

import {
  DEG,
  RadioChoices,
  RangeField,
  fmt,
  svgPointer,
  toSvg,
} from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgNum, svgPoints, svgViewBox } from "./svg-number"

type Name = "A" | "B"

const NAMES: { value: Name; label: string }[] = [
  { value: "A", label: "점 A" },
  { value: "B", label: "점 B" },
]

/** Farthest distance from O that the controls allow; the plane itself has no end. */
const FARTHEST = 5
/** Distances from O of the gray circles. */
const RINGS = [1, 2, 3]

/** The setting of a point: distance from O in tenths, direction in whole degrees. */
interface Setting {
  tenths: number
  degrees: number
}

const toPoint = (setting: Setting): HyperbolicPoint => ({
  distance: setting.tenths / 10,
  angle: setting.degrees * DEG,
})
const directionOf = (p: HyperbolicPoint): Vec2 => [
  Math.cos(p.angle),
  Math.sin(p.angle),
]

/* --------------------------------- Drawing --------------------------------- */

/** Width in CSS px of one disk on a phone, and half of its view in disk radii. */
const PHONE_WIDTH = 200
const HALF = 1.12
const px = (size: number) => (size * 2 * HALF) / PHONE_WIDTH

const apart = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1])

interface Obstacle {
  at: Vec2
  /** Smallest distance from it to the centre of a letter. */
  gap: number
}

/**
 * Where the letter of a mark goes: around the mark, in the direction nearest to `first`
 * that keeps the letter inside the disk and clear of the obstacles, or else in the one
 * that disturbs them least.
 */
function letterPlace(
  mark: Vec2,
  first: Vec2,
  reach: number,
  obstacles: Obstacle[]
): Vec2 {
  let best: Vec2 = mark
  let least = Infinity
  for (let i = 0; i <= 16 && least > 0; i++) {
    // 0, then 22.5 degrees to either side, then 45 degrees, up to the opposite side.
    const turn = (Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI) / 8
    const [c, n] = [Math.cos(turn), Math.sin(turn)]
    const place: Vec2 = [
      mark[0] + reach * (c * first[0] - n * first[1]),
      mark[1] + reach * (n * first[0] + c * first[1]),
    ]
    const cost = obstacles.reduce(
      (sum, o) => sum + Math.max(0, o.gap - apart(place, o.at)),
      Math.max(0, Math.hypot(...place) + px(11) - 1)
    )
    if (cost < least) {
      least = cost
      best = place
    }
  }
  return best
}

/** Steps along a geodesic from a point outward, out to where the picture ends. */
const BEYOND = Array.from({ length: 41 }, (_, i) => 0.2 * i)

function DiskView({
  model,
  points,
  line,
  active,
  label,
  onGrab,
  onMove,
}: {
  model: DiskModel
  points: Record<Name, HyperbolicPoint>
  line: Geodesic | null
  active: Name
  label: string
  onGrab: (name: Name) => void
  onMove: (name: Name, point: HyperbolicPoint) => void
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const grab = useRef<{ id: number; name: Name } | null>(null)

  const start = (name: Name) => (e: PointerEvent<SVGCircleElement>) => {
    svgRef.current?.setPointerCapture(e.pointerId)
    grab.current = { id: e.pointerId, name }
    onGrab(name)
    e.preventDefault()
  }
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (grab.current?.id !== e.pointerId) return
    const p = svgPointer(e.currentTarget, e.clientX, e.clientY)
    if (!p) return
    // Outside the disk the pointer still gives a direction; the distance stops at the end.
    const [x, y] = toSvg(p)
    const r = Math.hypot(x, y)
    const shrink = Math.min(1, diskRadius(model, FARTHEST) / Math.max(r, 1e-9))
    onMove(grab.current.name, fromDisk(model, [x * shrink, y * shrink]))
  }
  const drop = () => {
    grab.current = null
  }

  const at = (g: Geodesic, position: number) => toSvg(g.at(model, position))
  const between = line
    ? Array.from({ length: 65 }, (_, i) =>
        at(line, line.from + ((line.to - line.from) * i) / 64)
      )
    : []
  const beyond = line
    ? [
        BEYOND.map((s) => at(line, line.from - s)),
        BEYOND.map((s) => at(line, line.to + s)),
      ]
    : []
  const away = line && toSvg(line.normal)

  // Small squares where the arc meets the edge, on the side of the line towards O. The arc
  // runs along the radius there.
  const corners =
    away && line && model === "poincare"
      ? line.ends.map((end) => {
          const [x, y] = toSvg(end)
          const q = px(9) * (x * away[1] - y * away[0] > 0 ? -1 : 1)
          const [u, v] = [x * (1 - px(9)), y * (1 - px(9))]
          const middle: Vec2 = [u - y * q, v + x * q]
          const outline: Vec2[] = [[u, v], middle, [x - y * q, y + x * q]]
          return { middle, outline }
        })
      : []

  // Letters: first O, then A and B beside the line, preferably on the side away from O.
  const marks = {
    A: toSvg(onDisk(model, points.A)),
    B: toSvg(onDisk(model, points.B)),
  }
  const drawn: Obstacle[] = [...between, ...beyond.flat()].map((p) => ({
    at: p,
    gap: px(12),
  }))
  const letterO = letterPlace([0, 0], [-0.7, 0.7], px(16), [
    ...drawn,
    { at: marks.A, gap: px(16) },
    { at: marks.B, gap: px(16) },
  ])
  const beside = (name: Name, position: number): Vec2 => {
    if (!line || !away) return toSvg(directionOf(points[name]))
    const [p, q] = [at(line, position - 0.01), at(line, position + 0.01)]
    const length = apart(p, q)
    const side: Vec2 = [(p[1] - q[1]) / length, (q[0] - p[0]) / length]
    return side[0] * away[0] + side[1] * away[1] < 0
      ? [-side[0], -side[1]]
      : side
  }
  const others: Obstacle[] = [
    ...drawn,
    ...corners.map((c) => ({ at: c.middle, gap: px(12) })),
    { at: letterO, gap: px(15) },
  ]
  const letterA = letterPlace(
    marks.A,
    beside("A", line ? line.from : 0),
    px(18),
    [...others, { at: marks.B, gap: px(17) }]
  )
  const letterB = letterPlace(
    marks.B,
    beside("B", line ? line.to : 0),
    px(18),
    [...others, { at: marks.A, gap: px(17) }, { at: letterA, gap: px(16) }]
  )
  const letters = { A: letterA, B: letterB }
  // The number of a ring sits just inside it, below O, unless something else is there.
  const numbers = RINGS.map((d) => ({
    d,
    at: [0, diskRadius(model, d) - px(8)] as Vec2,
  })).filter(
    ({ d, at: place }) =>
      diskRadius(model, d) < 0.98 &&
      [marks.A, marks.B, letterA, letterB, letterO].every(
        (p) => apart(p, place) > px(16)
      ) &&
      drawn.every((o) => apart(o.at, place) > px(8))
  )

  return (
    <svg
      ref={svgRef}
      className="disk"
      viewBox={svgViewBox(-HALF, -HALF, 2 * HALF, 2 * HALF)}
      role="img"
      aria-label={label}
      onPointerMove={move}
      onPointerUp={drop}
      onPointerCancel={drop}
    >
      <circle className="area" {...svgCircle([0, 0], 1)} />
      {RINGS.map((d) => (
        <circle
          key={d}
          className="ring"
          {...svgCircle([0, 0], diskRadius(model, d))}
        />
      ))}
      <circle className="edge" {...svgCircle([0, 0], 1)} />
      {corners.map((corner, i) => (
        <polyline
          key={i}
          className="corner"
          points={svgPoints(corner.outline)}
        />
      ))}
      {beyond.map((part, i) => (
        <polyline key={i} className="beyond" points={svgPoints(part)} />
      ))}
      {between.length > 0 && (
        <polyline className="between" points={svgPoints(between)} />
      )}
      <circle className="center" {...svgCircle([0, 0], px(2.5))} />
      <text
        className="name"
        x={svgNum(letterO[0])}
        y={svgNum(letterO[1])}
        dy="0.35em"
        textAnchor="middle"
        fontSize={svgNum(px(13))}
        strokeWidth={svgNum(px(4))}
      >
        O
      </text>
      {numbers.map(({ d, at: place }) => (
        <text
          key={d}
          x={svgNum(place[0])}
          y={svgNum(place[1])}
          dy="0.35em"
          textAnchor="middle"
          fontSize={svgNum(px(12))}
          strokeWidth={svgNum(px(3))}
        >
          {d}
        </text>
      ))}
      {NAMES.map(({ value: name }) => (
        <g key={name}>
          {name === active && (
            <circle className="halo" {...svgCircle(marks[name], px(9))} />
          )}
          <circle className="point" {...svgCircle(marks[name], px(5.5))} />
          <text
            className="name"
            x={svgNum(letters[name][0])}
            y={svgNum(letters[name][1])}
            dy="0.35em"
            textAnchor="middle"
            fontSize={svgNum(px(14))}
            strokeWidth={svgNum(px(4))}
          >
            {name}
          </text>
        </g>
      ))}
      {/* The active point is on top, so that it can be dragged off the other one. */}
      {[...NAMES]
        .sort((p, q) => Number(p.value === active) - Number(q.value === active))
        .map(({ value: name }) => (
          <circle
            key={name}
            className="hit"
            {...svgCircle(marks[name], px(20))}
            onPointerDown={start(name)}
          />
        ))}
      <style jsx>{`
        .disk {
          display: block;
          width: 100%;
          height: auto;
          max-width: 19rem;
          margin: 0 auto;
          user-select: none;
          -webkit-user-select: none;
        }
        circle,
        line,
        polyline {
          vector-effect: non-scaling-stroke;
        }
        .area {
          fill: var(--fr-gap);
        }
        .ring {
          fill: none;
          stroke: color-mix(in srgb, currentColor 30%, transparent);
          stroke-width: 1px;
        }
        .edge {
          fill: none;
          stroke: currentColor;
          stroke-width: 2px;
        }
        .corner {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .between {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 4px;
          stroke-linecap: round;
        }
        .beyond {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 2px;
          stroke-dasharray: 5 4;
        }
        .center {
          fill: currentColor;
        }
        .point {
          fill: var(--fr-force);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .halo {
          fill: none;
          stroke: var(--fr-force);
          stroke-width: 2px;
        }
        .hit {
          fill: transparent;
          cursor: grab;
          /* An SVG circle is inline by default, where touch-action has no effect. */
          display: block;
          touch-action: none;
        }
        .hit:active {
          cursor: grabbing;
        }
        text {
          fill: var(--fr-muted);
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-linejoin: round;
          font-variant-numeric: tabular-nums;
          pointer-events: none;
        }
        .name {
          fill: currentColor;
          font-weight: 700;
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- Widget --------------------------------- */

const DISKS: { model: DiskModel; title: string }[] = [
  { model: "poincare", title: "푸앵카레 원판" },
  { model: "klein", title: "클라인 원판" },
]

export function HyperbolicDisks() {
  const id = useId()
  const [active, setActive] = useState<Name>("A")
  const [settings, setSettings] = useState<Record<Name, Setting>>({
    A: { tenths: 10, degrees: 150 },
    B: { tenths: 10, degrees: 40 },
  })
  const setting = settings[active]
  const change = (name: Name, next: Partial<Setting>) =>
    setSettings((all) => ({ ...all, [name]: { ...all[name], ...next } }))
  const follow = (name: Name, point: HyperbolicPoint) => {
    const degrees = Math.round(point.angle / DEG)
    change(name, {
      tenths: Math.round(point.distance * 10),
      // At the centre a direction has no meaning, so the last one stays.
      ...(point.distance >= 0.05 && {
        degrees: degrees < 0 ? degrees + 360 : degrees,
      }),
    })
  }

  const points = { A: toPoint(settings.A), B: toPoint(settings.B) }
  const line = geodesicThrough(points.A, points.B)
  const distance = fmt(hyperbolicDistance(points.A, points.B), 2)
  const straight = line !== null && line.offset < 1e-9

  return (
    <RebuiltFigure
      label="쌍곡평면의 두 점과 측지선을 푸앵카레 원판과 클라인 원판에 그린 그림"
      title="같은 두 점과 같은 측지선을 그린 두 원판"
      source={{
        name: "영문 위키백과 Poincaré disk model의 Relation to the Klein disk model 절",
        href: "https://en.wikipedia.org/w/index.php?title=Poincar%C3%A9_disk_model&oldid=1334133907#Relation_to_the_Klein_disk_model",
      }}
      note="점의 위치는 이 수업이 정했습니다."
    >
      <RadioChoices
        name={`${id}-point`}
        label="옮길 점"
        value={active}
        options={NAMES}
        onChange={setActive}
      />
      <div className="sliders">
        <RangeField
          id={`${id}-distance`}
          label={`O와 ${active} 사이의 거리`}
          value={setting.tenths / 10}
          min={0}
          max={FARTHEST}
          step={0.1}
          display={fmt(setting.tenths / 10, 1)}
          onChange={(d) => change(active, { tenths: Math.round(d * 10) })}
        />
        <RangeField
          id={`${id}-direction`}
          label={`${active}의 방향`}
          value={setting.degrees}
          min={0}
          max={359}
          step={1}
          display={`${setting.degrees}°`}
          onChange={(degrees) => change(active, { degrees })}
        />
      </div>
      <p className="same">
        A와 B 사이의 거리 <strong>{distance}</strong> (두 그림에서 같습니다)
      </p>
      <div className="disks">
        {DISKS.map(({ model, title }) => {
          const u = fmt(diskRadius(model, points[active].distance), 4)
          const angle = line && fmt(edgeAngle(model, line.offset) / DEG, 1)
          const shape =
            line === null
              ? "A와 B가 같은 점이어서 측지선이 하나로 정해지지 않습니다."
              : model === "klein" || straight
                ? "측지선이 곧은 선분입니다."
                : "측지선이 원호입니다."
          return (
            <div key={model} className="panel">
              <strong className="head">{title}</strong>
              <div className="drawing">
                <DiskView
                  model={model}
                  points={points}
                  line={line}
                  active={active}
                  label={`${title}. ${shape}${angle ? ` 경계와 ${angle}°로 만납니다.` : ""} A와 B 사이의 거리는 ${distance}입니다. O와 ${active}의 화면상 거리는 ${u}입니다.`}
                  onGrab={setActive}
                  onMove={follow}
                />
              </div>
              <div className="says">
                <p>
                  {shape}
                  {angle && (
                    <>
                      {" "}
                      경계와 <span className="keep">{angle}°로</span> 만납니다.
                    </>
                  )}
                </p>
                <p>
                  O와 {active}의 화면상 거리{" "}
                  <strong className="keep">{u}</strong>
                </p>
              </div>
            </div>
          )
        })}
      </div>
      <p className="key">
        회색 원은 O에서 거리가 1, 2, 3인 점들입니다. 화면에서 원판의 반지름은
        1입니다. 점을 끌어서 옮길 수도 있습니다.
      </p>
      <style jsx>{`
        /* One width for both labels, so that the sliders start at the same place. */
        .sliders :global(label) {
          min-width: 8.25rem;
        }
        .same {
          margin: 0.6rem 0;
          font-variant-numeric: tabular-nums;
        }
        .same strong {
          font-size: 1.15rem;
        }
        .disks {
          display: grid;
          gap: 0.5rem;
        }
        .panel {
          display: grid;
          grid-template-columns: minmax(0, 200fr) minmax(0, 116fr);
          grid-template-rows: auto 1fr;
          grid-template-areas: "drawing head" "drawing says";
          gap: 0.3rem 0.5rem;
        }
        .drawing {
          grid-area: drawing;
        }
        .head {
          grid-area: head;
          align-self: end;
        }
        .says {
          grid-area: says;
          font-size: 0.875rem;
          line-height: 1.5;
        }
        .says p {
          margin: 0 0 0.4rem;
        }
        .keep {
          white-space: nowrap;
          font-variant-numeric: tabular-nums;
        }
        .key {
          margin: 0.5rem 0 0;
          color: var(--fr-muted);
          font-size: 0.85rem;
        }
        @container (min-width: 640px) {
          .disks {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            gap: 1.25rem;
          }
          .panel {
            grid-template-columns: minmax(0, 1fr);
            grid-template-rows: auto auto auto;
            grid-template-areas: "head" "drawing" "says";
          }
          .head {
            justify-self: center;
          }
          .says {
            text-align: center;
          }
          .says p {
            margin: 0;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
