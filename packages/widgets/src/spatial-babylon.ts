import type { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera"
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial"
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture"
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color"
import { Matrix, Quaternion, Vector3 } from "@babylonjs/core/Maths/math.vector"
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder.pure"
import { CreateCylinder } from "@babylonjs/core/Meshes/Builders/cylinderBuilder.pure"
import { CreateGround } from "@babylonjs/core/Meshes/Builders/groundBuilder.pure"
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder.pure"
import { CreateTorus } from "@babylonjs/core/Meshes/Builders/torusBuilder.pure"
import type { Mesh } from "@babylonjs/core/Meshes/mesh"
import "@babylonjs/core/Meshes/thinInstanceMesh"
import type { Scene } from "@babylonjs/core/scene"
import type { Diagram, Dot, Point, Stroke, Tone } from "./spatial-types"

const rgba = (hex: string) => Color4.FromHexString(hex + "ff").asArray()
const colors = {
  teal: rgba("#007f80"),
  blue: rgba("#3268b7"),
  red: rgba("#c94242"),
  slate: rgba("#526a83"),
  violet: rgba("#8151bd"),
  amber: rgba("#ffad13"),
  ink: rgba("#172e46"),
  ice: rgba("#e4f7fa"),
  axis: rgba("#a2b9cc"),
} satisfies Record<Tone | "ink" | "ice" | "axis", number[]>
type Paint = keyof typeof colors

const up = Vector3.Up()
const enu = ([east, north, height]: Point) => new Vector3(east, height, north)
const along = (direction: Vector3) =>
  Quaternion.FromUnitVectorsToRef(up, direction, new Quaternion(), 1e-12)

// The same quarter-radius spacing as the Cesium view. An opacity map
// leaves the negative-height part of the experiment visible through the grid.
function makeGrid(scene: Scene) {
  const grid = CreateGround("East / North", { width: 4, height: 4 }, scene)
  const ink = new StandardMaterial("Grid", scene)
  ink.disableLighting = true
  ink.emissiveColor = Color3.FromHexString("#536f8a")
  const mask = new DynamicTexture("Metre grid", 1024, scene, true)
  const c = mask.getContext() as CanvasRenderingContext2D
  c.translate(512, 512)
  const fade = c.createRadialGradient(0, 0, 175, 0, 0, 500)
  fade.addColorStop(0, "rgba(255,255,255,0.42)")
  fade.addColorStop(1, "rgba(255,255,255,0)")
  c.fillStyle = fade
  for (let i = -7; i <= 7; i++) {
    const width = i % 4 ? 1.5 : 2.5
    c.fillRect(64 * i - width / 2, -512, width, 1024)
    c.fillRect(-512, 64 * i - width / 2, 1024, width)
  }
  c.font = "bold 30px sans-serif"
  c.fillStyle = "white"
  c.textAlign = "center"
  c.textBaseline = "middle"
  c.fillText("E", 280, -20)
  c.fillText("N", 20, -280)
  mask.update()
  ink.opacityTexture = mask
  grid.material = ink
  return grid
}

// All strokes and symbols share five unit solids. Slider changes only upload
// transforms and colours, including changes to the number of visible segments.
export function buildDiagram(scene: Scene, camera: ArcRotateCamera) {
  if (!scene.getEngine().getCaps().instancedArrays)
    throw new Error("Babylon.js requires instanced drawing for this view.")
  scene.clearColor = new Color4(0.936, 0.96, 0.978, 1)
  const grid = makeGrid(scene)
  const paint = new StandardMaterial("Matte", scene)
  paint.specularColor = new Color3(0.09, 0.09, 0.09)
  const rod = CreateCylinder("Rods", { height: 1, tessellation: 16 }, scene)
  const cone = CreateCylinder(
    "Arrows",
    { height: 1, diameterTop: 0, tessellation: 16 },
    scene
  )
  const ball = CreateSphere("Nodes", { segments: 12 }, scene)
  const box = CreateBox("Bodies", {}, scene)
  const ring = CreateTorus("Rims", { thickness: 0.09, tessellation: 32 }, scene)
  const meshes = [rod, cone, ball, box, ring]
  for (const mesh of meshes) {
    mesh.material = paint
    mesh.alwaysSelectAsActiveMesh = true
    mesh.thinInstanceRegisterAttribute("color", 4)
  }
  let center: Vector3
  let focus: Vector3
  let radius: number

  function place(
    mesh: Mesh,
    color: Paint,
    at: Vector3,
    width: number,
    height = width,
    depth = width,
    orientation = Quaternion.Identity()
  ) {
    const matrix = Matrix.Compose(
      new Vector3(width, height, depth),
      orientation,
      at
    )
    const slot = mesh.thinInstanceAdd(matrix, false)
    mesh.thinInstanceSetAttributeAt("color", slot, colors[color], false)
  }

  function segment(
    from: Vector3,
    to: Vector3,
    color: Paint,
    width: number,
    arrow = false
  ) {
    const delta = to.subtract(from)
    const length = delta.length()
    if (length < radius * 1e-8) return
    const direction = delta.scale(1 / length)
    const rotation = along(direction)
    const head = arrow ? Math.min(length * 0.45, width * 5) : 0
    const shaft = length - head
    place(
      rod,
      color,
      from.add(direction.scale(shaft / 2)),
      width,
      shaft,
      width,
      rotation
    )
    if (head) {
      const diameter = Math.min(width * 3.6, head)
      place(
        cone,
        color,
        to.subtract(direction.scale(head / 2)),
        diameter,
        head,
        diameter,
        rotation
      )
    }
  }

  function stroke({ points, kind, tone }: Stroke) {
    const width =
      radius * (kind === "link" ? 0.057 : kind === "arrow" ? 0.023 : 0.016)
    // Walk backwards so repeated points at the end don't swallow the arrow.
    let arrow = kind === "arrow"
    for (let i = points.length - 1; i > 0; i--) {
      const a = enu(points[i - 1]!)
      const b = enu(points[i]!)
      if (a.equals(b)) continue
      segment(a, b, tone, width, arrow)
      arrow = false
    }
  }

  function symbol({ at, tone, kind }: Dot, diagram: Diagram) {
    const p = enu(at)
    const u = radius * 0.1
    const above = (height: number) => p.add(up.scale(height * u))
    switch (kind) {
      case "robot":
        place(rod, "ink", above(-0.24), 1.55 * u, 0.42 * u)
        place(rod, tone, p, 1.65 * u, 0.45 * u)
        place(rod, "ice", above(0.28), 1.24 * u, 0.14 * u)
        place(rod, "ink", above(0.46), 0.64 * u, 0.25 * u)
        place(rod, tone, above(0.61), 0.58 * u, 0.08 * u)
        break
      case "box":
        place(box, tone, p, 1.25 * u, 1.15 * u, 1.25 * u)
        place(box, "ink", p, 0.21 * u, 1.17 * u, 1.27 * u)
        break
      case "camera": {
        // The optical centre stays on the supplied point. Use incident rays
        // to orient the housing behind the lens.
        const rays = Vector3.Zero()
        for (const { points } of diagram.strokes) {
          if (points.length > 1 && enu(points[0]!).equals(p))
            rays.addInPlace(enu(points[1]!).subtract(p).normalize())
        }
        const forward =
          rays.lengthSquared() > 1e-10 ? rays.normalize() : Vector3.Forward()
        const orientation = along(forward)
        const behind = (d: number) => p.subtract(forward.scale(d * u))
        place(box, tone, behind(0.9), 1.6 * u, 0.87 * u, 1.23 * u, orientation)
        place(
          rod,
          "ink",
          behind(0.25),
          0.97 * u,
          0.55 * u,
          0.97 * u,
          orientation
        )
        place(rod, "ice", p, 0.66 * u, 0.09 * u, 0.66 * u, orientation)
        break
      }
      case "joint":
        place(ball, tone, p, 1.19 * u)
        place(ring, "ink", p, 1.19 * u)
        break
      default:
        place(ball, tone, p, 0.7 * u)
    }
  }

  function reference() {
    grid.scaling.set(radius, 1, radius)
    grid.position.set(center.x, 0, center.z)
    // The axis directions are independent of the camera orbit.
    const origin = grid.position
    for (const axis of [Vector3.Right(), Vector3.Forward()])
      segment(
        origin.subtract(axis.scale(radius)),
        origin.add(axis.scale(1.06 * radius)),
        "axis",
        radius * 0.009,
        true
      )
    // Only draw the vertical axis where the grid crosses the ENU origin.
    if (center.x === 0 && center.z === 0)
      segment(
        Vector3.Zero(),
        new Vector3(0, center.y + radius, 0),
        "axis",
        radius * 0.009,
        true
      )
  }

  return {
    maxBeta: 1.46,
    initialBeta: 0.86,
    focus: () => focus.clone(),
    update(diagram: Diagram) {
      center = enu(diagram.center)
      focus = enu(diagram.focus)
      radius = diagram.radius
      for (const mesh of meshes) mesh.thinInstanceCount = 0
      reference()
      for (const path of diagram.strokes) stroke(path)
      for (const dot of diagram.dots) symbol(dot, diagram)
      place(ball, "amber", focus, radius * 0.092)
      place(ring, "amber", focus, radius * 0.215)
      for (const mesh of meshes) {
        mesh.setEnabled(mesh.thinInstanceCount > 0)
        if (mesh.thinInstanceCount) {
          mesh.thinInstanceBufferUpdated("matrix")
          mesh.thinInstanceBufferUpdated("color")
        }
      }
    },
    aim(aspect: number, zoom: number) {
      // Fit the fixed bounding sphere in the narrower field of view, then
      // approach the amber point on zoom without refitting each new pose.
      const halfAngle = Math.atan(
        Math.tan(camera.fov / 2) * Math.min(1, aspect)
      )
      camera.radius = (1.12 * radius * zoom) / Math.sin(halfAngle)
      camera.minZ = 0.005 * radius
      camera.maxZ = camera.radius + 4 * radius
      const weight = Math.max(0, (Math.min(1, zoom) - 0.14) / 0.86)
      Vector3.LerpToRef(focus, center, weight, camera.target)
    },
  }
}
