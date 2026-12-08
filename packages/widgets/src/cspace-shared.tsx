"use client"

import type { ReactNode, SVGProps } from "react"

import {
  CSPACE_K,
  CSPACE_OBSTACLES,
  TWO_LINK_ARM,
  components,
  freeMask,
  gridCoords,
  obstacleGrid,
  segmentPointDistance,
  twoLinkPoints,
  type Vec2,
} from "@workspace/kinematics"

/* ------------------------------- Scenario ---------------------------------- */

export const K = CSPACE_K
/** Degrees between neighbouring grid points (10). */
export const STEP_DEG = 360 / K
export const DEG = Math.PI / 180

/**
 * The lesson scenario, computed once: obstacle bits of every grid point, the free
 * mask and the 4-connected components on the torus and on the square.
 */
export const SCENARIO = (() => {
  const grid = obstacleGrid(K, TWO_LINK_ARM, CSPACE_OBSTACLES)
  const free = freeMask(grid)
  let freeCount = 0
  free.forEach((f) => (freeCount += f))
  return {
    grid,
    free,
    freeCount,
    torus: components(free, K, { wrap: true, connectivity: 4 }),
    square: components(free, K, { wrap: false, connectivity: 4 }),
  }
})()

/** Names of the obstacles whose bits are set, such as "A, C". */
export function obstacleNames(bits: number): string {
  return CSPACE_OBSTACLES.filter((_, n) => (bits >> n) & 1)
    .map((d) => d.name)
    .join(", ")
}

export const obstacleColor = (n: number) => `var(--cs-obst-${n})`
export const componentColor = (label: number) => `var(--cs-comp-${label % 5})`

/** Degrees of a grid value, such as 140 for i = 14. */
export const gridDeg = (i: number) => i * STEP_DEG

/** "(140°, 80°)" for a node index. */
export function nodeLabel(idx: number): string {
  const [i1, i2] = gridCoords(idx, K)
  return `(${gridDeg(i1)}°, ${gridDeg(i2)}°)`
}

/** Fixed digits without a trailing "-0"; ∞ for an unreachable cost. */
export function fmt(value: number, digits = 2): string {
  if (Number.isNaN(value)) return "NaN"
  if (!Number.isFinite(value)) return value > 0 ? "∞" : "-∞"
  const v = Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value
  return v.toFixed(digits)
}

/** Integers as they are, other values with two decimals. */
export function fmtCost(value: number): string {
  return Math.abs(value - Math.round(value)) < 1e-9
    ? String(Math.round(value))
    : fmt(value, 2)
}

/* ------------------------------ Square layout ------------------------------ */

/**
 * Each grid point owns the configurations nearest to it, so its cell is 10 degrees
 * wide and centred on the point. The cell of 0 degrees is cut by the glued edge into
 * [0, 5] and [355, 360]; SPANS lists the 37 pieces along one axis.
 */
export const SPANS: { lo: number; hi: number; i: number }[] = (() => {
  const half = STEP_DEG / 2
  const spans = [{ lo: 0, hi: half, i: 0 }]
  for (let i = 1; i < K; i++) {
    spans.push({ lo: i * STEP_DEG - half, hi: i * STEP_DEG + half, i })
  }
  spans.push({ lo: 360 - half, hi: 360, i: 0 })
  return spans
})()

/** SVG y of an angle theta2 in degrees (theta2 points up). */
export const sy = (theta2: number) => 360 - theta2

/** Rounded coordinate for SVG attributes (same string on server and browser). */
export const r2 = (x: number) => Number(x.toFixed(2))

/** Points where a grid point is drawn: on both glued edges when it lies on them. */
export function nodeSpots(idx: number): Vec2[] {
  const [i1, i2] = gridCoords(idx, K)
  const xs = i1 === 0 ? [0, 360] : [gridDeg(i1)]
  const ys = i2 === 0 ? [0, 360] : [gridDeg(i2)]
  return xs.flatMap((x) => ys.map((y): Vec2 => [x, y]))
}

/** Clip the segment a-b (degrees) to the square [0, 360]^2 (Liang-Barsky). */
function clipToSquare(a: Vec2, b: Vec2): [Vec2, Vec2] | null {
  let t0 = 0
  let t1 = 1
  const d: Vec2 = [b[0] - a[0], b[1] - a[1]]
  for (const axis of [0, 1] as const) {
    for (const [p, q] of [
      [-d[axis], a[axis]],
      [d[axis], 360 - a[axis]],
    ] as const) {
      if (p === 0) {
        if (q < 0) return null
      } else {
        const r = q / p
        if (p < 0) t0 = Math.max(t0, r)
        else t1 = Math.min(t1, r)
      }
    }
  }
  if (t0 > t1 + 1e-12) return null
  return [
    [a[0] + t0 * d[0], a[1] + t0 * d[1]],
    [a[0] + t1 * d[0], a[1] + t1 * d[1]],
  ]
}

/**
 * Pieces of the step from node a to its neighbour b on the square, in degrees. A
 * step across a glued edge is cut there: one piece runs to the edge, the other
 * continues from the opposite edge.
 */
export function stepPieces(a: number, b: number): [Vec2, Vec2][] {
  const [a1, a2] = gridCoords(a, K)
  const [b1, b2] = gridCoords(b, K)
  const unwrap = (d: number) => (d > 1 ? d - K : d < -1 ? d + K : d)
  const d1 = unwrap(b1 - a1)
  const d2 = unwrap(b2 - a2)
  const pa: Vec2 = [gridDeg(a1), gridDeg(a2)]
  const pb: Vec2 = [gridDeg(b1), gridDeg(b2)]
  const ahead: Vec2 = [pa[0] + d1 * STEP_DEG, pa[1] + d2 * STEP_DEG]
  if (ahead[0] === pb[0] && ahead[1] === pb[1]) return [[pa, pb]]
  const behind: Vec2 = [pb[0] - d1 * STEP_DEG, pb[1] - d2 * STEP_DEG]
  const pieces: [Vec2, Vec2][] = []
  for (const piece of [clipToSquare(pa, ahead), clipToSquare(behind, pb)]) {
    if (!piece) continue
    const len = Math.hypot(piece[1][0] - piece[0][0], piece[1][1] - piece[0][1])
    if (len > 1e-9) pieces.push(piece)
  }
  return pieces
}

/** Polyline pieces of a whole path, cut at the glued edges. */
export function pathPieces(path: readonly number[]): Vec2[][] {
  const lines: Vec2[][] = []
  let current: Vec2[] = []
  for (let i = 0; i + 1 < path.length; i++) {
    for (const [p, q] of stepPieces(path[i]!, path[i + 1]!)) {
      const last = current[current.length - 1]
      if (last && last[0] === p[0] && last[1] === p[1]) {
        current.push(q)
      } else {
        if (current.length > 1) lines.push(current)
        current = [p, q]
      }
    }
  }
  if (current.length > 1) lines.push(current)
  return lines
}

export function polylineAttr(points: readonly Vec2[]): string {
  return points.map((p) => `${r2(p[0])},${r2(sy(p[1]))}`).join(" ")
}

/* ------------------------------- Root figure ------------------------------- */

/**
 * Root of every C-space widget. Colours are custom properties: the light values
 * first, the dark values for both sites' dark themes (Next.js class="dark",
 * Docusaurus data-theme="dark") after them. Text and guide lines mix currentColor.
 */
export function CSpaceFigure({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <figure className="cs-root" aria-label={label}>
      {children}
      <style jsx>{`
        .cs-root {
          --cs-border: color-mix(in srgb, currentColor 18%, transparent);
          --cs-muted: color-mix(in srgb, currentColor 72%, transparent);
          --cs-faint: color-mix(in srgb, currentColor 30%, transparent);
          --cs-surface: color-mix(in srgb, currentColor 4%, transparent);
          --cs-free: color-mix(in srgb, currentColor 7%, transparent);
          --cs-wall: color-mix(in srgb, currentColor 52%, transparent);
          --cs-gap: #ffffff;
          --cs-accent: #2563eb;
          --cs-hit: #dc2626;
          --cs-obst-0: #ea580c;
          --cs-obst-1: #2563eb;
          --cs-obst-2: #7c3aed;
          --cs-comp-0: #a7f3d0;
          --cs-comp-1: #fde68a;
          --cs-comp-2: #fbcfe8;
          --cs-comp-3: #bae6fd;
          --cs-comp-4: #d9f99d;
          --cs-seam-1: #be123c;
          --cs-seam-2: #0f766e;
          --cs-closed: #fcd34d;
          --cs-open: #7dd3fc;
          --cs-path: #be185d;
          --cs-start: #15803d;
          --cs-goal: #b91c1c;
          --cs-heat-0: #f7fcf0;
          --cs-heat-1: #bae4bc;
          --cs-heat-2: #7bccc4;
          --cs-heat-3: #2b8cbe;
          --cs-heat-4: #084081;
          container-type: inline-size;
          margin: 1.5rem 0;
          padding: 1rem;
          border: 1px solid var(--cs-border);
          border-radius: 0.75rem;
          background: var(--cs-surface);
          font-size: 0.9rem;
          word-break: keep-all;
          overflow-wrap: anywhere;
        }
        :global(.dark) .cs-root,
        :global([data-theme="dark"]) .cs-root {
          --cs-gap: #18181b;
          --cs-accent: #60a5fa;
          --cs-hit: #f87171;
          --cs-obst-0: #fb923c;
          --cs-obst-1: #60a5fa;
          --cs-obst-2: #a78bfa;
          --cs-comp-0: #065f46;
          --cs-comp-1: #92400e;
          --cs-comp-2: #9d174d;
          --cs-comp-3: #075985;
          --cs-comp-4: #3f6212;
          --cs-seam-1: #fb7185;
          --cs-seam-2: #2dd4bf;
          --cs-closed: #b45309;
          --cs-open: #0369a1;
          --cs-path: #f472b6;
          --cs-start: #4ade80;
          --cs-goal: #f87171;
          --cs-heat-0: #0b1f33;
          --cs-heat-1: #0c4a6e;
          --cs-heat-2: #0e7490;
          --cs-heat-3: #22d3ee;
          --cs-heat-4: #a5f3fc;
        }
      `}</style>
    </figure>
  )
}

/* ------------------------------ Range slider ------------------------------- */

/** A native range input with its label and the value as text. */
export function RangeField({
  id,
  label,
  value,
  min,
  max,
  step,
  display,
  disabled = false,
  onChange,
}: {
  id: string
  label: ReactNode
  value: number
  min: number
  max: number
  step: number
  display: ReactNode
  disabled?: boolean
  onChange: (value: number) => void
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => {
          const v = Number(e.target.value)
          if (Number.isFinite(v)) onChange(Math.max(min, Math.min(max, v)))
        }}
      />
      <output htmlFor={id}>{display}</output>
      <style jsx>{`
        .field {
          display: grid;
          grid-template-columns: minmax(6.5rem, auto) minmax(0, 1fr) 4.5rem;
          gap: 0.5rem;
          align-items: center;
          margin: 0.35rem 0;
        }
        input {
          width: 100%;
          margin: 0;
          accent-color: var(--cs-accent);
        }
        output {
          text-align: right;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        @container (max-width: 360px) {
          .field {
            grid-template-columns: minmax(0, 1fr) 4.5rem;
          }
          label {
            grid-column: 1 / -1;
          }
        }
      `}</style>
    </div>
  )
}

/* ------------------------------- Arm drawing ------------------------------- */

/** Which link touches which disk: [link 1 hits, link 2 hits] for each disk. */
export function linkHits(theta1: number, theta2: number): [boolean, boolean][] {
  const { elbow, tip } = twoLinkPoints(theta1, theta2, TWO_LINK_ARM)
  return CSPACE_OBSTACLES.map((d) => {
    const c: Vec2 = [d.x, d.y]
    const limit = d.r + TWO_LINK_ARM.linkRadius
    return [
      segmentPointDistance([0, 0], elbow, c) <= limit,
      segmentPointDistance(elbow, tip, c) <= limit,
    ]
  })
}

/**
 * The workspace of the 2R arm: the disks A, B and C, the circle of reach
 * L1 + L2 (dashed), and the two links drawn with their real thickness. A link that
 * touches a disk turns red.
 */
export function ArmView({
  theta1Deg,
  theta2Deg,
  label,
}: {
  theta1Deg: number
  theta2Deg: number
  label: string
}) {
  const t1 = theta1Deg * DEG
  const t2 = theta2Deg * DEG
  const { elbow, tip } = twoLinkPoints(t1, t2, TWO_LINK_ARM)
  const hits = linkHits(t1, t2)
  const hit1 = hits.some((h) => h[0])
  const hit2 = hits.some((h) => h[1])
  const reach = TWO_LINK_ARM.L1 + TWO_LINK_ARM.L2
  const w = 2 * TWO_LINK_ARM.linkRadius
  const half = reach + 0.32
  const p = (v: number) => Number(v.toFixed(4))
  return (
    <svg
      className="arm"
      viewBox={`${-half} ${-half} ${2 * half} ${2 * half}`}
      role="img"
      aria-label={label}
    >
      <g transform="scale(1,-1)">
        <circle className="reach" cx={0} cy={0} r={reach} />
        <line className="axis" x1={-half} y1={0} x2={half} y2={0} />
        <line className="axis" x1={0} y1={-half} x2={0} y2={half} />
        {CSPACE_OBSTACLES.map((d, n) => (
          <circle
            key={d.name}
            className="disk"
            cx={d.x}
            cy={d.y}
            r={d.r}
            style={{ fill: obstacleColor(n), stroke: obstacleColor(n) }}
          />
        ))}
        <line
          className={hit1 ? "link hit" : "link"}
          x1={0}
          y1={0}
          x2={p(elbow[0])}
          y2={p(elbow[1])}
          strokeWidth={w}
        />
        <line
          className={hit2 ? "link hit" : "link"}
          x1={p(elbow[0])}
          y1={p(elbow[1])}
          x2={p(tip[0])}
          y2={p(tip[1])}
          strokeWidth={w}
        />
        <circle className="joint" cx={0} cy={0} r={0.07} />
        <circle className="joint" cx={p(elbow[0])} cy={p(elbow[1])} r={0.06} />
        <circle className="tip" cx={p(tip[0])} cy={p(tip[1])} r={0.035} />
      </g>
      {CSPACE_OBSTACLES.map((d) => (
        <text
          key={d.name}
          className="name"
          x={d.x}
          y={-d.y}
          dy="0.35em"
          textAnchor="middle"
          fontSize={0.22}
        >
          {d.name}
        </text>
      ))}
      <style jsx>{`
        .arm {
          display: block;
          width: 100%;
          height: auto;
          max-width: 22rem;
          margin: 0 auto;
        }
        .reach {
          fill: none;
          stroke: var(--cs-faint);
          stroke-width: 0.015;
          stroke-dasharray: 0.06 0.05;
        }
        .axis {
          stroke: var(--cs-border);
          stroke-width: 0.01;
        }
        .disk {
          fill-opacity: 0.35;
          stroke-width: 0.025;
        }
        .link {
          stroke: currentColor;
          stroke-linecap: round;
          opacity: 0.85;
        }
        .hit {
          stroke: var(--cs-hit);
          opacity: 1;
        }
        .joint {
          fill: var(--cs-gap);
          stroke: currentColor;
          stroke-width: 0.02;
        }
        .tip {
          fill: currentColor;
        }
        .name {
          fill: currentColor;
          font-weight: 600;
        }
      `}</style>
    </svg>
  )
}

/* ------------------------------ Square frame ------------------------------- */

/** viewBox of the C-space square: 0..360 degrees plus room for the axes. */
export const SQUARE_VIEWBOX = "-46 -16 420 414"

/**
 * Axes, ticks (0, 90, 180, 270, 360 degrees) and labels of the C-space square, with
 * theta1 to the right and theta2 up. With arrows, the glued edges carry the marks of
 * topology books: one arrowhead on both theta1 edges (theta1 = 0 and 360), two on
 * both theta2 edges, pointing the same way on opposite edges.
 */
export function SquareAxes({ arrows = true }: { arrows?: boolean }) {
  const ticks = [0, 90, 180, 270, 360]
  const head = (x: number, y: number, dir: "up" | "right", key: string) => {
    const s = 7
    const pts =
      dir === "up"
        ? `${x},${y - s} ${x - s * 0.7},${y + s * 0.6} ${x + s * 0.7},${y + s * 0.6}`
        : `${x + s},${y} ${x - s * 0.6},${y - s * 0.7} ${x - s * 0.6},${y + s * 0.7}`
    return (
      <polygon
        key={key}
        points={pts}
        className={dir === "up" ? "seam1" : "seam2"}
      />
    )
  }
  return (
    <g>
      <rect className="frame" x={0} y={0} width={360} height={360} />
      {ticks.map((t) => (
        <g key={t}>
          <line className="tick" x1={t} y1={360} x2={t} y2={366} />
          <text className="label" x={t} y={381} textAnchor="middle">
            {t}
          </text>
          <line className="tick" x1={-6} y1={sy(t)} x2={0} y2={sy(t)} />
          <text className="label" x={-9} y={sy(t)} dy="0.35em" textAnchor="end">
            {t}
          </text>
        </g>
      ))}
      <text className="label" x={360} y={396} textAnchor="end">
        θ₁ (도)
      </text>
      <text className="label" x={-9} y={-4} textAnchor="end">
        θ₂
      </text>
      {arrows && (
        <g>
          <line className="edge1" x1={0} y1={0} x2={0} y2={360} />
          <line className="edge1" x1={360} y1={0} x2={360} y2={360} />
          <line className="edge2" x1={0} y1={0} x2={360} y2={0} />
          <line className="edge2" x1={0} y1={360} x2={360} y2={360} />
          {head(0, 180, "up", "l")}
          {head(360, 180, "up", "r")}
          {head(176, 0, "right", "t1")}
          {head(188, 0, "right", "t2")}
          {head(176, 360, "right", "b1")}
          {head(188, 360, "right", "b2")}
        </g>
      )}
      <style jsx>{`
        .frame {
          fill: none;
          stroke: var(--cs-faint);
          stroke-width: 1;
        }
        .tick {
          stroke: var(--cs-muted);
          stroke-width: 1;
        }
        .label {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .edge1,
        .edge2 {
          stroke-width: 2.5;
        }
        .edge1 {
          stroke: var(--cs-seam-1);
        }
        .edge2 {
          stroke: var(--cs-seam-2);
        }
        .seam1 {
          fill: var(--cs-seam-1);
        }
        .seam2 {
          fill: var(--cs-seam-2);
        }
      `}</style>
    </g>
  )
}

/** The C-space square SVG with its axes; children draw in degree coordinates. */
export function SquareSvg({
  children,
  arrows = true,
  className = "",
  ...props
}: SVGProps<SVGSVGElement> & { arrows?: boolean }) {
  return (
    <svg viewBox={SQUARE_VIEWBOX} className={`square ${className}`} {...props}>
      {children}
      <SquareAxes arrows={arrows} />
      <style jsx>{`
        .square {
          display: block;
          width: 100%;
          height: auto;
          max-width: 30rem;
          margin: 0 auto;
          touch-action: manipulation;
        }
      `}</style>
    </svg>
  )
}
