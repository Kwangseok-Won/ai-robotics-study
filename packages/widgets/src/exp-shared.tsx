"use client"

import {
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react"

import type { Vec3 } from "@workspace/kinematics"

import styles from "./exp-widgets.module.css"
import { svgPoints, svgViewBox } from "./svg-number"
import { CameraToolbar, type CameraAction } from "./camera-toolbar"
import { cameraKey } from "./camera-key"

/* ----------------------------- Number display ----------------------------- */

/** Fixed digits; values that would print as -0.000 print as 0.000. */
export function fmt(value: number, digits = 4): string {
  const v = Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value
  return v.toFixed(digits)
}

/** Small differences such as 1.11e-16; an exact zero prints as 0. */
export function fmtSmall(value: number): string {
  return value === 0 ? "0" : value.toExponential(2)
}

export function fmtVec(v: readonly number[], digits = 3): string {
  return `(${v.map((x) => fmt(x, digits)).join(", ")})`
}

/**
 * A letter with a hat drawn by CSS. Fonts place the combining circumflex badly on
 * Greek letters (it lands beside the omega), so the hat is positioned explicitly.
 */
export function Hat({ children }: { children: ReactNode }) {
  return <span className={styles.hat}>{children}</span>
}

/** omega-hat for HTML text. */
export const OmegaHat = () => <Hat>ω</Hat>

/* ------------------------------- 3D drawing ------------------------------- */

export type P2 = [number, number]

export interface View {
  /** Camera azimuth about the z axis in radians. */
  az: number
  /** Camera elevation above the x-y plane in radians. */
  el: number
}

const DEG = Math.PI / 180

/** Looks like the book's figures: x toward the lower left, y to the right, z up. */
export const DEFAULT_VIEW: View = { az: 30 * DEG, el: 20 * DEG }

/** Orthographic projection to SVG coordinates (SVG y points down). */
export function project(p: Vec3, view: View, center: Vec3 = [0, 0, 0]): P2 {
  const x = p[0] - center[0]
  const y = p[1] - center[1]
  const z = p[2] - center[2]
  const ca = Math.cos(view.az)
  const sa = Math.sin(view.az)
  const ce = Math.cos(view.el)
  const se = Math.sin(view.el)
  const right = -sa * x + ca * y
  const up = -se * ca * x - se * sa * y + ce * z
  return [right, -up]
}

/**
 * Points attribute of a triangle at `to` pointing away from `from`; empty when the
 * segment is too short on screen.
 */
export function arrowHead(from: P2, to: P2, size: number): string {
  const dx = to[0] - from[0]
  const dy = to[1] - from[1]
  const len = Math.hypot(dx, dy)
  if (len < size * 1.2) return ""
  const ux = dx / len
  const uy = dy / len
  const bx = to[0] - ux * size
  const by = to[1] - uy * size
  const w = size * 0.42
  return svgPoints([to, [bx - uy * w, by + ux * w], [bx + uy * w, by - ux * w]])
}

/** Label position a little beyond the tip, along the projected direction. */
export function labelAt(from: P2, to: P2, gap: number): P2 {
  const dx = to[0] - from[0]
  const dy = to[1] - from[1]
  const len = Math.hypot(dx, dy)
  if (len < 1e-9) return [to[0] + gap, to[1] - gap]
  return [to[0] + (dx / len) * gap, to[1] + (dy / len) * gap]
}

const EL_LIMIT = 85 * DEG

// Store the pivot in world axes, in fractions of the diagram width.
// A two-dimensional translation after projection would drift when rotated.
export function panPivot(
  pivot: Vec3,
  view: View,
  right: number,
  up: number
): Vec3 {
  const ca = Math.cos(view.az),
    sa = Math.sin(view.az)
  const ce = Math.cos(view.el),
    se = Math.sin(view.el)
  const next: Vec3 = [
    pivot[0] - sa * right - se * ca * up,
    pivot[1] + ca * right - se * sa * up,
    pivot[2] + ce * up,
  ]
  const norm = Math.hypot(...next)
  return norm > 0.5
    ? [(next[0] * 0.5) / norm, (next[1] * 0.5) / norm, (next[2] * 0.5) / norm]
    : next
}

/** Drag or use the arrow keys to turn the camera around the scene. */
export function useOrbit(
  initial: View = DEFAULT_VIEW,
  resetLabel = "시점 초기화"
) {
  const [view, setView] = useState<View>(initial)
  const [pivot, setPivot] = useState<Vec3>([0, 0, 0])
  const [zoom, setZoom] = useState(1)
  function set(next: View) {
    setView(next)
    setPivot([0, 0, 0])
    setZoom(1)
  }
  function action(name: CameraAction) {
    switch (name) {
      case "in":
        setZoom((z) => Math.min(5, z * 1.25))
        break
      case "out":
        setZoom((z) => Math.max(0.5, z * 0.8))
        break
      case "reset":
        set(initial)
        break
      case "left":
      case "right":
      case "up":
      case "down": {
        const step = 0.1 / zoom
        const right = name === "left" ? -step : name === "right" ? step : 0
        const up = name === "down" ? -step : name === "up" ? step : 0
        setPivot((p) => panPivot(p, view, right, up))
      }
    }
  }
  function viewBox(half: number, centerX = 0) {
    const [x, y] = project(pivot, view)
    const r = half / zoom
    return svgViewBox(
      centerX + 2 * half * x - r,
      2 * half * y - r,
      2 * r,
      2 * r
    )
  }
  const drag = useRef<{ x: number; y: number; view: View } | null>(null)
  const clampEl = (el: number) => Math.max(-EL_LIMIT, Math.min(EL_LIMIT, el))

  const handlers = {
    onPointerDown(e: PointerEvent<SVGSVGElement>) {
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = { x: e.clientX, y: e.clientY, view }
    },
    onPointerMove(e: PointerEvent<SVGSVGElement>) {
      const d = drag.current
      if (!d) return
      // Dragging moves the near side of the scene with the pointer.
      setView({
        az: d.view.az - (e.clientX - d.x) * 0.01,
        el: clampEl(d.view.el + (e.clientY - d.y) * 0.01),
      })
    },
    onPointerUp() {
      drag.current = null
    },
    onPointerCancel() {
      drag.current = null
    },
    onKeyDown(e: KeyboardEvent<SVGSVGElement>) {
      if (e.ctrlKey || e.altKey || e.metaKey) return
      const request = cameraKey(e.nativeEvent)
      if (request) {
        e.preventDefault()
        action(request)
        return
      }
      const step = 5 * DEG
      if (e.key === "ArrowLeft") setView((v) => ({ ...v, az: v.az + step }))
      else if (e.key === "ArrowRight")
        setView((v) => ({ ...v, az: v.az - step }))
      else if (e.key === "ArrowUp")
        setView((v) => ({ ...v, el: clampEl(v.el - step) }))
      else if (e.key === "ArrowDown")
        setView((v) => ({ ...v, el: clampEl(v.el + step) }))
      else return
      e.preventDefault()
    },
  }

  return {
    view,
    handlers,
    set,
    viewBox,
    toolbar: <CameraToolbar resetLabel={resetLabel} onAction={action} />,
  }
}

/* -------------------------------- Controls -------------------------------- */

export function SliderRow({
  id,
  label,
  value,
  min,
  max,
  step,
  disabled = false,
  onChange,
}: {
  id: string
  label: ReactNode
  value: number
  min: number
  max: number
  step: number
  disabled?: boolean
  onChange: (value: number) => void
}) {
  const set = (raw: number) => {
    if (!Number.isFinite(raw)) return
    onChange(Math.max(min, Math.min(max, raw)))
  }
  return (
    <div className={styles.control}>
      <label htmlFor={`${id}-range`}>{label}</label>
      <input
        id={`${id}-range`}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => set(Number(e.target.value))}
      />
      <input
        aria-labelledby={`${id}-range`}
        className={styles.number}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => set(Number(e.target.value))}
      />
    </div>
  )
}

/** A matrix in brackets, rounded for reading. */
export function MatrixView({
  name,
  m,
  digits = 3,
  label,
}: {
  name: ReactNode
  m: readonly (readonly number[])[]
  digits?: number
  label: string
}) {
  return (
    <div className={styles.matrix} role="group" aria-label={label}>
      <span className={styles.matrixName}>{name}</span>
      <table>
        <tbody>
          {m.map((row, i) => (
            <tr key={i}>
              {row.map((v, j) => (
                <td key={j}>{fmt(v, digits)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
