import { readdirSync, readFileSync } from "node:fs"
import { create } from "@react-three/test-renderer"
import { renderToStaticMarkup } from "react-dom/server"
import { InstancedMesh } from "three"
import { expect, it } from "vitest"
import { RobotDigitalTwin } from "../src/robot-digital-twin"
import { SpatialGeometry } from "../src/spatial-geometry"
import { experiments, SpatialLab, type SpatialLesson } from "../src/spatial-lab"

import { mockScenePalette } from "./change-palette"

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const directory = new URL("../../../content/lessons/", import.meta.url)
const lessons = readdirSync(directory).filter((name) => name.endsWith(".mdx"))

// Use each lesson's actual initial geometry. A change in the backdrop alone
// should never make this test pass. Check every solid in every draw call.
it.each(lessons)("offers a themed 3D view for %s", async (file) => {
  const source = readFileSync(new URL(file, directory), "utf8")
  const slug = file.slice(0, -4)
  const twin = slug === "robot-digital-twin"
  const earth = twin || slug === "great-circle"
  expect(source).toContain(
    twin ? "<RobotDigitalTwin" : `<SpatialLab lesson="${slug}"`
  )
  const lesson = slug as SpatialLesson
  const html = renderToStaticMarkup(
    twin ? <RobotDigitalTwin /> : <SpatialLab lesson={lesson} />
  )
  expect(html).toContain('data-mode="babylon"')
  expect(html).toContain(earth ? 'data-mode="cesium"' : 'data-mode="rapier"')
  if (earth) return // The globe and rover use Cesium's own primitives.

  const experiment = experiments[lesson]
  const diagram = experiment.at(experiment.initial)
  const changePalette = mockScenePalette()
  const view = await create(<SpatialGeometry diagram={diagram} />)
  try {
    const meshes = () =>
      view.scene.instance.children.filter(
        (node): node is InstancedMesh => node instanceof InstancedMesh
      )
    const before = meshes().map((mesh) => ({
      mesh,
      colors: mesh.instanceColor!.array.slice(0, mesh.count * 3),
      pose: mesh.instanceMatrix.array.slice(),
    }))
    expect(before.length).toBeGreaterThan(0)
    await changePalette({
      blue: "#89b4fa",
      cyan: "#89dceb",
      red: "#fa9bb0",
      green: "#a6e3a1",
      muted: "#bac2de",
      violet: "#cba6f7",
      orange: "#fab387",
      ink: "#cdd6f4",
      panel: "#292a3d",
    })
    const after = meshes()
    expect(after).toHaveLength(before.length)
    before.forEach(({ mesh, colors, pose }, index) => {
      expect(after[index]).toBe(mesh)
      expect(mesh.instanceMatrix.array).toEqual(pose)
      const next = mesh.instanceColor!.array
      expect(mesh.count * 3).toBe(colors.length)
      for (let i = 0; i < colors.length; i += 3) {
        if (
          next[i] === colors[i] &&
          next[i + 1] === colors[i + 1] &&
          next[i + 2] === colors[i + 2]
        )
          throw new Error(`Fixed color on ${mesh.name} instance ${i / 3}`)
      }
    })
  } finally {
    await view.unmount()
  }
})
