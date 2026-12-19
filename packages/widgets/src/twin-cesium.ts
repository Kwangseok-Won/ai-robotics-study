import type { Cartesian3, PolylineCollection } from "cesium"
import type { TwinFrame, TwinView } from "./twin-types"

declare const Cesium: typeof import("cesium")

// The chassis faces +X. All parts share one rigid transform and draw call.
function makeRover() {
  const { Cartesian3: V, Matrix4, PerInstanceColorAppearance } = Cesium
  function box(center: Cartesian3, size: Cartesian3, color: string) {
    return new Cesium.GeometryInstance({
      geometry: Cesium.BoxGeometry.fromDimensions({
        dimensions: size,
        vertexFormat: PerInstanceColorAppearance.FLAT_VERTEX_FORMAT,
      }),
      modelMatrix: Matrix4.fromTranslation(center),
      attributes: {
        color: Cesium.ColorGeometryInstanceAttribute.fromColor(
          Cesium.Color.fromCssColorString(color)
        ),
      },
    })
  }
  return new Cesium.Primitive({
    geometryInstances: [
      box(new V(0, 0, 0.65), new V(3.15, 1.78, 0.8), "#f38a19"),
      box(new V(0, 0, 1.16), new V(3.08, 2.38, 0.3), "#ffb733"),
      box(new V(0.72, 0, 1.35), new V(0.5, 1.55, 0.15), "#15283a"),
      box(new V(-0.72, 0, 1.58), new V(0.89, 0.89, 0.54), "#ffffff"),
      ...[-1, 1].flatMap((x) =>
        [-1, 1].map((y) =>
          box(new V(x, y * 1.1, 0.5), new V(1, 0.45, 1), "#7f94aa")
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
}

export function createView(
  host: HTMLDivElement,
  frame: TwinFrame,
  assetBase: string
): TwinView {
  const { Cartesian3: V, Matrix4, Color, Material } = Cesium
  const widget = new Cesium.CesiumWidget(host, {
    baseLayer: false,
    skyBox: false,
    skyAtmosphere: false,
    scene3DOnly: true,
    requestRenderMode: true,
    maximumRenderTimeChange: Infinity,
    targetFrameRate: 30,
  })
  const { scene } = widget
  const { camera, screenSpaceCameraController: controls } = scene
  camera.constrainedAxis = V.UNIT_Z
  controls.inertiaSpin = 0.4
  controls.inertiaZoom = 0.4
  scene.backgroundColor = Color.fromCssColorString("#0c1a2d")
  const origin = V.fromDegrees(127, 37, 0)
  const enu = Cesium.Transforms.eastNorthUpToFixedFrame(origin)
  const center = Matrix4.multiplyByTranslation(
    enu,
    new V(0, 20, 0),
    new Matrix4()
  )
  const yard = scene.primitives.add(new Cesium.PrimitiveCollection())
  // In the local frame Cesium orbits freely, even through the ground plane.
  scene.postUpdate.addEventListener(() => {
    if (!yard.show) return
    const { x, y, z } = camera.position
    const tilt = Math.atan2(Math.hypot(x, y), z)
    if (tilt > 1.05) camera.rotateUp(1.05 - tilt)
  })
  const lines = yard.add(new Cesium.PolylineCollection({ modelMatrix: enu }))
  function line(
    collection: PolylineCollection,
    positions: Cartesian3[],
    width: number,
    color: string
  ) {
    collection.add({
      positions,
      width,
      material: Material.fromType("Color", {
        color: Color.fromCssColorString(color),
      }),
    })
  }
  for (let i = -105; i <= 105; i += 5) {
    const color = i % 10 === 0 ? "#2b485e" : "#18354c"
    line(lines, [new V(i, -85, -0.15), new V(i, 125, -0.15)], 1, color)
    line(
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
  line(lines, route, 4, "#2dd4bf")
  line(lines, [new V(0, 36), new V(0, 20), new V(20, 20)], 2, "#809fb7")
  line(lines, [new V(-1, 34), new V(0, 36), new V(1, 34)], 2, "#b4deff")
  line(lines, [new V(14, 21), new V(16, 20), new V(14, 19)], 2, "#b4deff")
  const points = yard.add(
    new Cesium.PointPrimitiveCollection({ modelMatrix: enu })
  )
  points.add({ position: new V(0, 0, 0), pixelSize: 10 })
  points.add({ position: new V(0, 20, 0), pixelSize: 7 })
  const labelStyle = {
    font: "bold 14px sans-serif",
    horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
    style: Cesium.LabelStyle.FILL_AND_OUTLINE,
    outlineWidth: 3,
    outlineColor: scene.backgroundColor,
  }
  const labels = yard.add(new Cesium.LabelCollection({ modelMatrix: enu }))
  labels.add({ ...labelStyle, text: "N", position: new V(-4, 34) })
  labels.add({ ...labelStyle, text: "E", position: new V(15, 15.5) })
  labels.add({ ...labelStyle, text: "20 m", position: new V(9, 22) })
  labels.add({ ...labelStyle, text: "출발", position: new V(0, -4) })
  labels.add({ ...labelStyle, text: "10초", position: new V(26.5, 20) })
  labels.add({ ...labelStyle, text: "20초", position: new V(0, 45) })
  labels.add({ ...labelStyle, text: "30초", position: new V(-26.5, 20) })
  const rover = yard.add(makeRover())
  const arrow = yard.add(new Cesium.PolylineCollection())
  const tip = new V(7, 0, 1)
  line(arrow, [new V(2, 0, 1), tip], 3, "#ffbe42")
  line(arrow, [new V(5, 1.5, 1), tip, new V(5, -1.5, 1)], 3, "#ffbe42")
  function update({ east, north, yaw }: TwinFrame) {
    const local = Matrix4.fromRotationTranslation(
      Cesium.Matrix3.fromRotationZ(yaw),
      new V(east, north, 0)
    )
    rover.modelMatrix = Matrix4.multiply(enu, local, new Matrix4())
    arrow.modelMatrix = rover.modelMatrix
    if (yard.show) scene.requestRender()
  }

  const marker = scene.primitives.add(new Cesium.PointPrimitiveCollection())
  marker.add({
    position: origin,
    pixelSize: 13,
    color: Color.ORANGE,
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
    }
    yard.show = !show
    marker.show = coords.show = scene.globe.show = show
    controls.minimumZoomDistance = show ? 1e6 : 12
    controls.maximumZoomDistance = show ? 9e7 : 220
    widget.resize()
    const ratio = host.clientWidth / Math.max(1, host.clientHeight) || 1
    // A 60 degree field of view spans the longer side of the canvas.
    const fit = Math.hypot(1, Math.sqrt(3) * Math.max(ratio, 1 / ratio))
    if (show) {
      camera.lookAtTransform(Matrix4.IDENTITY)
      const height = (fit * 1.08 - 1) * Cesium.Ellipsoid.WGS84.maximumRadius
      camera.setView({ destination: V.fromDegrees(127, 37, height) })
    } else {
      const range = 28 * fit
      camera.lookAtTransform(
        center,
        new V(0, -range / 2, range * Math.sqrt(0.75))
      )
    }
    scene.requestRender()
  }
  update(frame)
  const reset = () => setGlobe(false)
  reset()
  const observer = new ResizeObserver(() => setGlobe(scene.globe.show))
  observer.observe(host)
  return {
    update,
    reset,
    setGlobe,
    dispose() {
      observer.disconnect()
      widget.destroy()
    },
  }
}
