"use client"

import { useLayoutEffect, useMemo, useRef } from "react"
import { useThree } from "@react-three/fiber"
import {
  Color,
  DoubleSide,
  type InstancedMesh,
  MathUtils,
  Matrix4,
  Quaternion,
  SRGBColorSpace,
  Vector3,
} from "three"
import { useScenePalette } from "./use-scene-palette"
import { diagramColors, type ScenePalette } from "./scene-palette"
import type { Diagram, Point } from "./spatial-types"

/** East, north, up in metres to a right-handed Three.js scene with unit radius. */
export function scenePoint(
  [east, north, height]: Point,
  { center, radius }: Diagram
): [number, number, number] {
  return [
    (east - center[0]) / radius,
    (height - center[2]) / radius,
    (center[1] - north) / radius,
  ]
}

const shapes = {
  rod: <cylinderGeometry args={[0.5, 0.5, 1, 12]} />,
  cone: <coneGeometry args={[0.5, 1, 16]} />,
  ball: <sphereGeometry args={[0.5, 16, 12]} />,
  box: <boxGeometry />,
  rim: <torusGeometry args={[0.5, 0.043, 8, 28]} />,
}
type Shape = keyof typeof shapes
type Part = { matrix: Matrix4; color: Color }
const up = new Vector3(0, 1, 0)
const flat = new Quaternion().setFromAxisAngle(
  new Vector3(1, 0, 0),
  -Math.PI / 2
)
const identity = new Quaternion()

// One draw call per kind of solid, even for a surface with hundreds of edges.
function Batch({ shape, parts }: { shape: Shape; parts: Part[] }) {
  const ref = useRef<InstancedMesh>(null)
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    const mesh = ref.current!
    parts.forEach(({ matrix, color }, i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color)
    })
    mesh.count = parts.length
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor!.needsUpdate = true
    invalidate()
  }, [parts, invalidate])

  return (
    <instancedMesh
      ref={ref}
      name={shape}
      args={[undefined, undefined, MathUtils.ceilPowerOfTwo(parts.length)]}
      frustumCulled={false}
    >
      {shapes[shape]}
      <meshStandardMaterial roughness={0.6} />
    </instancedMesh>
  )
}

function buildParts(diagram: Diagram, palette: ScenePalette) {
  const tones = diagramColors(palette)
  const colors = {
    teal: new Color(tones.teal),
    blue: new Color(tones.blue),
    red: new Color(tones.red),
    slate: new Color(tones.slate),
    violet: new Color(tones.violet),
    amber: new Color(tones.amber),
    ink: new Color(tones.ink),
    ice: new Color(tones.ice),
  }
  const point = (p: Point) => new Vector3(...scenePoint(p, diagram))
  const batches: Record<Shape, Part[]> = {
    rod: [],
    cone: [],
    ball: [],
    box: [],
    rim: [],
  }
  function put(
    shape: Shape,
    tone: keyof typeof colors,
    at: Vector3,
    width: number,
    height = width,
    depth = width,
    rotation = identity
  ) {
    batches[shape].push({
      matrix: new Matrix4().compose(
        at,
        rotation,
        new Vector3(width, height, depth)
      ),
      color: colors[tone],
    })
  }

  for (const { points, tone, kind } of diagram.strokes) {
    const width = kind === "link" ? 0.057 : kind === "arrow" ? 0.023 : 0.016
    // Leave the tip on the last distinct point even if the path ends in a pause.
    let arrow = kind === "arrow"
    for (let i = points.length - 1; i > 0; i--) {
      const start = point(points[i - 1]!)
      const end = point(points[i]!)
      const direction = end.clone().sub(start)
      const length = direction.length()
      if (length < 1e-8) continue
      direction.normalize()
      const rotation = new Quaternion().setFromUnitVectors(up, direction)
      const head = arrow ? Math.min(0.45 * length, 5 * width) : 0
      const shaft = length - head
      put(
        "rod",
        tone,
        start.addScaledVector(direction, shaft / 2),
        width,
        shaft,
        width,
        rotation
      )
      if (head) {
        const diameter = Math.min(3.6 * width, head)
        put(
          "cone",
          tone,
          end.addScaledVector(direction, -head / 2),
          diameter,
          head,
          diameter,
          rotation
        )
        arrow = false
      }
    }
  }

  for (const { at, tone, kind } of diagram.dots) {
    const p = point(at)
    const offset = (h: number) => p.clone().addScaledVector(up, h)
    switch (kind) {
      case "joint":
        put("ball", tone, p, 0.115)
        put("rim", "ink", p, 0.116, 0.116, 0.116, flat)
        break
      case "robot":
        put("rod", "ink", offset(-0.026), 0.15, 0.032)
        put("rod", tone, p, 0.16, 0.043)
        put("rod", "ice", offset(0.025), 0.143, 0.012)
        put("rod", "ink", offset(0.041), 0.06, 0.024)
        put("rod", tone, offset(0.055), 0.055, 0.008)
        break
      case "box":
        // Keep a centre marker visible through all six faces of a tracked box.
        if (p.equals(point(diagram.focus))) {
          for (const a of [-0.1, 0.1]) {
            for (const b of [-0.1, 0.1]) {
              put(
                "box",
                tone,
                p.clone().add(new Vector3(a, b, 0)),
                0.012,
                0.012,
                0.21
              )
              put(
                "box",
                tone,
                p.clone().add(new Vector3(a, 0, b)),
                0.012,
                0.21,
                0.012
              )
              put(
                "box",
                tone,
                p.clone().add(new Vector3(0, a, b)),
                0.21,
                0.012,
                0.012
              )
            }
          }
        } else {
          put("box", tone, p, 0.12, 0.108, 0.12)
          put("box", "ink", p, 0.02, 0.11, 0.122)
        }
        break
      case "camera": {
        // Orient the lens along the outgoing rays, excluding the stereo baseline.
        const axis = new Vector3()
        for (const { points, kind } of diagram.strokes) {
          if (
            kind !== "link" &&
            points[0] &&
            points[1] &&
            point(points[0]).equals(p)
          )
            axis.add(point(points[1]).sub(p).normalize())
        }
        if (axis.lengthSq() < 1e-10) axis.set(0, 0, -1)
        axis.normalize()
        const rotation = new Quaternion().setFromUnitVectors(up, axis)
        const behind = (d: number) => p.clone().addScaledVector(axis, -d)
        put("box", tone, behind(0.069), 0.125, 0.067, 0.09, rotation)
        put("rod", "ink", behind(0.02), 0.077, 0.038, 0.077, rotation)
        put("rod", "ice", p, 0.052, 0.005, 0.052, rotation)
        break
      }
      default:
        put("ball", tone, p, 0.07)
    }
  }
  return batches
}

// Axis labels face the reader when the camera orbits the workshop.
function Direction({ name }: { name: "E" | "N" }) {
  const palette = useScenePalette()
  const image = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 96
    const ctx = canvas.getContext("2d")!
    ctx.beginPath()
    ctx.arc(48, 48, 44, 0, 2 * Math.PI)
    ctx.fillStyle = palette.bg
    ctx.fill()
    ctx.strokeStyle = palette.line
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.fillStyle = palette.ink
    ctx.font = "bold 60px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(name, 48, 51)
    return canvas
  }, [name, palette])
  return (
    <sprite
      position={name === "E" ? [0.96, 0.035, 0] : [0, 0.035, -0.96]}
      scale={0.15}
    >
      <spriteMaterial depthWrite={false} toneMapped={false}>
        <canvasTexture
          attach="map"
          args={[image]}
          colorSpace={SRGBColorSpace}
        />
      </spriteMaterial>
    </sprite>
  )
}

// Keep the ground transparent for lessons with negative elevations.
function Workshop({ floor }: { floor: number }) {
  const palette = useScenePalette()
  const image = useMemo(() => {
    if (typeof document === "undefined") return null
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 1024
    const ctx = canvas.getContext("2d")
    if (!ctx) return null
    ctx.translate(512, 512)
    const fade = ctx.createRadialGradient(0, 0, 180, 0, 0, 500)
    fade.addColorStop(0, "rgba(255,255,255,0.4)")
    fade.addColorStop(1, "rgba(255,255,255,0)")
    ctx.fillStyle = fade
    // A grid interval equals a quarter of the diagram radius.
    for (let i = -7; i <= 7; i++) {
      const width = i === 0 ? 4 : 1.8
      ctx.fillRect(i * 64 - width / 2, -512, width, 1024)
      ctx.fillRect(-512, i * 64 - width / 2, 1024, width)
    }
    return canvas
  }, [])
  if (!image)
    return (
      <gridHelper
        args={[3.5, 14, palette.line, palette.grid]}
        position-y={floor}
      />
    )
  return (
    <group position-y={floor}>
      <Direction name="E" />
      <Direction name="N" />
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[4, 4]} />
        <meshBasicMaterial
          color={palette.muted}
          transparent
          depthWrite={false}
          side={DoubleSide}
          toneMapped={false}
        >
          <canvasTexture
            attach="map"
            args={[image]}
            colorSpace={SRGBColorSpace}
          />
        </meshBasicMaterial>
      </mesh>
    </group>
  )
}

/** The focus marker belongs to the Rapier body and moves independently. */
export function SpatialGeometry({ diagram }: { diagram: Diagram }) {
  const palette = useScenePalette()
  const batches = useMemo(
    () => buildParts(diagram, palette),
    [diagram, palette]
  )
  return (
    <>
      <Workshop floor={-diagram.center[2] / diagram.radius} />
      {(Object.keys(batches) as Shape[]).map(
        (shape) =>
          batches[shape].length > 0 && (
            <Batch key={shape} shape={shape} parts={batches[shape]} />
          )
      )}
    </>
  )
}
