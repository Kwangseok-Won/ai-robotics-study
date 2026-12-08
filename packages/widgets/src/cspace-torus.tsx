"use client"

import { useId, useMemo, useState, type ReactNode } from "react"

import {
  CSPACE_DEFAULT_CONFIG,
  CSPACE_OBSTACLES,
  gridIndex,
  type Vec3,
} from "@workspace/kinematics"

import {
  ArmView,
  CSpaceFigure,
  K,
  RangeField,
  SCENARIO,
  SPANS,
  SquareSvg,
  componentColor,
  gridDeg,
  linkHits,
  nodeSpots,
  obstacleColor,
  obstacleNames,
  r2,
  sy,
  DEG,
} from "./cspace-shared"
import { arrowHead, project, useOrbit, type P2, type View } from "./exp-shared"

/* ------------------------------ Folding surface ---------------------------- */

/** Side of the flat square in world units, the tube radius and the ring radius. */
const SIDE = 2 * Math.PI
const TUBE = 1
const RING = 1.6

/**
 * A point (theta1, theta2) in degrees on the surface folded by t in [0, 2].
 * t = 0: the flat square in the x-z plane (theta1 along x, theta2 along z).
 * 0 < t <= 1: the theta2 direction rolls toward the viewer (-y) into a tube of radius
 * 1 / t, so the theta2 = 0 and 360 edges meet at t = 1 (a cylinder along x).
 * 1 < t <= 2: the tube's axis bends upward into a ring; its length grows from the
 * side of the square to the ring's circumference, and the theta1 = 0 and 360 ends
 * meet at the top when t = 2 (a torus facing the viewer).
 */
export function foldPoint(u: number, v: number, t: number): Vec3 {
  const su = (u / 360 - 0.5) * SIDE
  const sv = (v / 360 - 0.5) * SIDE
  const roll = Math.min(Math.max(t, 0), 1)
  const bend = Math.min(Math.max(t - 1, 0), 1)
  let y = 0
  let z = sv
  if (roll > 1e-6) {
    const rho = TUBE / roll
    const phi = sv / rho
    y = -rho * (1 - Math.cos(phi))
    z = rho * Math.sin(phi)
  }
  if (bend < 1e-6) return [su, y, z]
  // Offset from the tube's axis (y = -TUBE, z = 0), carried along as the axis bends.
  const dy = y + TUBE
  const dz = z
  const length = SIDE * (1 - bend) + 2 * Math.PI * RING * bend
  const radius = length / (2 * Math.PI * bend)
  const psi = ((u / 360 - 0.5) * length) / radius
  return [
    (radius - dz) * Math.sin(psi),
    -TUBE + dy,
    radius - (radius - dz) * Math.cos(psi),
  ]
}

/** Break points of the cells along one axis: 0, 5, 15, ..., 355, 360 degrees. */
const BREAKS = [SPANS[0]!.lo, ...SPANS.map((s) => s.hi)]

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

function fold(t: number) {
  const verts = BREAKS.map((u) => BREAKS.map((v) => foldPoint(u, v, t)))
  const lo: Vec3 = [Infinity, Infinity, Infinity]
  const hi: Vec3 = [-Infinity, -Infinity, -Infinity]
  for (const row of verts) {
    for (const p of row) {
      for (const a of [0, 1, 2] as const) {
        lo[a] = Math.min(lo[a], p[a])
        hi[a] = Math.max(hi[a], p[a])
      }
    }
  }
  const center: Vec3 = [
    (lo[0] + hi[0]) / 2,
    (lo[1] + hi[1]) / 2,
    (lo[2] + hi[2]) / 2,
  ]
  let radius = 0
  for (const row of verts) {
    for (const p of row) {
      radius = Math.max(radius, Math.hypot(...sub(p, center)))
    }
  }
  return { verts, center, radius }
}

/* --------------------------------- Colours -------------------------------- */

/** Fill colours of a grid point: one or two obstacle colours, or its component's. */
function cellColors(idx: number, glued: boolean): string[] {
  const bits = SCENARIO.grid[idx]!
  if (bits === 0) {
    const labels = glued ? SCENARIO.torus.labels : SCENARIO.square.labels
    return [componentColor(labels[idx]!)]
  }
  return CSPACE_OBSTACLES.flatMap((_, n) =>
    (bits >> n) & 1 ? [obstacleColor(n)] : []
  )
}

/** Cells of the C-space square; an overlap of two C-obstacles is split diagonally. */
function squareCells(glued: boolean): ReactNode[] {
  const cells: ReactNode[] = []
  for (const s1 of SPANS) {
    for (const s2 of SPANS) {
      const idx = s1.i * K + s2.i
      const colors = cellColors(idx, glued)
      const x0 = s1.lo
      const x1 = s1.hi
      const y0 = sy(s2.hi)
      const y1 = sy(s2.lo)
      const key = `${s1.lo}-${s2.lo}`
      if (colors.length === 1) {
        cells.push(
          <rect
            key={key}
            x={x0}
            y={y0}
            width={x1 - x0}
            height={y1 - y0}
            style={{ fill: colors[0], stroke: "var(--cs-gap)" }}
            strokeWidth={0.6}
          />
        )
      } else {
        cells.push(
          <g key={key}>
            <polygon
              points={`${x0},${y1} ${x1},${y1} ${x0},${y0}`}
              style={{ fill: colors[0] }}
            />
            <polygon
              points={`${x1},${y1} ${x1},${y0} ${x0},${y0}`}
              style={{ fill: colors[1] }}
            />
            <rect
              x={x0}
              y={y0}
              width={x1 - x0}
              height={y1 - y0}
              style={{ fill: "none", stroke: "var(--cs-gap)" }}
              strokeWidth={0.6}
            />
          </g>
        )
      }
    }
  }
  return cells
}

/* ----------------------------- Folded surface ------------------------------ */

const DEFAULT_VIEW: View = { az: -68 * DEG, el: 22 * DEG }

type Shape = ReturnType<typeof fold>

function SurfaceView({
  t,
  shape,
  glued,
  idx,
  view,
}: {
  t: number
  shape: Shape
  glued: boolean
  idx: number
  view: View
}) {
  const { verts, center, radius } = shape
  const items = useMemo(() => {
    const cam: Vec3 = [
      Math.cos(view.el) * Math.cos(view.az),
      Math.cos(view.el) * Math.sin(view.az),
      Math.sin(view.el),
    ]
    const P = (p: Vec3): P2 => project(p, view, center)
    const pts = (ps: Vec3[]) =>
      ps
        .map(P)
        .map((q) => `${q[0].toFixed(3)},${q[1].toFixed(3)}`)
        .join(" ")
    const list: { depth: number; node: ReactNode }[] = []
    const n = BREAKS.length - 1
    for (let j1 = 0; j1 < n; j1++) {
      for (let j2 = 0; j2 < n; j2++) {
        const a = verts[j1]![j2]!
        const b = verts[j1 + 1]![j2]!
        const c = verts[j1 + 1]![j2 + 1]!
        const d = verts[j1]![j2 + 1]!
        const mid: Vec3 = [
          (a[0] + b[0] + c[0] + d[0]) / 4,
          (a[1] + b[1] + c[1] + d[1]) / 4,
          (a[2] + b[2] + c[2] + d[2]) / 4,
        ]
        const normal = cross(sub(c, a), sub(d, b))
        const len = Math.hypot(...normal) || 1
        const facing = Math.abs(dot(normal, cam)) / len
        const shade = Math.round((0.58 + 0.42 * facing) * 20) * 5
        const g = SPANS[j1]!.i * K + SPANS[j2]!.i
        const colors = cellColors(g, glued)
        const paint = (color: string) =>
          shade >= 100 ? color : `color-mix(in srgb, ${color} ${shade}%, #000)`
        const key = `q${j1}-${j2}`
        list.push({
          depth: dot(sub(mid, center), cam),
          node:
            colors.length === 1 ? (
              <polygon
                key={key}
                points={pts([a, b, c, d])}
                style={{ fill: paint(colors[0]!), stroke: paint(colors[0]!) }}
              />
            ) : (
              <g key={key}>
                <polygon
                  points={pts([a, b, d])}
                  style={{
                    fill: paint(colors[0]!),
                    stroke: paint(colors[0]!),
                  }}
                />
                <polygon
                  points={pts([b, c, d])}
                  style={{
                    fill: paint(colors[1]!),
                    stroke: paint(colors[1]!),
                  }}
                />
              </g>
            ),
        })
      }
    }
    // Glued edges: theta1 = 0 and 360 (one arrowhead), theta2 = 0 and 360 (two).
    const size = radius * 0.07
    const seam = (p: Vec3, q: Vec3, cls: string, key: string, heads = 0) => {
      const pp = P(p)
      const qq = P(q)
      const mid: Vec3 = [
        (p[0] + q[0]) / 2,
        (p[1] + q[1]) / 2,
        (p[2] + q[2]) / 2,
      ]
      list.push({
        depth: dot(sub(mid, center), cam) + 0.06,
        node: (
          <g key={key}>
            <line
              className={cls}
              x1={pp[0].toFixed(3)}
              y1={pp[1].toFixed(3)}
              x2={qq[0].toFixed(3)}
              y2={qq[1].toFixed(3)}
            />
            {heads > 0 && (
              <polygon
                className={`${cls}-head`}
                points={arrowHead(pp, qq, size)}
              />
            )}
          </g>
        ),
      })
    }
    for (let j = 0; j < n; j++) {
      const head1 = j === 18 ? 1 : 0
      const head2 = j === 17 || j === 19 ? 1 : 0
      seam(verts[0]![j]!, verts[0]![j + 1]!, "seam1", `a${j}`, head1)
      seam(verts[n]![j]!, verts[n]![j + 1]!, "seam1", `b${j}`, head1)
      seam(verts[j]![0]!, verts[j + 1]![0]!, "seam2", `c${j}`, head2)
      seam(verts[j]![n]!, verts[j + 1]![n]!, "seam2", `d${j}`, head2)
    }
    list.sort((p, q) => p.depth - q.depth)
    return list
  }, [verts, center, radius, view, glued])

  // The current configuration, drawn in depth order so that the surface can hide it.
  const [i1, i2] = [Math.floor(idx / K), idx % K]
  const here = foldPoint(gridDeg(i1), gridDeg(i2), t)
  const cam: Vec3 = [
    Math.cos(view.el) * Math.cos(view.az),
    Math.cos(view.el) * Math.sin(view.az),
    Math.sin(view.el),
  ]
  const hereDepth = dot(sub(here, center), cam) + 0.12
  const hp = project(here, view, center)
  const marker = (
    <circle
      key="here"
      className="here"
      cx={hp[0].toFixed(3)}
      cy={hp[1].toFixed(3)}
      r={(radius * 0.045).toFixed(3)}
    />
  )
  const at = items.findIndex((it) => it.depth > hereDepth)
  const nodes = items.map((it) => it.node)
  nodes.splice(at < 0 ? nodes.length : at, 0, marker)

  return (
    <>
      <g>{nodes}</g>
      <style jsx>{`
        g :global(polygon) {
          stroke-width: 0.6px;
          vector-effect: non-scaling-stroke;
          stroke-linejoin: round;
        }
        g :global(.seam1),
        g :global(.seam2) {
          stroke-width: 2.5px;
          stroke-linecap: round;
          vector-effect: non-scaling-stroke;
        }
        g :global(.seam1) {
          stroke: var(--cs-seam-1);
        }
        g :global(.seam2) {
          stroke: var(--cs-seam-2);
        }
        g :global(.seam1-head) {
          fill: var(--cs-seam-1);
          stroke: var(--cs-seam-1);
        }
        g :global(.seam2-head) {
          fill: var(--cs-seam-2);
          stroke: var(--cs-seam-2);
        }
        g :global(.here) {
          fill: currentColor;
          stroke: var(--cs-gap);
          stroke-width: 2px;
          vector-effect: non-scaling-stroke;
        }
      `}</style>
    </>
  )
}

function foldName(t: number): string {
  if (t <= 0.001) return "정사각형"
  if (Math.abs(t - 1) < 0.001) return "원기둥"
  if (t >= 1.999) return "토러스"
  return t < 1 ? "θ₂ 가장자리를 붙이는 중" : "θ₁ 가장자리를 붙이는 중"
}

/* --------------------------------- Widget ---------------------------------- */

export function CSpaceTorus() {
  const id = useId()
  const [deg, setDeg] = useState<[number, number]>([
    gridDeg(CSPACE_DEFAULT_CONFIG[0]),
    gridDeg(CSPACE_DEFAULT_CONFIG[1]),
  ])
  const [glued, setGlued] = useState(true)
  const [t, setT] = useState(0)
  const orbit = useOrbit(DEFAULT_VIEW)

  const idx = gridIndex(deg[0] / 10, deg[1] / 10, K)
  const bits = SCENARIO.grid[idx]!
  const comps = glued ? SCENARIO.torus : SCENARIO.square
  const label = comps.labels[idx]!
  const cells = useMemo(() => squareCells(glued), [glued])
  const hits = linkHits(deg[0] * DEG, deg[1] * DEG)
  const hitText =
    bits === 0
      ? "없음"
      : CSPACE_OBSTACLES.flatMap((d, n) => {
          const [l1, l2] = hits[n]!
          if (!l1 && !l2) return []
          const links = [l1 ? "링크 1" : "", l2 ? "링크 2" : ""]
            .filter(Boolean)
            .join(", ")
          return [`${d.name} (${links})`]
        }).join(", ")
  const shape = useMemo(() => fold(t), [t])
  const half = shape.radius * 1.06 + 0.15
  const setAngle = (k: 0 | 1, v: number) => {
    const snapped = Math.max(0, Math.min(350, Math.round(v / 10) * 10))
    setDeg((old) => (k === 0 ? [snapped, old[1]] : [old[0], snapped]))
  }

  return (
    <CSpaceFigure label="2R 로봇 팔의 형상공간과 토러스 실습">
      <div className="layout">
        <div className="panel arm">
          <div className="title">작업공간</div>
          <ArmView
            theta1Deg={deg[0]}
            theta2Deg={deg[1]}
            label={`작업공간의 2R 팔. joint 1 각도 ${deg[0]}도, joint 2 각도 ${deg[1]}도, 충돌 ${hitText}.`}
          />
        </div>

        <div className="panel square">
          <div className="title">형상공간 (정사각형으로 펼친 토러스)</div>
          <SquareSvg
            role="img"
            aria-label={`형상공간 격자. 현재 형상 (${deg[0]}도, ${deg[1]}도), ${bits === 0 ? `연결 성분 ${label + 1}번` : `형상공간 장애물 ${obstacleNames(bits)}`}.`}
          >
            <g>{cells}</g>
            {nodeSpots(idx).map(([x, y]) => (
              <circle
                key={`${x}-${y}`}
                className="here"
                cx={x}
                cy={sy(y)}
                r={6.5}
              />
            ))}
          </SquareSvg>
        </div>

        <fieldset className="controls">
          <legend>joint 각도</legend>
          <RangeField
            id={`${id}-t1`}
            label="joint 1 각도 θ₁"
            value={deg[0]}
            min={0}
            max={350}
            step={10}
            display={`${deg[0]}°`}
            onChange={(v) => setAngle(0, v)}
          />
          <RangeField
            id={`${id}-t2`}
            label="joint 2 각도 θ₂"
            value={deg[1]}
            min={0}
            max={350}
            step={10}
            display={`${deg[1]}°`}
            onChange={(v) => setAngle(1, v)}
          />
          <label className="check">
            <input
              type="checkbox"
              checked={glued}
              onChange={(e) => setGlued(e.target.checked)}
            />
            가장자리 붙이기
          </label>
          <p className="note">
            켜면 마주 보는 가장자리를 붙인 토러스에서, 끄면 가장자리를 붙이지
            않은 정사각형에서 연결 성분을 셉니다.
          </p>
        </fieldset>

        <div className="readout" aria-live="polite">
          <dl>
            <dt>형상 (θ₁, θ₂)</dt>
            <dd>
              ({deg[0]}°, {deg[1]}°)
            </dd>
            <dt>충돌</dt>
            <dd className={bits === 0 ? "" : "hit"}>{hitText}</dd>
            <dt>자유 격자점</dt>
            <dd>
              {SCENARIO.freeCount}개 / {K * K}개
            </dd>
            <dt>연결 성분</dt>
            <dd>
              토러스 {SCENARIO.torus.count}개, 정사각형 {SCENARIO.square.count}
              개
            </dd>
            <dt>현재 형상이 속한 곳</dt>
            <dd>
              {bits === 0 ? (
                <>
                  <span
                    className="swatch"
                    style={{ background: componentColor(label) }}
                  />
                  연결 성분 {label + 1}번 (격자점 {comps.sizes[label]}개)
                </>
              ) : (
                `형상공간 장애물 ${obstacleNames(bits)}`
              )}
            </dd>
          </dl>
          <div className="legend">
            <div>
              {CSPACE_OBSTACLES.map((d, n) => (
                <span key={d.name} className="item">
                  <span
                    className="swatch"
                    style={{ background: obstacleColor(n) }}
                  />
                  장애물 {d.name}
                </span>
              ))}
            </div>
            <div>
              {comps.sizes.map((size, n) => (
                <span key={n} className="item">
                  <span
                    className="swatch"
                    style={{ background: componentColor(n) }}
                  />
                  성분 {n + 1} ({size})
                </span>
              ))}
            </div>
            <div>
              <span className="item">
                <span className="swatch seam1" />
                θ₁ = 0°, 360° 가장자리 (화살촉 1개)
              </span>
              <span className="item">
                <span className="swatch seam2" />
                θ₂ = 0°, 360° 가장자리 (화살촉 2개)
              </span>
            </div>
          </div>
        </div>

        <div className="panel surface">
          <div className="title">
            접은 모습: {foldName(t)}
            <button
              type="button"
              className="small"
              onClick={() => orbit.reset()}
            >
              시점 되돌리기
            </button>
          </div>
          <svg
            className="canvas"
            viewBox={`${r2(-half)} ${r2(-half)} ${r2(2 * half)} ${r2(2 * half)}`}
            role="img"
            tabIndex={0}
            aria-label={`형상공간을 접은 곡면, ${foldName(t)}. 끌거나 화살표 키로 시점을 돌릴 수 있습니다.`}
            {...orbit.handlers}
          >
            <SurfaceView
              t={t}
              shape={shape}
              glued={glued}
              idx={idx}
              view={orbit.view}
            />
          </svg>
          <p className="hint">끌거나 화살표 키로 시점을 돌릴 수 있습니다.</p>
        </div>

        <fieldset className="controls fold">
          <legend>접기</legend>
          <RangeField
            id={`${id}-fold`}
            label="접기 t"
            value={t}
            min={0}
            max={2}
            step={0.05}
            display={t.toFixed(2)}
            onChange={setT}
          />
          <p className="note">
            t = 0은 정사각형, t = 1은 θ₂ 가장자리를 붙인 원기둥, t = 2는 θ₁
            가장자리까지 붙인 토러스입니다. 격자점과 현재 형상의 점이 곡면과
            함께 움직입니다.
          </p>
        </fieldset>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 1rem;
          grid-template-columns: minmax(0, 1fr);
          grid-template-areas:
            "arm"
            "controls"
            "square"
            "readout"
            "surface"
            "fold";
        }
        @container (min-width: 600px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            grid-template-areas:
              "arm square"
              "controls readout"
              "surface fold";
            align-items: start;
          }
        }
        .arm {
          grid-area: arm;
        }
        .square {
          grid-area: square;
        }
        .controls {
          grid-area: controls;
          margin: 0;
          padding: 0.6rem 0.75rem;
          border: 1px solid var(--cs-border);
          border-radius: 0.5rem;
          min-width: 0;
        }
        .fold {
          grid-area: fold;
        }
        .readout {
          grid-area: readout;
          min-width: 0;
        }
        .surface {
          grid-area: surface;
        }
        .panel {
          min-width: 0;
        }
        .title {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.25rem 0.5rem;
          margin-bottom: 0.35rem;
          font-weight: 600;
        }
        legend {
          padding: 0 0.25rem;
          font-weight: 600;
        }
        .check {
          display: flex;
          gap: 0.5rem;
          align-items: flex-start;
          margin-top: 0.5rem;
        }
        .check input {
          margin-top: 0.2rem;
          accent-color: var(--cs-accent);
        }
        .here {
          fill: currentColor;
          stroke: var(--cs-gap);
          stroke-width: 2.5;
        }
        dl {
          display: grid;
          grid-template-columns: auto minmax(0, 1fr);
          gap: 0.3rem 0.75rem;
          margin: 0 0 0.75rem;
          font-variant-numeric: tabular-nums;
        }
        dt {
          color: var(--cs-muted);
        }
        dd {
          margin: 0;
        }
        .hit {
          color: var(--cs-hit);
          font-weight: 600;
        }
        .legend {
          display: grid;
          gap: 0.3rem;
          font-size: 0.82rem;
        }
        .item {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          margin-right: 0.75rem;
        }
        .swatch {
          display: inline-block;
          width: 0.85rem;
          height: 0.85rem;
          margin-right: 0.3rem;
          border-radius: 0.2rem;
          border: 1px solid var(--cs-border);
          vertical-align: -0.1rem;
          flex: none;
        }
        .item .swatch {
          margin-right: 0;
        }
        .seam1 {
          background: var(--cs-seam-1);
        }
        .seam2 {
          background: var(--cs-seam-2);
        }
        .canvas {
          display: block;
          width: 100%;
          max-width: 24rem;
          height: auto;
          aspect-ratio: 1;
          margin: 0 auto;
          touch-action: none;
          cursor: grab;
        }
        .canvas:focus-visible {
          outline: 2px solid var(--cs-accent);
          outline-offset: 2px;
        }
        .hint,
        .note {
          margin: 0.35rem 0 0;
          color: var(--cs-muted);
          font-size: 0.8rem;
        }
        .hint {
          text-align: center;
        }
        .small {
          padding: 0.1rem 0.5rem;
          border: 1px solid var(--cs-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          font-size: 0.8rem;
          font-weight: 400;
          cursor: pointer;
        }
      `}</style>
    </CSpaceFigure>
  )
}

export default CSpaceTorus
