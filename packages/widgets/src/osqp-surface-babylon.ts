import type { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera"
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial"
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture"
import { Color3 } from "@babylonjs/core/Maths/math.color"
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector"
import { Viewport } from "@babylonjs/core/Maths/math.viewport"
import { Mesh } from "@babylonjs/core/Meshes/mesh"
import type { ScenePalette } from "./scene-palette"
import type { Scene } from "@babylonjs/core/scene"
import {
  beta,
  distance,
  paintSurface,
  positionLabels,
  surfaceGrid,
  textureSize,
  vertex,
  type SurfaceFrame,
} from "./osqp-surface-model"

export function buildCostSurface(
  scene: Scene,
  camera: ArcRotateCamera,
  labels: HTMLElement
) {
  const mesh = new Mesh("Joint cost", scene)
  const { positions, indices, uvs } = surfaceGrid(1)
  mesh.setVerticesData("position", positions)
  mesh.setVerticesData("uv", uvs)
  mesh.setIndices(indices)
  const paint = new StandardMaterial("Cost contours", scene)
  const texture = new DynamicTexture("Contours", textureSize, scene, true)
  paint.disableLighting = true
  paint.backFaceCulling = false
  paint.diffuseColor = Color3.Black()
  paint.emissiveTexture = texture
  mesh.material = paint
  const world = Matrix.Identity()
  const rect = new Viewport(0, 0, 1, 1)
  let state: SurfaceFrame
  let palette: ScenePalette
  let dirty = true
  scene.onAfterRenderObservable.add(() => {
    positionLabels(labels, state, (pair) => {
      const p = Vector3.Project(
        new Vector3(...vertex(pair, 1)),
        world,
        scene.getTransformMatrix(),
        rect
      )
      return [p.x, p.y]
    })
  })
  camera.minZ = 0.01
  return {
    initialBeta: beta,
    minZoom: 0.55,
    focus: () => new Vector3(...vertex(state.current, 1)),
    maxBeta: 1.32,
    setPalette(next: ScenePalette) {
      palette = next
      dirty = true
    },
    update(frame: SurfaceFrame) {
      if (
        dirty ||
        !state ||
        state.limit !== frame.limit ||
        state.hard !== frame.hard
      ) {
        paintSurface(
          texture.getContext() as CanvasRenderingContext2D,
          frame,
          palette
        )
        texture.update()
        dirty = false
      }
      state = frame
    },
    aim(aspect: number, zoom: number) {
      camera.target.set(0, 0, 0)
      camera.radius = distance(aspect) * zoom
    },
  }
}
