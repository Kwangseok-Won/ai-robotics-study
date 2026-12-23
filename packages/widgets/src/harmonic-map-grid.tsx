"use client"

/**
 * The picture of a map of square cells for the lesson harmonic-potential. The 1600 cells
 * are painted on a canvas, because that many SVG nodes are slow on a phone. Walls,
 * paths, the robot and the labels lie above it in an SVG, so that they follow the
 * theme and stay sharp.
 */

import { useEffect, useRef, useState, type KeyboardEvent } from "react"

import {
  cellAt,
  type Cell,
  type GridMap,
} from "@workspace/kinematics/harmonic-potential"

import { svgNum, svgPoints } from "./svg-number"

/** SVG units along one cell. The whole picture is 320 units wide. */
const UNIT = 8

const middle = (map: GridMap, [x, y]: Cell) =>
  [UNIT * x + UNIT / 2, UNIT * (map.size - 1 - y) + UNIT / 2] as const

const line = (map: GridMap, path: readonly number[]) =>
  svgPoints(path.map((i) => middle(map, cellAt(map, i))))

type Rgb = [number, number, number]

function parseColour(text: string): Rgb {
  const hex = text.trim().replace("#", "")
  if (/^[0-9a-f]{6}$/i.test(hex))
    return [0, 2, 4].map((k) => parseInt(hex.slice(k, k + 2), 16)) as Rgb
  const parts = text.match(/[\d.]+/g)?.map(Number) ?? [128, 128, 128]
  return [parts[0] ?? 128, parts[1] ?? 128, parts[2] ?? 128]
}

/** Counts up whenever one of the two sites changes its theme. */
function useThemeChange(): number {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const observer = new MutationObserver(() => setCount((n) => n + 1))
    const watch = { attributes: true, attributeFilter: ["class", "data-theme"] }
    observer.observe(document.documentElement, watch)
    observer.observe(document.body, watch)
    return () => observer.disconnect()
  }, [])
  return count
}

export interface GridPath {
  path: readonly number[]
  /** The path of the map that is chosen now. The others are thin and dashed. */
  chosen: boolean
  key: string
}

export function GridPicture({
  map,
  level,
  flat = [],
  paths,
  robot,
  probe,
  onProbe,
  label,
}: {
  map: GridMap
  /** For each cell a height from 0 (lowest, darkest in the light theme) to 1. */
  level: Float64Array
  /** Cells without a lower neighbour: a dot in each, and a ring when they are few. */
  flat?: readonly number[]
  paths: readonly GridPath[]
  /** Cell index of the robot. */
  robot: number
  probe: Cell
  onProbe: (cell: Cell) => void
  label: string
}) {
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const theme = useThemeChange()
  const [width, setWidth] = useState(0)
  const { size } = map

  useEffect(() => {
    const element = frame.current
    if (!element) return
    const observer = new ResizeObserver(() =>
      setWidth(element.getBoundingClientRect().width)
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const element = frame.current
    const target = canvas.current
    const context = target?.getContext("2d")
    if (!element || !target || !context || width === 0) return
    const pixels = Math.round(width * (window.devicePixelRatio || 1))
    if (target.width !== pixels) {
      target.width = pixels
      target.height = pixels
    }
    const style = getComputedStyle(element)
    // The lowest cells get the strongest colour of the scale.
    const stops = [4, 3, 2, 1, 0].map((n) =>
      parseColour(style.getPropertyValue(`--fr-heat-${n}`))
    )
    // The text colour may be written as oklch(); the canvas reads it as it is.
    const ink = style.color
    const edge = (n: number) => Math.round((n * pixels) / size)
    for (let i = 0; i < level.length; i++) {
      const [x, y] = cellAt(map, i)
      const left = edge(x)
      const top = edge(size - 1 - y)
      const wide = edge(x + 1) - left
      const high = edge(size - y) - top
      if (map.wall[i]) {
        context.fillStyle = ink
        context.globalAlpha = 0.85
        context.clearRect(left, top, wide, high)
        context.fillRect(left, top, wide, high)
        context.globalAlpha = 1
        continue
      }
      const t = Math.max(0, Math.min(1, level[i]!)) * (stops.length - 1)
      const k = Math.min(stops.length - 2, Math.floor(t))
      const a = stops[k]!
      const b = stops[k + 1]!
      const mix = a.map((v, c) => Math.round(v + (b[c]! - v) * (t - k)))
      context.fillStyle = `rgb(${mix.join(",")})`
      context.fillRect(left, top, wide, high)
    }
    context.fillStyle = ink
    context.globalAlpha = 0.55
    const dot = Math.max(1, Math.round(pixels / size / 5))
    for (const i of flat) {
      const [x, y] = cellAt(map, i)
      const cx = (edge(x) + edge(x + 1)) / 2
      const cy = (edge(size - 1 - y) + edge(size - y)) / 2
      context.fillRect(
        Math.round(cx - dot / 2),
        Math.round(cy - dot / 2),
        dot,
        dot
      )
    }
    context.globalAlpha = 1
  }, [map, level, flat, width, theme, size])

  const choose = (clientX: number, clientY: number) => {
    const box = frame.current?.getBoundingClientRect()
    if (!box || box.width === 0) return
    const x = Math.floor(((clientX - box.left) / box.width) * size)
    const y = size - 1 - Math.floor(((clientY - box.top) / box.height) * size)
    onProbe([
      Math.max(1, Math.min(size - 2, x)),
      Math.max(1, Math.min(size - 2, y)),
    ])
  }
  const onKeyDown = (event: KeyboardEvent) => {
    const move: Record<string, Cell> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    }
    const by = move[event.key]
    if (!by) return
    event.preventDefault()
    onProbe([
      Math.max(1, Math.min(size - 2, probe[0] + by[0])),
      Math.max(1, Math.min(size - 2, probe[1] + by[1])),
    ])
  }

  const [gx, gy] = middle(map, map.goal)
  const [sx, sy] = middle(map, map.start)
  const [rx, ry] = middle(map, cellAt(map, robot))
  const [px, py] = middle(map, probe)
  const few = flat.length <= 3 ? flat : []
  return (
    <div
      ref={frame}
      className="grid-picture"
      role="group"
      tabIndex={0}
      aria-label={`${label} 화살표 키로 살펴볼 칸을 옮깁니다.`}
      onClick={(event) => choose(event.clientX, event.clientY)}
      onKeyDown={onKeyDown}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <svg viewBox="0 0 320 320" role="img" aria-label={label}>
        {paths.map(({ path, chosen, key }) => (
          <g key={key} className={chosen ? "chosen" : "other"}>
            {chosen && <polyline className="halo" points={line(map, path)} />}
            <polyline className="path" points={line(map, path)} />
          </g>
        ))}
        {few.map((i) => {
          const [x, y] = middle(map, cellAt(map, i))
          return <circle key={i} className="pit" cx={x} cy={y} r="9" />
        })}
        <circle className="start" cx={sx} cy={sy} r="4.5" />
        <circle className="goal" cx={gx} cy={gy} r="6.5" />
        {/* To the right of the goal: the paths arrive from the west. */}
        <text className="name" x={svgNum(gx + 10)} y={svgNum(gy + 4)}>
          목표
        </text>
        <text className="name" x={sx} y={svgNum(sy + 18)} textAnchor="middle">
          출발
        </text>
        <rect
          className="probe"
          x={svgNum(px - 6)}
          y={svgNum(py - 6)}
          width="12"
          height="12"
        />
        <circle className="robot" cx={rx} cy={ry} r="4.5" />
      </svg>
      <style jsx>{`
        .grid-picture {
          position: relative;
          width: 100%;
          max-width: 26rem;
          margin: 0 auto;
          aspect-ratio: 1;
          cursor: crosshair;
          touch-action: manipulation;
          border-radius: 0.25rem;
        }
        .grid-picture:focus-visible {
          outline: 2px solid var(--fr-accent);
          outline-offset: 3px;
        }
        canvas,
        svg {
          position: absolute;
          inset: 0;
          display: block;
          width: 100%;
          height: 100%;
        }
        polyline {
          fill: none;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        .halo {
          stroke: var(--fr-gap);
          stroke-width: 5.5px;
          opacity: 0.85;
        }
        .chosen .path {
          stroke: var(--fr-tangent);
          stroke-width: 2.5px;
        }
        .other .path {
          stroke: currentColor;
          stroke-width: 1.3px;
          stroke-dasharray: 4 3;
          opacity: 0.6;
        }
        .pit {
          fill: none;
          stroke: var(--fr-slip);
          stroke-width: 2.5px;
        }
        .start {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .goal {
          fill: var(--fr-stick);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .robot {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .probe {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .name {
          fill: currentColor;
          font-size: 12px;
          font-weight: 600;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
      `}</style>
    </div>
  )
}

/** The colour scale below a map, from the lowest to the highest cell. */
export function GridScale({ low, high }: { low: string; high: string }) {
  return (
    <div className="scale">
      <span>{low}</span>
      <span className="bar" aria-hidden="true" />
      <span>{high}</span>
      <style jsx>{`
        .scale {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          max-width: 26rem;
          margin: 0.4rem auto 0;
          font-size: 0.8rem;
          color: var(--fr-muted);
        }
        .bar {
          flex: 1;
          height: 0.6rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.2rem;
          background: linear-gradient(
            to right,
            var(--fr-heat-4),
            var(--fr-heat-3),
            var(--fr-heat-2),
            var(--fr-heat-1),
            var(--fr-heat-0)
          );
        }
      `}</style>
    </div>
  )
}

/** Heights in steps, so that the edges of the steps show as contour lines. */
export function banded(
  values: Float64Array,
  toLevel: (value: number) => number,
  bands: number
): Float64Array {
  const level = new Float64Array(values.length)
  for (let i = 0; i < values.length; i++) {
    const t = Math.max(0, Math.min(1, toLevel(values[i]!)))
    level[i] = Math.min(bands - 1, Math.floor(t * bands)) / (bands - 1)
  }
  return level
}

export const cellName = ([x, y]: Cell) => `(${x}, ${y})`

export const sameCell = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1]
