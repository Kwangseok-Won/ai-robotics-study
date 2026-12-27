"use client"

import { useEffect, useMemo, type RefObject } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { CanvasTexture, DoubleSide, SRGBColorSpace, Vector3 } from "three"
import { useScenePalette } from "./use-scene-palette"
import { OrbitCamera } from "./orbit-camera"
import type { CameraAction } from "./camera-key"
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
  command: RefObject<((action: CameraAction) => void) | null>
}

function Bowl({ frame, labels, command }: Props) {
  const palette = useScenePalette()
  const { camera, invalidate, size } = useThree()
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
    paintSurface(
      graph.texture.image.getContext("2d")!,
      { limit, hard },
      palette
    )
    graph.texture.needsUpdate = true
    invalidate()
  }, [limit, hard, graph, invalidate, palette])
  useEffect(() => () => graph.texture.dispose(), [graph])
  useFrame(() => {
    if (!labels.current) return
    camera.updateMatrixWorld()
    positionLabels(labels.current, frame, (pair) => {
      const ndc = new Vector3(...vertex(pair, -1)).project(camera)
      return [(ndc.x + 1) / 2, (1 - ndc.y) / 2]
    })
  })
  const radius = distance(size.width / size.height)
  return (
    <>
      <OrbitCamera
        command={command}
        label="입력에 따른 비용"
        position={new Vector3()
          .setFromSphericalCoords(radius, beta, 0.37)
          .toArray()}
        focus={vertex(frame.current, -1)}
        minPolarAngle={0.1}
        maxPolarAngle={1.32}
      />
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
    </>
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
