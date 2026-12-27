"use client"

import { useScenePalette } from "./use-scene-palette"
import { memo, useMemo } from "react"
import { DoubleSide, SRGBColorSpace, type Vector3 } from "three"
import { sphericalPatch } from "@workspace/kinematics/spherical-triangle"
import type { Vec3 } from "@workspace/kinematics/se3"
import {
  Curve,
  Grid,
  ModelViewport,
  SurfaceGeometry,
  samples,
} from "./model-viewport"

const Globe = memo(function Globe() {
  const palette = useScenePalette()
  const segments: number[] = []
  const location = (longitude: number, colatitude: number): Vec3 => [
    Math.sin(longitude) * Math.sin(colatitude),
    Math.cos(colatitude),
    Math.cos(longitude) * Math.sin(colatitude),
  ]
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI) / 8
    for (let j = 0; j < 128; j++) {
      const start = (j * Math.PI) / 128,
        end = ((j + 1) * Math.PI) / 128
      segments.push(...location(angle, start), ...location(angle, end))
      if (i > 0 && i < 8)
        segments.push(
          ...location(2 * start, angle),
          ...location(2 * end, angle)
        )
    }
  }
  return (
    <>
      <mesh>
        <sphereGeometry args={[1, 128, 64]} />
        <meshStandardMaterial
          color={palette["blue-soft"]}
          polygonOffset
          polygonOffsetFactor={1}
          polygonOffsetUnits={1}
        />
      </mesh>
      <Grid segments={segments} color={palette.line} />
    </>
  )
})

// A sprite faces the reader while the sphere rotates. The globe still hides
// each marker when its vertex moves to the far side.
function Vertex({ name, at }: { name: "O" | "A" | "B"; at: Vec3 }) {
  const palette = useScenePalette()
  const image = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 96
    const ctx = canvas.getContext("2d")!
    ctx.arc(48, 48, 44, 0, Math.PI * 2)
    ctx.fillStyle = name === "O" ? palette.orange : palette.ink
    ctx.fill()
    ctx.strokeStyle = palette.bg
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.fillStyle = palette.bg
    ctx.textAlign = "center"
    ctx.font = "bold 60px sans-serif"
    ctx.fillText(name, 48, 69)
    return canvas
  }, [name, palette])
  return (
    <sprite position={at} scale={[0.24, 0.24, 1]}>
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

export function SphericalTriangle({
  radiusDegrees,
}: {
  radiusDegrees: number
}) {
  const palette = useScenePalette()
  const { point, pitch } = sphericalPatch(radiusDegrees)
  return (
    <ModelViewport
      name="구면 삼각형"
      start={{ yaw: 0, pitch }}
      caption={
        <p>
          북극 O에서 출발하는 파란 두 변은 서로 직각을 이룹니다. 초록색 변 AB도
          구의 중심을 지나는 평면이 구면과 만나는 호입니다.
        </p>
      }
    >
      <group scale={2.47}>
        <Globe />
        <mesh scale={1.006}>
          <SurfaceGeometry
            args={[
              (u: number, v: number, target: Vector3) =>
                target.set(...point(u, v)),
              48,
              48,
            ]}
          />
          <meshStandardMaterial
            color={palette["green-soft"]}
            side={DoubleSide}
          />
        </mesh>
        <Curve
          color={palette.blue}
          radius={0.018}
          points={samples((t) => point(0, t))}
        />
        <Curve
          color={palette.blue}
          radius={0.018}
          points={samples((t) => point(1, t))}
        />
        <Curve
          color={palette.green}
          radius={0.018}
          points={samples((t) => point(t, 1))}
        />
        <group scale={1.09}>
          <Vertex name="O" at={point(0, 0)} />
          <Vertex name="A" at={point(0, 1)} />
          <Vertex name="B" at={point(1, 1)} />
        </group>
      </group>
    </ModelViewport>
  )
}
