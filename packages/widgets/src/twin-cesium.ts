import type {
  Cartesian3,
  PolylineCollection,
  Matrix4,
  Scene,
  PrimitiveCollection,
} from "cesium"
import {
  diagramColors,
  scenePalette,
  subscribeScenePalette,
  type ScenePalette,
} from "./scene-palette"
import type { TwinFrame, TwinView } from "./twin-types"

import { cameraKey, type CameraAction } from "./camera-key"
import { viewCenter } from "./globe-view"
import type {
  Diagram,
  Earth,
  GeoPoint,
  Point,
  SpatialView,
  Tone,
} from "./spatial-types"

declare const Cesium: typeof import("cesium")

// Keep the Natural Earth hues. At 100% use the same night-time intensity
// as the lesson's photos, then allow the full range of the brightness slider.
export function globeBrightness({ bg, brightness }: ScenePalette) {
  const [red, green, blue] = [1, 3, 5].map((i) =>
    Number.parseInt(bg.slice(i, i + 2), 16)
  )
  const dark = 0.2126 * red + 0.7152 * green + 0.0722 * blue < 128
  return brightness * (dark ? 0.8 : 1)
}

// The chassis faces +X. All parts share one rigid transform and draw call.
export function makeRover(recolor: Site["recolor"]) {
  const { Cartesian3: V, Matrix4, PerInstanceColorAppearance } = Cesium
  function box(
    center: Cartesian3,
    size: Cartesian3,
    role: Exclude<keyof ScenePalette, "brightness">
  ) {
    const color = new Cesium.ColorGeometryInstanceAttribute()
    const id = recolor.length
    recolor.push((palette) => {
      const bytes = Cesium.ColorGeometryInstanceAttribute.toValue(
        Cesium.Color.fromCssColorString(palette[role])
      )
      // Cesium releases the source geometries after the first draw.
      if (rover.ready) rover.getGeometryInstanceAttributes(id).color = bytes
      else color.value = bytes
    })
    return new Cesium.GeometryInstance({
      geometry: Cesium.BoxGeometry.fromDimensions({
        dimensions: size,
        vertexFormat: PerInstanceColorAppearance.FLAT_VERTEX_FORMAT,
      }),
      modelMatrix: Matrix4.fromTranslation(center),
      id,
      attributes: { color },
    })
  }
  const rover = new Cesium.Primitive({
    geometryInstances: [
      box(new V(0, 0, 0.65), new V(3.15, 1.78, 0.8), "orange"),
      box(new V(0, 0, 1.16), new V(3.08, 2.38, 0.3), "yellow"),
      box(new V(0.72, 0, 1.35), new V(0.5, 1.55, 0.15), "ink"),
      box(new V(-0.72, 0, 1.58), new V(0.89, 0.89, 0.54), "cyan"),
      ...[-1, 1].flatMap((x) =>
        [-1, 1].map((y) =>
          box(new V(x, y * 1.1, 0.5), new V(1, 0.45, 1), "muted")
        )
      ),
    ],
    appearance: new PerInstanceColorAppearance({
      flat: true,
      translucent: false,
      closed: true,
    }),
    asynchronous: false,
    allowPicking: false,
  })
  return rover
}

function line(
  collection: PolylineCollection,
  positions: Cartesian3[],
  width: number,
  color: string,
  arrow = false
) {
  const { Material, Color } = Cesium
  return collection.add({
    positions,
    width,
    material: Material.fromType(arrow ? "PolylineArrow" : "Color", {
      color: Color.fromCssColorString(color),
    }),
  })
}

function makeLabelStyle(scene: Scene) {
  return {
    font: "bold 14px sans-serif",
    horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
    style: Cesium.LabelStyle.FILL_AND_OUTLINE,
    outlineWidth: 3,
    outlineColor: scene.backgroundColor,
  }
}

interface Site {
  recolor: Array<(palette: ScenePalette) => void>
  yard: PrimitiveCollection
  // The route of a lesson on the real globe, and the point the camera starts above.
  // Without a route the whole Earth shows the mark of the workshop.
  earth: PrimitiveCollection
  home?: GeoPoint
  enu: Matrix4
  scene: Scene
}

// Retain static geometry, the current view pivot and the globe's loaded tiles.
function fixedLine(
  site: Site,
  collection: PolylineCollection,
  positions: Cartesian3[],
  width: number,
  role: Exclude<keyof ScenePalette, "brightness">
) {
  const stroke = line(collection, positions, width, scenePalette()[role])
  site.recolor.push((p) => {
    stroke.material.uniforms.color = Cesium.Color.fromCssColorString(p[role])
  })
}

function fixedLabels(site: Site, collection: import("cesium").LabelCollection) {
  site.recolor.push((p) => {
    for (let i = 0; i < collection.length; i++) {
      const label = collection.get(i)
      label.fillColor = Cesium.Color.fromCssColorString(p.ink)
      label.outlineColor = site.scene.backgroundColor
    }
  })
}

function drawRover(site: Site) {
  const { yard, enu, scene } = site
  const { Cartesian3: V, Matrix4 } = Cesium
  const lines = yard.add(new Cesium.PolylineCollection({ modelMatrix: enu }))
  for (let i = -105; i <= 105; i += 5) {
    const color = i % 10 === 0 ? "line" : "grid"
    fixedLine(
      site,
      lines,
      [new V(i, -85, -0.15), new V(i, 125, -0.15)],
      1,
      color
    )
    fixedLine(
      site,
      lines,
      [new V(-105, 20 + i, -0.15), new V(105, 20 + i, -0.15)],
      1,
      color
    )
  }
  // Keep every sample on the ENU tangent plane instead of draping a geodesic.
  const route = Array.from({ length: 241 }, (_, i) => {
    const a = (i * Math.PI) / 120
    return new V(20 * Math.sin(a), 20 * (1 - Math.cos(a)), 0)
  })
  fixedLine(site, lines, route, 4, "cyan")
  fixedLine(
    site,
    lines,
    [new V(0, 36), new V(0, 20), new V(20, 20)],
    2,
    "muted"
  )
  fixedLine(site, lines, [new V(-1, 34), new V(0, 36), new V(1, 34)], 2, "blue")
  fixedLine(
    site,
    lines,
    [new V(14, 21), new V(16, 20), new V(14, 19)],
    2,
    "blue"
  )
  const points = yard.add(
    new Cesium.PointPrimitiveCollection({ modelMatrix: enu })
  )
  points.add({ position: new V(0, 0, 0), pixelSize: 10 })
  points.add({ position: new V(0, 20, 0), pixelSize: 7 })
  site.recolor.push((p) => {
    points.get(0).color = points.get(1).color = Cesium.Color.fromCssColorString(
      p.ink
    )
  })
  const labelStyle = makeLabelStyle(scene)
  const labels = yard.add(new Cesium.LabelCollection({ modelMatrix: enu }))
  fixedLabels(site, labels)
  labels.add({ ...labelStyle, text: "N", position: new V(-4, 34) })
  labels.add({ ...labelStyle, text: "E", position: new V(15, 15.5) })
  labels.add({ ...labelStyle, text: "20 m", position: new V(9, 22) })
  labels.add({ ...labelStyle, text: "출발", position: new V(0, -4) })
  labels.add({ ...labelStyle, text: "10초", position: new V(26.5, 20) })
  labels.add({ ...labelStyle, text: "20초", position: new V(0, 45) })
  labels.add({ ...labelStyle, text: "30초", position: new V(-26.5, 20) })
  const rover = yard.add(makeRover(site.recolor))
  const arrow = yard.add(new Cesium.PolylineCollection())
  const tip = new V(7, 0, 1)
  fixedLine(site, arrow, [new V(2, 0, 1), tip], 3, "orange")
  fixedLine(
    site,
    arrow,
    [new V(5, 1.5, 1), tip, new V(5, -1.5, 1)],
    3,
    "orange"
  )
  function update({ east, north, yaw }: TwinFrame) {
    const local = Matrix4.fromRotationTranslation(
      Cesium.Matrix3.fromRotationZ(yaw),
      new V(east, north, 0)
    )
    rover.modelMatrix = Matrix4.multiply(enu, local, new Matrix4())
    arrow.modelMatrix = rover.modelMatrix
    if (yard.show) scene.requestRender()
  }

  return update
}

export function createView(
  host: HTMLDivElement,
  frame: TwinFrame,
  assetBase: string
): TwinView {
  return createSite(host, frame, assetBase, [0, 20, 0], 28, drawRover)
}

// Straight pieces between neighbouring points would cut through the ground.
const LIFT = 3e4

function drawRoute({ earth, scene }: Site) {
  const { Cartesian3: V, Color, Material } = Cesium
  const lines = earth.add(new Cesium.PolylineCollection())
  const points = earth.add(new Cesium.PointPrimitiveCollection())
  const labels = earth.add(new Cesium.LabelCollection())
  // The globe would cut a name at its edge in half. Show the whole name while its
  // point is on the near side, and none of it behind the globe.
  scene.preRender.addEventListener(() => {
    if (!earth.show) return
    const occluder = new Cesium.EllipsoidalOccluder(
      Cesium.Ellipsoid.WGS84,
      scene.camera.positionWC
    )
    for (let i = 0; i < labels.length; i++) {
      const label = labels.get(i)
      label.show = occluder.isPointVisible(label.position)
    }
  })
  return function draw(route: Earth) {
    const p = scenePalette()
    const palette = diagramColors(p)
    const style = {
      ...makeLabelStyle(scene),
      fillColor: Color.fromCssColorString(p.ink),
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    }
    lines.removeAll()
    points.removeAll()
    labels.removeAll()
    for (const { path, tone, dashed } of route.lines) {
      const color = Color.fromCssColorString(palette[tone])
      lines.add({
        positions: path.map(([lon, lat]) => V.fromDegrees(lon, lat, LIFT)),
        width: dashed ? 3 : 6,
        material: dashed
          ? Material.fromType("PolylineDash", { color, dashLength: 14 })
          : Material.fromType("PolylineOutline", {
              color,
              outlineWidth: 2,
              outlineColor: scene.backgroundColor,
            }),
      })
    }
    for (const { at, name, tone, below } of route.places) {
      const position = V.fromDegrees(...at, LIFT)
      points.add({
        position,
        pixelSize: 11,
        color: Color.fromCssColorString(palette[tone]),
        outlineWidth: 3,
        outlineColor: scene.backgroundColor,
      })
      labels.add({
        ...style,
        text: name,
        position,
        verticalOrigin: below
          ? Cesium.VerticalOrigin.TOP
          : Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(0, below ? 11 : -11),
      })
    }
  }
}

function drawLesson(site: Site, { center: [e, n], radius }: Diagram) {
  const { yard, earth, enu, scene } = site
  const { Cartesian3: V, Color } = Cesium
  const showRoute = drawRoute(site)
  const grid = yard.add(new Cesium.PolylineCollection({ modelMatrix: enu }))
  const step = radius / 4
  const span = 4 * radius
  // Keep the reference grid just below the tangent plane. At exactly zero
  // height it would obscure parts of horizontal links as the camera turns.
  const h = -radius * 0.01
  for (let i = -16; i <= 16; i++) {
    const color = i % 4 === 0 ? "line" : "grid"
    const x = e + i * step,
      y = n + i * step
    fixedLine(
      site,
      grid,
      [new V(x, n - span, h), new V(x, n + span, h)],
      1,
      color
    )
    fixedLine(
      site,
      grid,
      [new V(e - span, y, h), new V(e + span, y, h)],
      1,
      color
    )
  }
  const labels = yard.add(new Cesium.LabelCollection({ modelMatrix: enu }))
  fixedLabels(site, labels)
  const style = makeLabelStyle(scene)
  labels.add({ ...style, text: "N", position: new V(e, n + radius * 1.05) })
  labels.add({ ...style, text: "E", position: new V(e + radius * 1.04, n) })
  const lines = yard.add(new Cesium.PolylineCollection({ modelMatrix: enu }))
  const points = yard.add(
    new Cesium.PointPrimitiveCollection({ modelMatrix: enu })
  )
  let palette = diagramColors(scenePalette())
  site.recolor.push((p) => {
    palette = diagramColors(p)
  })
  function mark(at: Point, tone: Tone, size: number) {
    points.add({
      position: new V(...at),
      pixelSize: size,
      color: Color.fromCssColorString(palette[tone]),
      outlineWidth: 2,
      outlineColor: scene.backgroundColor,
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    })
  }
  // Several touch events may arrive between frames. Draw only the latest
  // position, deferring work while the globe hides the local experiment.
  let pending: Diagram | undefined
  let route: Earth | undefined
  scene.preUpdate.addEventListener(() => {
    if (earth.show && route) {
      showRoute(route)
      route = undefined
    }
    if (!yard.show || !pending) return
    const { strokes, dots, focus } = pending
    pending = undefined
    lines.removeAll()
    points.removeAll()
    for (const { points: path, tone, kind } of strokes) {
      // A zero-length sightline, for example, has no direction.
      const positions: Cartesian3[] = []
      for (const pt of path) {
        const v = new V(...pt)
        if (
          !positions.length ||
          V.distance(v, positions[positions.length - 1]!) > 1e-8
        )
          positions.push(v)
      }
      if (positions.length < 2) continue
      line(
        lines,
        positions,
        kind === "link" ? 6 : kind === "arrow" ? 10 : 2.5,
        palette[tone],
        kind === "arrow"
      )
    }
    for (const { at, tone, kind } of dots)
      mark(at, tone, kind === "point" ? 8 : 11)
    mark(focus, "amber", 15)
  })
  return function update(diagram: Diagram) {
    pending = diagram
    route = diagram.earth
    site.home = route && viewCenter(route)
    if (yard.show || route) scene.requestRender()
  }
}
export function createLessonView(
  host: HTMLDivElement,
  frame: Diagram,
  assetBase: string
): SpatialView {
  return createSite(
    host,
    frame,
    assetBase,
    frame.center,
    frame.radius * 1.15,
    (site) => drawLesson(site, frame)
  )
}

function createSite<F extends Diagram | TwinFrame>(
  host: HTMLDivElement,
  frame: F,
  assetBase: string,
  focus: Point,
  radius: number,
  draw: (site: Site) => (value: F) => void
) {
  const { Cartesian3: V, Matrix4, Color } = Cesium
  const widget = new Cesium.CesiumWidget(host, {
    baseLayer: false,
    skyBox: false,
    skyAtmosphere: false,
    scene3DOnly: true,
    requestRenderMode: true,
    maximumRenderTimeChange: Infinity,
    targetFrameRate: 30,
    showRenderLoopErrors: false,
  })
  let unsubscribe: (() => void) | undefined
  try {
    const { scene } = widget
    const { camera, screenSpaceCameraController: controls } = scene
    camera.constrainedAxis = V.UNIT_Z
    controls.inertiaSpin = 0.4
    controls.inertiaZoom = 0.4
    const origin = V.fromDegrees(127, 37, 0)
    const enu = Cesium.Transforms.eastNorthUpToFixedFrame(origin)
    let pivot = new V(...focus)
    function aim(point: Cartesian3, offset: Cartesian3) {
      pivot = point
      camera.lookAtTransform(
        Matrix4.multiplyByTranslation(enu, pivot, new Matrix4()),
        offset
      )
    }
    const yard = scene.primitives.add(new Cesium.PrimitiveCollection())
    const earth = scene.primitives.add(new Cesium.PrimitiveCollection())
    const site: Site = { yard, earth, enu, scene, recolor: [] }
    // In the local frame Cesium orbits freely, even through the ground plane.
    scene.postUpdate.addEventListener(() => {
      if (!yard.show) return
      const { x, y, z } = camera.position
      const tilt = Math.atan2(Math.hypot(x, y), z)
      if (tilt > 1.05) camera.rotateUp(1.05 - tilt)
    })
    const render = draw(site)
    let latest = frame
    function update(next: F) {
      latest = next
      render(next)
    }
    const labelStyle = makeLabelStyle(scene)
    const marker = scene.primitives.add(new Cesium.PointPrimitiveCollection())
    marker.add({
      position: origin,
      pixelSize: 13,
      outlineWidth: 3,
      outlineColor: scene.backgroundColor,
    })
    const coords = scene.primitives.add(new Cesium.LabelCollection())
    coords.add({
      ...labelStyle,
      text: "37° N · 127° E",
      position: origin,
      pixelOffset: new Cesium.Cartesian2(0, -21),
    })
    function setGlobe(show: boolean) {
      if (show && !widget.imageryLayers.length) {
        widget.imageryLayers.addImageryProvider(
          new Cesium.UrlTemplateImageryProvider({
            url:
              assetBase +
              "cesium/Assets/Textures/NaturalEarthII/{z}/{x}/{reverseY}.jpg",
            tilingScheme: new Cesium.GeographicTilingScheme(),
            maximumLevel: 2,
            credit: "Natural Earth",
          })
        )
        widget.imageryLayers.get(0).brightness = globeBrightness(scenePalette())
      }
      const { home } = site
      yard.show = !show
      earth.show = scene.globe.show = show
      marker.show = coords.show = show && !home
      controls.minimumZoomDistance = show ? 1e6 : radius * 0.4
      controls.maximumZoomDistance = show ? 9e7 : radius * 8
      camera.frustum.near = show ? 1 : Math.min(1, radius / 100)
      widget.resize()
      const ratio = host.clientWidth / Math.max(1, host.clientHeight) || 1
      // A 60 degree field of view spans the longer side of the canvas.
      const fit = Math.hypot(1, Math.sqrt(3) * Math.max(ratio, 1 / ratio))
      if (show) {
        camera.lookAtTransform(Matrix4.IDENTITY)
        // The names of places at the edge of the globe need more room beside it.
        const range = fit * (home ? 1.28 : 1.08)
        const height = (range - 1) * Cesium.Ellipsoid.WGS84.maximumRadius
        const [lon, lat] = home ?? [127, 37]
        camera.setView({ destination: V.fromDegrees(lon, lat, height) })
      } else {
        const range = radius * fit
        aim(new V(...focus), new V(0, -range / 2, range * Math.sqrt(0.75)))
      }
      scene.requestRender()
    }
    function repaint() {
      const p = scenePalette()
      scene.backgroundColor = Color.fromCssColorString(p.bg)
      for (const apply of site.recolor) apply(p)
      marker.get(0).color = Color.fromCssColorString(p.orange)
      marker.get(0).outlineColor = scene.backgroundColor
      if (widget.imageryLayers.length)
        widget.imageryLayers.get(0).brightness = globeBrightness(p)
      update(latest)
      scene.requestRender()
    }
    fixedLabels(site, coords)
    unsubscribe = subscribeScenePalette(repaint)
    repaint()
    setGlobe(false)
    function command(action: CameraAction) {
      if (action === "reset") return setGlobe(false)
      const globe = scene.globe.show
      const height = camera.positionCartographic.height
      const range = globe ? height : V.magnitude(camera.position)
      if (action === "in" || action === "out") {
        const next = Cesium.Math.clamp(
          range * (action === "in" ? 0.8 : 1.25),
          controls.minimumZoomDistance,
          controls.maximumZoomDistance
        )
        camera.zoomIn(range - next)
      } else if (action === "focus") {
        if (globe) {
          const place =
            "earth" in latest
              ? latest.earth?.places.find((p) => p.tone === "amber")
              : undefined
          const [lon, lat] = place?.at ?? [127, 37]
          camera.setView({ destination: V.fromDegrees(lon, lat, height) })
        } else {
          const point =
            "focus" in latest
              ? new V(...latest.focus)
              : new V(latest.east, latest.north, 0.86)
          aim(point, V.clone(camera.position))
        }
      } else {
        const horizontal = action === "left" || action === "right"
        const sign = action === "left" || action === "down" ? -1 : 1
        if (globe) {
          // Rotate about the globe instead of translating the eye off Earth.
          const angle =
            sign *
            Math.min(
              0.24,
              (0.14 * height) / Cesium.Ellipsoid.WGS84.maximumRadius
            )
          camera.rotate(
            horizontal ? camera.up : camera.right,
            horizontal ? -angle : angle
          )
        } else {
          // In workshop mode all four vectors are in the same local ENU axes.
          const axis = horizontal ? camera.right : camera.up
          const shift = V.multiplyByScalar(axis, sign * range * 0.1, new V())
          aim(V.add(pivot, shift, new V()), V.clone(camera.position))
        }
      }
      scene.requestRender()
    }
    const canvas = scene.canvas
    canvas.tabIndex = 0
    canvas.setAttribute(
      "aria-label",
      "CesiumJS. Shift와 방향키로 중심을 옮기고 +와 -로 확대하거나 축소합니다. Home으로 시점을 복원합니다."
    )
    function keydown(event: KeyboardEvent) {
      const action = cameraKey(event)
      if (!action) return
      event.preventDefault()
      // The keyboard shortcut restores the current view without changing the mode selector.
      if (action === "reset") setGlobe(scene.globe.show)
      else command(action)
    }
    canvas.addEventListener("keydown", keydown)
    const observer = new ResizeObserver(() => setGlobe(scene.globe.show))
    observer.observe(host)
    return {
      update,
      command,
      setGlobe,
      onRenderError(handler: () => void) {
        scene.renderError.addEventListener(handler)
      },
      dispose() {
        canvas.removeEventListener("keydown", keydown)
        observer.disconnect()
        unsubscribe?.()
        widget.destroy()
      },
    }
  } catch (error) {
    unsubscribe?.()
    widget.destroy()
    throw error
  }
}
