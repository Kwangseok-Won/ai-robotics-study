import { act, create } from "@react-three/test-renderer"
import { Color, type InstancedMesh, Matrix4 } from "three"
import { expect, it, vi } from "vitest"
import * as store from "../src/scene-palette"
import { SpatialGeometry } from "../src/spatial-geometry"
import type { Diagram } from "../src/spatial-types"

globalThis.IS_REACT_ACT_ENVIRONMENT = true

it("updates a mounted Rapier lesson's WebGL buffers without changing its pose", async () => {
  const diagram: Diagram = {
    center: [0, 0, 0],
    focus: [1, 0, 0],
    radius: 2,
    dots: [],
    strokes: [
      {
        kind: "arrow",
        tone: "blue",
        points: [
          [0, 0, 0],
          [1, 0, 0],
        ],
      },
    ],
  }
  const listeners = new Set<() => void>()
  const snapshot = vi.spyOn(store, "scenePalette")
  vi.spyOn(store, "subscribeScenePalette").mockImplementation((callback) => {
    listeners.add(callback)
    return () => listeners.delete(callback)
  })
  const view = await create(<SpatialGeometry diagram={diagram} />)
  const shaft = () =>
    view.scene.findByProps({ name: "rod" }).instance as InstancedMesh
  try {
    const mesh = shaft()
    const initial = new Matrix4()
    mesh.getMatrixAt(0, initial)
    for (const blue of ["#89b4fa", "#779dda", "#134f9d"]) {
      const next = { ...store.serverPalette(), blue }
      await act(async () => {
        snapshot.mockReturnValue(next)
        listeners.forEach((update) => update())
      })
      expect(shaft()).toBe(mesh)
      const pose = new Matrix4(),
        color = new Color()
      mesh.getMatrixAt(0, pose)
      mesh.getColorAt(0, color)
      expect(pose).toEqual(initial)
      expect("#" + color.getHexString()).toEqual(blue)
    }
  } finally {
    await view.unmount()
    vi.restoreAllMocks()
  }
  expect(listeners.size).toBe(0)
})
