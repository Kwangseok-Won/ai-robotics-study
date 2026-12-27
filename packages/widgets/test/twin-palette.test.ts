import * as Cesium from "cesium"
import { expect, it, vi } from "vitest"
import { serverPalette, type ScenePalette } from "../src/scene-palette"
import { paintYard } from "../src/twin-babylon"
import { globeBrightness, makeRover } from "../src/twin-cesium"

const night: ScenePalette = {
  ...serverPalette(),
  bg: "#000000",
  panel: "#141414",
  muted: "#bac2de",
  orange: "#fab387",
  yellow: "#f9e2af",
  ink: "#cdd6f4",
  cyan: "#94e2d5",
  line: "#7f849c",
  grid: "#45475a",
}

it("uses the current palette for the Babylon yard, including lane markings", () => {
  for (const palette of [serverPalette(), night]) {
    const paints = new Set<string>()
    const context = new Proxy({} as CanvasRenderingContext2D, {
      get: () => () => {},
      set: (_, prop, value) => {
        if (prop === "fillStyle" || prop === "strokeStyle") paints.add(value)
        return true
      },
    })
    paintYard(context, palette)
    expect(paints).toEqual(
      new Set([
        palette.panel,
        palette.grid,
        palette.line,
        palette.ink,
        palette.muted,
        palette.bg,
        palette.cyan,
      ])
    )
  }
})

it("repaints each Cesium rover part before and after its first draw", () => {
  vi.stubGlobal("Cesium", Cesium)
  try {
    const recolor: Array<(palette: ScenePalette) => void> = []
    const rover = makeRover(recolor)
    const parts = rover.geometryInstances as Cesium.GeometryInstance[]
    const expected = (p: ScenePalette) =>
      [
        p.orange,
        p.yellow,
        p.ink,
        p.cyan,
        p.muted,
        p.muted,
        p.muted,
        p.muted,
      ].map((hex) =>
        Cesium.ColorGeometryInstanceAttribute.toValue(
          Cesium.Color.fromCssColorString(hex)
        )
      )
    recolor.forEach((apply) => apply(night))
    expect(parts.map((part) => part.attributes.color.value)).toEqual(
      expected(night)
    )

    // After upload, Cesium exposes a writable attribute table in place of the source mesh.
    const uploaded = new Map(
      parts.map(({ id }) => [id, { color: new Uint8Array(4) }])
    )
    expect(uploaded.size).toBe(parts.length)
    vi.spyOn(rover, "ready", "get").mockReturnValue(true)
    vi.spyOn(rover, "getGeometryInstanceAttributes").mockImplementation((id) =>
      uploaded.get(id)
    )
    recolor.forEach((apply) => apply(serverPalette()))
    expect(Array.from(uploaded.values(), (part) => part.color)).toEqual(
      expected(serverPalette())
    )
  } finally {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it("dims the globe in night themes and keeps the brightness control responsive", () => {
  for (const brightness of [0.6, 1, 1.4]) {
    expect(globeBrightness({ ...serverPalette(), brightness })).toBe(brightness)
    for (const bg of ["#000000", "#14151b", "#1e1e2e"])
      expect(globeBrightness({ ...night, bg, brightness })).toBeCloseTo(
        0.8 * brightness
      )
  }
})
