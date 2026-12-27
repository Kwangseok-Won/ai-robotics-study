import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera"
import { Engine } from "@babylonjs/core/Engines/engine"
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight"
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight"
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial"
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture"
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color"
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector"
import { CreateBoxVertexData } from "@babylonjs/core/Meshes/Builders/boxBuilder.pure"
import { CreateCylinderVertexData } from "@babylonjs/core/Meshes/Builders/cylinderBuilder.pure"
import { CreateGround } from "@babylonjs/core/Meshes/Builders/groundBuilder.pure"
import { Mesh } from "@babylonjs/core/Meshes/mesh"
import type { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData"
import { Scene } from "@babylonjs/core/scene"
import { cameraKey, type CameraAction } from "./camera-key"
import { buildCostSurface } from "./osqp-surface-babylon"
import type { SurfaceFrame } from "./osqp-surface-model"
import {
  scenePalette,
  subscribeScenePalette,
  type ScenePalette,
} from "./scene-palette"
import { buildDiagram } from "./spatial-babylon"
import type { Diagram, SpatialView } from "./spatial-types"
import type { TwinFrame, TwinView } from "./twin-types"

const pi = Math.PI
const radius = 20
const axleHeight = 0.53
const ink = "#193047"
const amber = "#ffad13"
const teal = "#007f80"
const white = "#f9fdff"

// Bake the markings and stationary shadows into a single mipmapped ground
// texture. The plan is in metres, with north at the top and the circle at (0, 0).
function makeYardTexture(scene: Scene) {
  const span = 90
  const size = Math.min(scene.getEngine().getCaps().maxTextureSize, 2048)
  const texture = new DynamicTexture("Concrete", size, scene, true)
  const c = texture.getContext() as CanvasRenderingContext2D
  const ground = CreateGround("Yard", { width: span, height: span }, scene)
  ground.position.z = radius
  const floor = new StandardMaterial("Pavement", scene)
  // The texture already includes the brightness of the selected palette.
  floor.disableLighting = true
  floor.diffuseColor = Color3.Black()
  floor.emissiveTexture = texture
  ground.material = floor
  c.translate(size / 2, size / 2)
  c.scale(size / span, size / span)
  return { c, texture }
}

export function paintYard(c: CanvasRenderingContext2D, palette: ScenePalette) {
  const span = 90
  const { ink, cyan: teal } = palette
  c.save()
  c.fillStyle = palette.panel
  c.fillRect(-45, -45, span, span)
  c.fillStyle = palette.grid
  for (let i = -45; i <= 45; i += 5) {
    c.fillRect(i, -45, 0.065, span)
    c.fillRect(-45, i, span, 0.065)
  }
  c.fillStyle = palette.line
  c.fillRect(-45, 29, span, 9)
  c.fillStyle = palette.bg
  for (let i = -45; i < 45; i += 5) c.fillRect(i, 33.4, 2.6, 0.2)
  for (let i = -4; i <= 4; i++) c.fillRect(i * 0.94, 29, 0.5, 9)
  // Painted loading bays and keep-clear stripes by the roll-up doors.
  c.fillStyle = palette.muted
  for (let i = -4; i <= 2; i++) c.fillRect(i * 5, -36, 0.16, 12)
  for (const x of [-26, 26]) {
    c.strokeStyle = palette.muted
    c.lineWidth = 0.15
    c.strokeRect(x - 2, -18, 4, 36)
    for (let i = -17; i < 18; i++) {
      c.beginPath()
      c.moveTo(x - 2, i)
      c.lineTo(x + 2, i + 1)
      c.stroke()
    }
  }
  function ring(r: number, width: number, color: string) {
    c.beginPath()
    c.arc(0, 0, r, 0, 2 * pi)
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke()
  }
  ring(radius, 6.6, palette.muted)
  ring(radius, 6, palette.grid)
  ring(radius - 2.65, 0.15, ink)
  ring(radius + 2.65, 0.15, ink)
  ring(radius, 0.88, palette.bg)
  ring(radius, 0.59, teal)
  ring(10, 0.1, palette.grid)
  c.save()
  for (let i = 0; i < 40; i++) {
    c.fillStyle = i % 5 === 0 ? ink : palette.muted
    c.fillRect(-0.075, -10, 0.15, i % 5 === 0 ? 1.2 : 0.55)
    if (i % 5 === 0) {
      c.beginPath()
      c.moveTo(0.8, -radius - 1.15)
      c.lineTo(-0.95, -radius)
      c.lineTo(0.8, -radius + 1.15)
      c.strokeStyle = ink
      c.lineWidth = 0.48
      c.stroke()
    }
    c.rotate(pi / 20)
  }
  c.restore()
  c.fillStyle = ink
  c.fillRect(-0.18, radius - 2.7, 0.36, 5.4)
  c.font = "bold 2.7px sans-serif"
  c.textAlign = "center"
  c.textBaseline = "middle"
  c.fillStyle = ink
  c.fillText("E", 7, 0)
  c.fillText("S", 0, 7)
  c.fillText("W", -7, 0)
  c.fillStyle = teal
  c.fillText("N", 0, -7)
  for (const color of [teal, palette.line]) {
    c.beginPath()
    c.moveTo(0, -5)
    c.lineTo(1.5, 0)
    c.lineTo(-1.5, 0)
    c.fillStyle = color
    c.fill()
    c.rotate(pi)
  }
  ring(0.58, 0.32, palette.bg)
  c.restore()
}

function buildYard(scene: Scene, camera: ArcRotateCamera) {
  camera.minZ = 0.2
  camera.maxZ = 230
  const { c, texture } = makeYardTexture(scene)
  const shadows = new Path2D()
  // Vertex colours let the yard, the chassis and each moving axle render
  // in one draw call apiece, even with the small details and tyre treads.
  const paint = new StandardMaterial("Paint", scene)
  paint.specularColor = new Color3(0.1, 0.1, 0.1)
  const parts: VertexData[] = []
  function box(
    color: string,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    depth: number,
    yaw = 0,
    roll = 0
  ) {
    const faceColors = Array(6).fill(Color4.FromHexString(color + "ff"))
    const part = CreateBoxVertexData({ width, height, depth, faceColors })
    const transform = Matrix.RotationYawPitchRoll(yaw, 0, roll)
    parts.push(part.transform(transform.setTranslationFromFloats(x, y, z)))
  }
  function drum(
    color: string,
    x: number,
    y: number,
    z: number,
    diameter: number,
    height: number,
    axle = false
  ) {
    const faceColors = Array(3).fill(Color4.FromHexString(color + "ff"))
    const part = CreateCylinderVertexData({ diameter, height, faceColors })
    const transform = Matrix.RotationX(axle ? pi / 2 : 0)
    parts.push(part.transform(transform.setTranslationFromFloats(x, y, z)))
  }
  function assemble(name: string) {
    const mesh = new Mesh(name, scene)
    parts.shift()!.merge(parts).applyToMesh(mesh)
    parts.length = 0
    mesh.material = paint
    return mesh
  }

  function shadow(x: number, z: number, w: number, d: number, h: number) {
    const left = x - w / 2
    const top = radius - z - d / 2
    const dx = h * 0.55,
      dy = -h * 0.4
    shadows.moveTo(left, top + d)
    shadows.lineTo(left, top)
    shadows.lineTo(left + dx, top + dy)
    shadows.lineTo(left + w + dx, top + dy)
    shadows.lineTo(left + w + dx, top + d + dy)
    shadows.lineTo(left + w, top + d)
    shadows.closePath()
  }
  // Keep the building outside the closest orbit's sightline to the rover.
  const dock = 50.5
  shadow(-5, dock + 5, 31, 10, 5)
  box("#9eb4c5", -5, 2.5, dock + 5, 31, 5, 10)
  box("#f1f5f6", -5, 5, dock + 5, 31.6, 0.4, 10.6)
  box(teal, -5, 4.35, dock, 31, 0.65, 0.3)
  for (let x = -17.5; x < 10; x += 5) {
    box("#7292a6", x, 5.2, dock + 5, 1.5, 0.2, 7)
    box(ink, x, 1.75, dock, 3.7, 3.5, 0.38)
    box("#e2ecef", x, 1.58, dock - 0.2, 3.15, 3.16, 0.2)
    for (const side of [-1, 1])
      drum(amber, x + side * 2, 0.52, dock - 1, 0.26, 1.04)
  }
  for (const side of [-1, 1]) {
    const x = side * 31
    for (const z of [9, 18, 27]) {
      const color = z === 18 ? "#397a93" : "#548e8a"
      shadow(x, z, 3.5, 8, 3)
      box(color, x, 1.45, z, 3.5, 2.9, 8)
      for (let i = -3.5; i <= 3.5; i += 0.7) {
        box("#76aeb8", x, 1.5, z + i, 3.65, 3, 0.2)
      }
    }
    for (const z of [2, 35, 38]) {
      for (const offset of [0, 3]) {
        const px = side * (21 + offset)
        const h = offset ? 2.6 : 1.6
        shadow(px, z, 2.6, 2.6, h)
        box("#a2734e", px, 0.14, z, 2.7, 0.28, 2.7)
        box("#edbe83", px, (h + 0.28) / 2, z, 2.5, h - 0.28, 2.5)
        for (const s of [-0.65, 0.65])
          box("#936948", px + s, h / 2, z, 0.14, h + 0.06, 2.56)
      }
    }
  }
  assemble("Loading docks").freezeWorldMatrix()

  box(ink, 0, 0.55, 0, 3.15, 0.55, 1.66)
  box(amber, 0, 1.02, 0, 3.08, 0.58, 1.78)
  box(ink, 1.55, 1.03, 0, 0.11, 0.35, 1.64)
  box("#e88a0d", -0.72, 1.32, 0, 1.17, 0.06, 1.56)
  for (let i = -3; i <= 3; i++) box(ink, -1.4, 1.32, 0.15 * i, 0.12, 0.03, 0.06)
  for (const s of [-1, 1]) {
    box(white, 1.62, 1.04, s * 0.52, 0.08, 0.18, 0.42)
    box("#f14d27", -1.55, 1.04, s * 0.55, 0.08, 0.25, 0.46)
    box(ink, 0, 0.95, s * 0.91, 1.05, 0.34, 0.08)
    box(amber, 0, 1.18, s * 1.03, 2.95, 0.12, 0.41)
    box(ink, 0.72, 1.327, s * 0.25, 0.86, 0.028, 0.27, (s * pi) / 4)
    box(ink, 0, 1.25, s * 1.05, 1.55, 0.03, 0.13)
    box(white, 1.16, 1.25, s * 1.05, 0.42, 0.03, 0.13)
    box("#f14d27", -1.16, 1.25, s * 1.05, 0.42, 0.03, 0.13)
  }
  // Roof lidar, protective band, and a forward stereo camera.
  drum(ink, -0.72, 1.48, 0, 0.89, 0.33)
  drum("#47dbe2", -0.72, 1.67, 0, 0.79, 0.14)
  drum(white, -0.72, 1.8, 0, 0.89, 0.13)
  drum("#a5bdc8", -0.72, 1.87, 0, 0.46, 0.02)
  drum(ink, -0.72, 1.89, 0, 0.27, 0.03)
  for (const z of [-0.15, 0.15]) box("#47dbe2", 1.62, 1.05, z, 0.09, 0.14, 0.14)
  const rover = assemble("Inspection rover")
  drum(ink, 0, 0.018, 0, 1, 0.01)
  const contact = assemble("Contact shadow")
  contact.scaling.set(3.9, 1, 2.8)
  contact.parent = rover
  const shade = new StandardMaterial("Shade", scene)
  shade.alpha = 0.36
  contact.material = shade

  for (const s of [-1, 1]) {
    const z = s * 1.04
    drum("#101e30", 0, 0, z, 1, 0.45, true)
    drum("#60778b", 0, 0, z + s * 0.23, 0.64, 0.05, true)
    drum(ink, 0, 0, z + s * 0.26, 0.46, 0.06, true)
    drum(amber, 0, 0, z + s * 0.3, 0.21, 0.04, true)
    for (let i = 0; i < 16; i++) {
      const angle = (i * pi) / 8
      box(
        "#253849",
        0.5 * Math.cos(angle),
        0.5 * Math.sin(angle),
        z,
        0.06,
        0.11,
        0.47,
        0,
        angle
      )
    }
  }
  const front = assemble("Front wheels")
  const rear = front.clone("Rear wheels")
  front.parent = rear.parent = rover
  front.position.set(1, axleHeight, 0)
  rear.position.set(-1, axleHeight, 0)
  return {
    maxBeta: 1.04,
    initialBeta: 0.7,
    focus: () => new Vector3(rover.position.x, 0.86, rover.position.z),
    setPalette(palette: ScenePalette) {
      paintYard(c, palette)
      c.fillStyle = "rgba(0,0,0,0.19)"
      c.fill(shadows)
      texture.update()
    },
    update(next: TwinFrame) {
      // Babylon is left-handed here. +X points east, +Z north and +Y up.
      rover.position.set(next.east, 0, next.north)
      rover.rotation.y = -next.yaw
      front.rotation.z = rear.rotation.z = (-pi * next.time) / axleHeight
    },
    aim(aspect: number, zoom: number) {
      const overview = Math.max(51.5, 60 * Math.cos(camera.beta), 60 / aspect)
      camera.radius = overview * zoom
      // At full scale, compensate for perspective on the near edge of the
      // circle. As the user zooms in, follow the rover instead of empty yard.
      const wide = Math.max(0, (Math.min(1, zoom) - 0.14) / 0.86) ** 2
      const offset =
        wide * ((0.8 * radius ** 2) / overview) * Math.sin(camera.beta)
      camera.target.set(
        rover.position.x * (1 - wide) + offset * Math.cos(camera.alpha),
        0.86 * (1 - wide),
        radius * wide +
          rover.position.z * (1 - wide) +
          offset * Math.sin(camera.alpha)
      )
    },
  }
}

export function createView(
  host: HTMLDivElement,
  frame: TwinFrame,
  _assetBase: string
): TwinView {
  return mountViewer(host, frame, buildYard)
}

export function createLessonView(
  host: HTMLDivElement,
  snapshot: Diagram,
  _assetBase: string
): SpatialView {
  return mountViewer(host, snapshot, buildDiagram)
}

export function createCostView(
  host: HTMLDivElement,
  initial: SurfaceFrame,
  labels: HTMLElement
) {
  return mountViewer(host, initial, (scene, camera) =>
    buildCostSurface(scene, camera, labels)
  )
}

interface Subject<T> {
  maxBeta: number
  initialBeta: number
  minZoom?: number
  setPalette(palette: ScenePalette): void
  focus(): Vector3
  update(value: T): void
  aim(aspect: number, zoom: number): void
}

// All views share the engine lifecycle and input handling. Each subject owns
// its geometry and camera framing in its own physical coordinate range.
function mountViewer<T>(
  host: HTMLDivElement,
  initial: T,
  build: (scene: Scene, camera: ArcRotateCamera) => Subject<T>
) {
  const canvas = document.createElement("canvas")
  canvas.tabIndex = 0
  canvas.setAttribute(
    "aria-label",
    "Babylon.js Scene. 방향키로 회전하며 Shift와 방향키로 회전 중심을 옮깁니다. +와 -로 확대하거나 축소합니다. Home으로 시점을 되돌립니다."
  )
  Object.assign(canvas.style, {
    display: "block",
    width: "100%",
    height: "100%",
    touchAction: "none",
    cursor: "grab",
  })
  const engine = new Engine(canvas, true, {
    stencil: false,
    audioEngine: false,
    loseContextOnDispose: true,
  })
  const events = new AbortController()
  let observer: ResizeObserver | undefined
  let raf = 0
  function dispose() {
    events.abort()
    observer?.disconnect()
    cancelAnimationFrame(raf)
    engine.dispose()
    canvas.remove()
  }
  try {
    host.append(canvas)
    const scene = new Scene(engine)
    // The pointer handlers below also handle pinch. Disable duplicate mesh picking.
    scene.detachControl()
    const camera = new ArcRotateCamera("Orbit", 0, 1, 50, Vector3.Zero(), scene)
    const sky = new HemisphericLight("Sky", Vector3.Up(), scene)
    sky.specular = Color3.Black()
    sky.groundColor = new Color3(0.53, 0.59, 0.69)
    const sun = new DirectionalLight("Sun", new Vector3(0.55, -1, 0.4), scene)
    const subject = build(scene, camera)
    const { signal } = events
    let latest = initial
    let aspect = 1
    let zoom = 1
    // Keep the subject's automatic framing until the learner chooses a pivot.
    // A manual pivot stays in world space across changes of angle, zoom and pose.
    let pivot: Vector3 | undefined
    let ready = false
    function draw() {
      if (raf || !ready || signal.aborted) return
      raf = requestAnimationFrame(() => {
        raf = 0
        subject.aim(aspect, zoom)
        if (pivot) camera.target.copyFrom(pivot)
        scene.render()
      })
    }
    function resize() {
      if (!host.clientWidth || !host.clientHeight) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      engine.setSize(
        Math.round(host.clientWidth * dpr),
        Math.round(host.clientHeight * dpr)
      )
      aspect = host.clientWidth / host.clientHeight
      draw()
    }
    function update(next: T) {
      if (signal.aborted) return
      latest = next
      subject.update(latest)
      draw()
    }
    function reset() {
      camera.alpha = -pi / 2 + 0.37
      camera.beta = subject.initialBeta
      zoom = 1
      pivot = undefined
      draw()
    }
    function orbit(dx: number, dy: number, scale = 1) {
      camera.alpha -= dx
      camera.beta = Math.max(0.1, Math.min(subject.maxBeta, camera.beta - dy))
      zoom = Math.max(subject.minZoom ?? 0.14, Math.min(1.25, zoom * scale))
      draw()
    }
    function command(action: CameraAction) {
      if (action === "reset") return reset()
      if (action === "in" || action === "out")
        return orbit(0, 0, action === "in" ? 0.8 : 1.25)
      if (action === "focus") {
        pivot = subject.focus()
      } else {
        // Use the camera's screen axes, so "right" still means screen right after a turn.
        subject.aim(aspect, zoom)
        pivot ??= camera.target.clone()
        const horizontal = action === "left" || action === "right"
        const sign = action === "left" || action === "down" ? -1 : 1
        const step =
          0.24 * camera.radius * Math.tan(camera.fov / 2) * Math.min(1, aspect)
        const axis = camera.getDirection(
          horizontal ? Vector3.Right() : Vector3.Up()
        )
        pivot.addInPlace(axis.scale(sign * step))
      }
      draw()
    }
    // Explicit input events keep the viewer idle when playback is paused.
    const pointers = new Map<number, PointerEvent>()
    canvas.addEventListener(
      "pointerdown",
      (e) => {
        canvas.setPointerCapture(e.pointerId)
        pointers.set(e.pointerId, e)
        canvas.style.cursor = "grabbing"
      },
      { signal }
    )
    canvas.addEventListener(
      "pointermove",
      (e) => {
        const last = pointers.get(e.pointerId)
        if (!last) return
        pointers.set(e.pointerId, e)
        const other = [...pointers.values()].find(
          (p) => p.pointerId !== e.pointerId
        )
        if (other) {
          const distance = (p: PointerEvent) =>
            Math.max(
              4,
              Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY)
            )
          orbit(0, 0, distance(last) / distance(e))
        } else {
          orbit(
            (e.clientX - last.clientX) / 155,
            (e.clientY - last.clientY) / 180
          )
        }
      },
      { signal }
    )
    canvas.addEventListener(
      "lostpointercapture",
      (e) => {
        pointers.delete(e.pointerId)
        if (!pointers.size) canvas.style.cursor = "grab"
      },
      { signal }
    )
    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault()
        const delta = e.deltaMode === 0 ? e.deltaY : e.deltaY * 20
        orbit(0, 0, Math.exp(Math.max(-0.4, Math.min(0.4, delta * 0.002))))
      },
      { passive: false, signal }
    )
    canvas.addEventListener(
      "keydown",
      (e) => {
        if (e.altKey || e.metaKey || e.ctrlKey) return
        const action = cameraKey(e)
        if (action) {
          command(action)
          e.preventDefault()
          return
        }
        switch (e.key) {
          case "ArrowLeft":
            orbit(-0.15, 0)
            break
          case "ArrowRight":
            orbit(0.15, 0)
            break
          case "ArrowUp":
            orbit(0, 0.1)
            break
          case "ArrowDown":
            orbit(0, -0.1)
            break
          default:
            return
        }
        e.preventDefault()
      },
      { signal }
    )
    observer = new ResizeObserver(resize)
    observer.observe(host)
    resize()
    reset()
    // Repaint an idle scene without reconstructing its camera or engine.
    function repaint() {
      const palette = scenePalette()
      scene.clearColor = Color4.FromHexString(palette.bg + "ff")
      // Keep pigments recognizable even at 140%. Diffuse light peaks at
      // 0.96, leaving room for the sun's specular highlight (at most 0.032).
      const light = 0.65 + 0.25 * palette.brightness
      sky.intensity = 0.64 * light
      sun.intensity = 0.32 * light
      subject.setPalette(palette)
      update(latest)
    }
    const unsubscribe = subscribeScenePalette(repaint)
    signal.addEventListener("abort", unsubscribe, { once: true })
    repaint()
    function prepare() {
      scene.executeWhenReady(() => {
        ready = true
        draw()
      })
    }
    engine.onContextLostObservable.add(() => {
      ready = false
      cancelAnimationFrame(raf)
      raf = 0
    })
    engine.onContextRestoredObservable.add(() => {
      // Refill GPU instance buffers before drawing the restored frame.
      subject.update(latest)
      prepare()
    })
    prepare()
    return { update, command, dispose }
  } catch (error) {
    dispose()
    throw error
  }
}
