"use client"

/**
 * The globe of PoleCrossing in 3D: the great circle, the point on it and the meridian
 * through the point. Three.js y points to the north pole and z to longitude 0.
 */
import { useScenePalette } from "./use-scene-palette"
import { memo, type ReactNode } from "react"

import {
  crossingLatLon,
  crossingPoint,
} from "@workspace/kinematics/pole-crossing"
import type { Vec3 } from "@workspace/kinematics/se3"

import { Curve, Grid, ModelViewport, samples } from "./model-viewport"

const RADIUS = 2.6

/** A point of the unit sphere (pole on z) in the scene, a little above the surface. */
const place = ([x, y, z]: Vec3, lift = 1): Vec3 => [
  RADIUS * lift * y,
  RADIUS * lift * z,
  RADIUS * lift * x,
]
const onGlobe = (lat: number, lon: number): Vec3 => [
  Math.cos(lat) * Math.cos(lon),
  Math.cos(lat) * Math.sin(lon),
  Math.sin(lat),
]

const Globe = memo(function Globe() {
  const palette = useScenePalette()
  const segments: number[] = []
  const add = (a: Vec3, b: Vec3) =>
    segments.push(...place(a, 1.002), ...place(b, 1.002))
  const n = 72
  for (let i = 0; i < n; i++) {
    const [t, u] = [i / n, (i + 1) / n]
    for (let k = 0; k < 12; k++) {
      const lon = (k * Math.PI) / 6
      add(onGlobe((t - 0.5) * Math.PI, lon), onGlobe((u - 0.5) * Math.PI, lon))
    }
    for (let k = -5; k <= 5; k++) {
      const lat = (k * Math.PI) / 12
      add(onGlobe(lat, 2 * Math.PI * t), onGlobe(lat, 2 * Math.PI * u))
    }
  }
  return (
    <>
      <mesh>
        <sphereGeometry args={[RADIUS, 64, 40]} />
        <meshStandardMaterial color={palette["blue-soft"]} roughness={0.8} />
      </mesh>
      <Grid segments={segments} color={palette.line} />
      <mesh position={[0, RADIUS + 0.17, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.34, 12]} />
        <meshStandardMaterial color={palette.ink} />
      </mesh>
    </>
  )
})

export default function PoleCrossingScene({
  eps,
  s,
  header,
}: {
  eps: number
  s: number
  header: ReactNode
}) {
  const palette = useScenePalette()
  const { lon } = crossingLatLon(eps, s)
  const quarter = Math.PI / 2
  return (
    <ModelViewport
      name="북극 가까이를 지나는 경로"
      start={{ yaw: -0.3, pitch: 0.75 }}
      views={[{ label: "북극 위에서 보기", yaw: 0, pitch: quarter }]}
      header={header}
      caption={
        <p>
          분홍색 선은 점이 지나는 경로입니다. 파란색 선 위의 점은 모두 경도가
          같습니다.
        </p>
      }
    >
      <Globe />
      <Curve
        points={samples((t) =>
          place(crossingPoint(eps, (2 * t - 1) * quarter), 1.01)
        )}
        color={palette.pink}
        radius={0.025}
      />
      {lon !== null && (
        <Curve
          points={samples((t) => place(onGlobe(quarter * (1 - t), lon), 1.012))}
          color={palette.blue}
          radius={0.035}
        />
      )}
      <mesh position={place(crossingPoint(eps, s), 1.02)}>
        <sphereGeometry args={[0.11, 24, 16]} />
        <meshStandardMaterial color={palette.pink} roughness={0.4} />
      </mesh>
    </ModelViewport>
  )
}
