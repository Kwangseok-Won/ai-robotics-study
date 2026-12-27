import { createRef, type ReactNode } from "react"
import { act, create } from "@react-three/test-renderer"
import type { RapierRigidBody } from "@react-three/rapier"
import type {
  DataTexture,
  LineSegments,
  LineBasicMaterial,
  Mesh,
  MeshStandardMaterial,
  Object3D,
} from "three"
import { expect, it, vi } from "vitest"
import { ArchBodies } from "../src/arch-tray-scene"
import RrrpScene from "../src/mj-rrrp-scene"
import PotentialStartsScene from "../src/potential-traps-scene"
import { RapierWorld } from "../src/rapier-stage"
import * as store from "../src/scene-palette"
import { StickBodies } from "../src/stick-run-scene"

import { mockScenePalette } from "./change-palette"

globalThis.IS_REACT_ACT_ENVIRONMENT = true

// Supply the renderer's own canvas instead of the DOM camera toolbar.
vi.mock("../src/model-viewport", async (original) => ({
  ...(await original<typeof import("../src/model-viewport")>()),
  ModelViewport: ({ children }: { children: ReactNode }) => children,
}))

const dark = {
  ...store.serverPalette(),
  bg: "#000000",
  "cyan-soft": "#122123",
  "yellow-soft": "#302917",
  "blue-soft": "#172032",
  grid: "#3b4251",
  orange: "#ffb479",
  yellow: "#f6d061",
  ink: "#e9f1fb",
}

it("recolours the landscape, stripes, stones and ruler without resetting their geometry", async () => {
  const changePalette = mockScenePalette()
  const view = await create(
    <>
      <PotentialStartsScene path={null} compared={[[0, 0]]} />
      <RapierWorld run={0} running={false}>
        <ArchBodies
          tray={createRef<RapierRigidBody>()}
          mu={0.5}
          acceleration={0.3}
          onStep={() => {}}
        />
        <StickBodies drive={{ speed: 0.4 }} onStep={() => {}} />
      </RapierWorld>
    </>
  )
  try {
    const root = view.scene.instance as unknown as Object3D
    await vi.waitFor(
      async () => {
        await act(
          async () => new Promise<void>((resolve) => setTimeout(resolve, 5))
        )
        expect(view.scene.findAllByType("PlaneGeometry")).toHaveLength(1)
      },
      { timeout: 3000 }
    )
    const meshes = root.getObjectsByProperty("type", "Mesh") as Mesh[]
    const landscape = meshes.find((m) => m.geometry.getAttribute("color"))!
    const vertices = landscape.geometry.getAttribute("position")
    const colors = landscape.geometry.getAttribute("color")
    let basin = 0
    let summit = 0
    for (let i = 1; i < vertices.count; i++) {
      if (vertices.getY(i) < vertices.getY(basin)) basin = i
      if (vertices.getY(i) > vertices.getY(summit)) summit = i
    }
    const intensity = (i: number) =>
      0.2126 * colors.getX(i) +
      0.7152 * colors.getY(i) +
      0.0722 * colors.getZ(i)
    const initial = intensity(summit)
    expect(initial).toBeGreaterThan(intensity(basin))
    await changePalette(dark)
    expect(landscape.geometry.getAttribute("position")).toBe(vertices)
    expect(intensity(summit)).toBeLessThan(initial)
    expect(intensity(summit)).toBeGreaterThan(intensity(basin))
    const materials = meshes.map((m) => m.material as MeshStandardMaterial)
    const stripes = materials.find((m) => m.map)!.map as DataTexture
    expect(stripes.image.data).toEqual(
      new Uint8Array([23, 32, 50, 255, 59, 66, 81, 255])
    )
    expect(stripes.repeat.x).toBe(90)
    const stones = meshes
      .filter((m) => m.geometry.type === "ExtrudeGeometry")
      .map(
        (m) => "#" + (m.material as MeshStandardMaterial).color.getHexString()
      )
    expect(stones).toEqual([dark.orange, dark.orange, dark.yellow])
    expect(materials.map((m) => "#" + m.color.getHexString())).toContain(
      dark["yellow-soft"]
    )
    const ticks = root
      .getObjectsByProperty("type", "LineSegments")
      .find(
        (obj) =>
          (obj as LineSegments).geometry.getAttribute("position").count === 198
      ) as LineSegments
    expect(
      "#" + (ticks.material as LineBasicMaterial).color.getHexString()
    ).toBe(dark.ink)
  } finally {
    await view.unmount()
  }
})

it("separates the RRRP table and cup from their backgrounds", async () => {
  const changePalette = mockScenePalette()
  const view = await create(
    <RrrpScene joints={[0, 0, 0, 0]} goal={[0, 0, 0]} />
  )
  try {
    const material = (name: string) =>
      (view.scene.instance.getObjectByName(name) as Mesh)
        .material as MeshStandardMaterial
    const table = material("tabletop")
    const day = table.color.clone()
    const night = { ...dark, "orange-soft": "#1f160c", line: "#989da4" }
    await changePalette(night)
    expect(material("tabletop")).toBe(table)
    expect(table.color.r).toBeLessThan(day.r)
    expect(table.color.r).toBeGreaterThan(0.1)
    expect("#" + material("cup rim").color.getHexString()).toBe(night.line)
  } finally {
    await view.unmount()
  }
})
