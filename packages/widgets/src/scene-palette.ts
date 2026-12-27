// CSS variables are not colours understood by WebGL. Make one sRGB snapshot
// per frame for all mounted views. The standalone Babylon and Cesium bundles
// use this module without importing React or the application theme provider.
const fallback = {
  bg: "#ffffff",
  panel: "#eef5fa",
  ink: "#172e42",
  muted: "#526a83",
  grid: "#b8cddd",
  line: "#879db1",
  blue: "#3268b7",
  cyan: "#007f80",
  green: "#00735d",
  violet: "#8151bd",
  red: "#c94242",
  orange: "#db5500",
  yellow: "#e0a800",
  accent: "#195db2",
  pink: "#be185d",
  "blue-soft": "#cee7f8",
  "cyan-soft": "#bbedea",
  "green-soft": "#c5f5da",
  "violet-soft": "#e8d9fc",
  "red-soft": "#f7dede",
  "orange-soft": "#ffe9ce",
  "yellow-soft": "#fbf0b0",
  "pink-soft": "#ffe0ee",
  "heat-0": "#153768",
  "heat-1": "#166685",
  "heat-2": "#168577",
  "heat-3": "#e2bf5c",
  "heat-4": "#b6452e",
}
const roles = Object.keys(fallback) as (keyof typeof fallback)[]
export type ScenePalette = typeof fallback & { brightness: number }
const defaults: ScenePalette = { ...fallback, brightness: 1 }

export function diagramColors(p: ScenePalette) {
  return {
    teal: p.cyan,
    blue: p.blue,
    red: p.red,
    slate: p.muted,
    violet: p.violet,
    amber: p.orange,
    ink: p.ink,
    ice: p.panel,
    axis: p.line,
  }
}

let current = defaults
const listeners = new Set<() => void>()
let observer: MutationObserver | undefined
let pending = 0
let swatches: CanvasRenderingContext2D | null = null

function readColors() {
  if (!swatches) {
    const row = document.createElement("canvas")
    row.width = roles.length
    row.height = 1
    swatches = row.getContext("2d", { willReadFrequently: true })
  }
  if (!swatches) return defaults
  const css = getComputedStyle(document.documentElement)
  const p = {
    ...fallback,
    brightness: Number(css.getPropertyValue("--brightness")) || 1,
  }
  // The browser resolves OKLCH and color-mix, compositing translucent grid
  // strokes against the scene background before the single 8-bit readback.
  const c = swatches
  c.fillStyle = fallback.bg
  c.fillRect(0, 0, roles.length, 1)
  for (const [i, role] of roles.entries()) {
    c.fillStyle = fallback[role]
    c.fillStyle = css.getPropertyValue("--study-" + role).trim()
    c.fillRect(i, 0, role === "bg" ? roles.length : 1, 1)
  }
  const { data } = c.getImageData(0, 0, roles.length, 1)
  for (const [i, role] of roles.entries()) {
    const offset = i * 4
    p[role] =
      "#" +
      Array.from(data.subarray(offset, offset + 3), (byte) =>
        byte.toString(16).padStart(2, "0")
      ).join("")
  }
  return p
}

function refresh() {
  pending = 0
  const next = readColors()
  if (
    next.brightness === current.brightness &&
    roles.every((role) => next[role] === current[role])
  )
    return
  current = next
  for (const listener of listeners) listener()
}

export const scenePalette = () => current
export const serverPalette = () => defaults

// Watch the resolved mode in each site, including OS changes, tab sync and
// brightness resets. No polling or redraw loop while a scene is idle.
export function subscribeScenePalette(listener: () => void) {
  if (
    typeof document === "undefined" ||
    typeof MutationObserver === "undefined"
  )
    return () => {}
  if (!observer) {
    observer = new MutationObserver(() => {
      if (!pending) pending = requestAnimationFrame(refresh)
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme", "data-palette"],
    })
    current = readColors()
  }
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size) return
    observer?.disconnect()
    observer = undefined
    if (pending) cancelAnimationFrame(pending)
    pending = 0
    swatches = null
  }
}
