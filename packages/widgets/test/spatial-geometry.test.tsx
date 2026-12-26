import { create } from "@react-three/test-renderer"
import { Color, type InstancedMesh, Matrix4, Vector3 } from "three"
import { expect, it } from "vitest"
import { SpatialGeometry, scenePoint } from "../src/spatial-geometry"
import type { Diagram, Point } from "../src/spatial-types"
import { harmonic } from "../src/spatial-harmonic"

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const center: Point = [1, 2, 3]
const tip: Point = [2, 3, 2]
const diagram: Diagram = {
  center,
  radius: 2,
  focus: center,
  strokes: [
    { points: [center, tip, tip], tone: "teal", kind: "arrow" },
    { points: [center, center], tone: "slate", kind: "link" },
  ],
  dots: [{ at: center, tone: "blue", kind: "joint" }],
}

it("maps ENU to a centred, right-handed unit frame", () => {
  expect(scenePoint(center, diagram)).toEqual([0, 0, 0])
  expect(scenePoint([3, 2, 3], diagram)).toEqual([1, 0, 0])
  expect(scenePoint([1, 4, 3], diagram)).toEqual([0, 0, -1])
  expect(scenePoint([1, 2, 5], diagram)).toEqual([0, 1, 0])
})

it("keeps the arrow tip at the last distinct sample and updates the batches", async () => {
  const view = await create(<SpatialGeometry diagram={diagram} />)
  const batch = (name: string) =>
    view.scene.findByProps({ name }).instance as InstancedMesh
  try {
    const matrix = new Matrix4()
    batch("cone").getMatrixAt(0, matrix)
    const head = new Vector3(0, 0.5, 0).applyMatrix4(matrix)
    expect(head.distanceTo(new Vector3(0.5, -0.5, -0.5))).toBeLessThan(1e-6)
    expect(batch("rod").count).toBe(1)
    // Only the joint needs a ball. Rapier draws the focus.
    expect(batch("ball").count).toBe(1)
    await view.update(<SpatialGeometry diagram={harmonic.at(100)} />)
    expect(batch("rod").count).toBeGreaterThan(400)
    expect(view.scene.findAllByProps({ name: "cone" })).toHaveLength(0)
    await view.update(<SpatialGeometry diagram={diagram} />)
    expect(batch("rod").count).toBe(1)
    const color = new Color()
    batch("rod").getColorAt(0, color)
    expect(color.getHexString()).toBe("007f80")
  } finally {
    await view.unmount()
  }
})
