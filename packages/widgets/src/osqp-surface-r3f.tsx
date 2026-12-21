"use client"

import { useEffect, useMemo, useRef, type RefObject } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { CanvasTexture, DoubleSide, SRGBColorSpace, Vector3 } from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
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

type Props = {
  frame: SurfaceFrame
  labels: RefObject<HTMLDivElement | null>
  reset: RefObject<(() => void) | null>
}

function Bowl({ frame, labels, reset }: Props) {
  const { camera, gl, invalidate, size } = useThree()
  const graph = useMemo(() => {
    const { positions, indices, uvs } = surfaceGrid(-1)
    const map = document.createElement("canvas")
    map.width = map.height = textureSize
    const texture = new CanvasTexture(map)
    texture.colorSpace = SRGBColorSpace
    return {
      positions: new Float32Array(positions),
      uvs: new Float32Array(uvs),
      indices: new Uint16Array(indices),
      texture,
    }
  }, [])
  const { limit, hard } = frame
  useEffect(() => {
    invalidate()
  }, [frame, invalidate])
  useEffect(() => {
    paintSurface(graph.texture.image.getContext("2d")!, { limit, hard })
    graph.texture.needsUpdate = true
    invalidate()
  }, [limit, hard, graph, invalidate])
  useEffect(() => () => graph.texture.dispose(), [graph])
  const orbit = useRef<OrbitControls | null>(null)
  useEffect(() => {
    const canvas = gl.domElement
    const controls = new OrbitControls(camera, canvas)
    orbit.current = controls
    controls.enablePan = false
    controls.minPolarAngle = 0.1
    controls.maxPolarAngle = 1.32
    const changed = () => invalidate()
    controls.addEventListener("change", changed)
    canvas.tabIndex = 0
    canvas.setAttribute(
      "aria-label",
      "입력에 따른 비용. 방향키로 회전하고 Home으로 시점을 되돌립니다."
    )
    const keys = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      switch (e.key) {
        case "ArrowLeft":
          controls.rotateLeft(0.16)
          break
        case "ArrowRight":
          controls.rotateLeft(-0.16)
          break
        case "ArrowUp":
          controls.rotateUp(0.16)
          break
        case "ArrowDown":
          controls.rotateUp(-0.16)
          break
        case "Home":
          reset.current?.()
          break
        default:
          return
      }
      e.preventDefault()
      controls.update()
    }
    canvas.addEventListener("keydown", keys)
    return () => {
      canvas.removeEventListener("keydown", keys)
      controls.removeEventListener("change", changed)
      controls.dispose()
      orbit.current = null
    }
  }, [gl, camera, invalidate, reset])
  useEffect(() => {
    const controls = orbit.current!
    const radius = distance(size.width / size.height)
    controls.minDistance = radius * 0.55
    controls.maxDistance = radius * 1.25
    reset.current = () => {
      camera.position.setFromSphericalCoords(radius, beta, 0.37)
      controls.update()
      invalidate()
    }
    reset.current()
    return () => {
      reset.current = null
    }
  }, [camera, invalidate, size, reset])
  useFrame(() => {
    if (!labels.current) return
    camera.updateMatrixWorld()
    positionLabels(labels.current, frame, (pair) => {
      const ndc = new Vector3(...vertex(pair, -1)).project(camera)
      return [(ndc.x + 1) / 2, (1 - ndc.y) / 2]
    })
  })
  return (
    <mesh>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[graph.positions, 3]}
        />
        <bufferAttribute attach="attributes-uv" args={[graph.uvs, 2]} />
        <bufferAttribute attach="index" args={[graph.indices, 1]} />
      </bufferGeometry>
      <meshBasicMaterial
        map={graph.texture}
        side={DoubleSide}
        toneMapped={false}
      />
    </mesh>
  )
}

export default function ThreeSurface(props: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ fov: (0.8 * 180) / Math.PI, position: [0, 4, 5] }}
    >
      <Bowl {...props} />
    </Canvas>
  )
}
