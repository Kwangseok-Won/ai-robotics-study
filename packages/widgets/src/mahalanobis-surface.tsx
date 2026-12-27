"use client"

import { useScenePalette } from "./use-scene-palette"
import { memo } from "react"
import { DoubleSide, type Vector3 } from "three"
import { gate95, innovationDistance } from "@workspace/kinematics/mahalanobis"
import type { Vec3 } from "@workspace/kinematics/se3"
import {
  Curve,
  Grid,
  ModelViewport,
  SurfaceGeometry,
  samples,
} from "./model-viewport"

const peak = 2.35
const extent = 3.5
const radius = 2.7

// Keep the mesh and the metre grid stable while the residual moves.
const Bell = memo(function Bell({
  sx,
  sy,
  rho,
  zoom,
}: {
  sx: number
  sy: number
  rho: number
  zoom: number
}) {
  const palette = useScenePalette()
  const complement = Math.sqrt((1 - rho) * (1 + rho))
  function point(d: number, turn: number): Vec3 {
    // Map whitened circles through L. Three.js is Y-up, so +y goes into the screen.
    const u = d * Math.cos(2 * Math.PI * turn)
    const v = d * Math.sin(2 * Math.PI * turn)
    const x = sx * u
    const y = sy * (rho * u + complement * v)
    return [x * zoom, peak * Math.exp((-d * d) / 2), -y * zoom]
  }

  const grid: number[] = []
  const step = 0.4 * zoom
  for (let i = step; i < radius; i += step) {
    const half = Math.sqrt(radius ** 2 - i ** 2)
    for (const a of [-i, i]) {
      grid.push(a, 0, -half, a, 0, half, -half, 0, a, half, 0, a)
    }
  }

  return (
    <>
      <Grid segments={grid} color={palette.grid} />
      <Grid
        segments={[-radius, 0, 0, radius, 0, 0, 0, 0, -radius, 0, 0, radius]}
      />
      <mesh>
        <SurfaceGeometry
          args={[
            (r: number, t: number, target: Vector3) =>
              target.set(...point(r * extent, t)),
            48,
            96,
          ]}
        />
        <meshStandardMaterial
          color={palette["cyan-soft"]}
          side={DoubleSide}
          transparent
          opacity={0.58}
          depthWrite={false}
        />
      </mesh>
      <Curve
        points={samples((t) => point(Math.sqrt(gate95), t))}
        color={palette.blue}
      />
    </>
  )
})

export default function MahalanobisSurface({
  x,
  y,
  rho,
  scale,
}: {
  x: number
  y: number
  rho: number
  scale: number
}) {
  const palette = useScenePalette()
  const { sx, sy, squared } = innovationDistance(x, y, rho, scale)
  const density = Math.exp(-squared / 2)
  const height = density * peak
  // Fit both the sampled bell and every selectable residual in any orientation.
  const zoom =
    radius / Math.max(extent * Math.hypot(sx, sy), Math.hypot(0.8, 0.8))
  return (
    <ModelViewport
      name="이변량 정규 분포의 상대 밀도"
      start={{ yaw: 0, pitch: 0.58 }}
      caption={
        <>
          <p aria-live="polite">
            중심의 확률밀도를 1로 놓으면 현재 잔차를 나타내는 주황색 점의 높이는{" "}
            <strong>
              {density < 0.0001 ? "0.0001 미만" : density.toFixed(4)}
            </strong>
            입니다. 파란 타원은 높이가 0.05인 95% 경계입니다.
          </p>
          <p>
            바닥의 격자 한 칸은 0.4 m입니다. 표준편차에 따라 바닥을 확대하거나
            축소합니다. 마할라노비스 거리가 {extent}를 넘는 곳에서는 곡면을
            생략합니다.
          </p>
        </>
      }
    >
      <group position={[0, -0.85, 0]}>
        <Bell sx={sx} sy={sy} rho={rho} zoom={zoom} />
        <group position={[x * zoom, 0, -y * zoom]}>
          <mesh position={[0, height / 2, 0]} scale-y={height} renderOrder={1}>
            <cylinderGeometry args={[0.032, 0.032, 1, 12]} />
            <meshBasicMaterial
              color={palette.orange}
              transparent
              depthTest={false}
            />
          </mesh>
          <mesh position={[0, height, 0]} renderOrder={2}>
            <sphereGeometry args={[0.115, 20, 16]} />
            <meshBasicMaterial
              color={palette.orange}
              transparent
              depthTest={false}
            />
          </mesh>
        </group>
      </group>
    </ModelViewport>
  )
}
