"use client"

import { useScenePalette } from "./use-scene-palette"
import { memo } from "react"
import { DoubleSide, type Vector3 } from "three"
import {
  START,
  advance,
  temperature,
  slope,
  type Vec2,
} from "@workspace/kinematics/directional-derivative"
import type { Vec3 } from "@workspace/kinematics/se3"
import {
  Curve,
  Grid,
  ModelViewport,
  SurfaceGeometry,
  samples,
} from "./model-viewport"
import { fmt } from "./friction-shared"

// A disc of radius one metre about P. Three.js uses +Y for height.
const base = temperature(START)
function project([x, y]: Vec2, t: number): Vec3 {
  return [2 * (x - START[0]), 0.28 * (t - base), -2 * (y - START[1])]
}
function surfacePoint(r: number, t: number): Vec3 {
  const point = advance(
    START,
    [Math.cos(2 * Math.PI * t), Math.sin(2 * Math.PI * t)],
    r
  )
  return project(point, temperature(point))
}

const Field = memo(function Field() {
  const palette = useScenePalette()
  const grid: number[] = []
  for (let i = -4; i <= 4; i++) {
    const a = i / 2,
      b = Math.sqrt(4 - a * a)
    grid.push(-b, -1.25, a, b, -1.25, a, a, -1.25, -b, a, -1.25, b)
  }
  return (
    <>
      <Grid segments={grid} color={palette.grid} />
      <mesh>
        <SurfaceGeometry
          args={[
            (r: number, t: number, target: Vector3) =>
              target.set(...surfacePoint(r, t)),
            32,
            96,
          ]}
        />
        <meshStandardMaterial
          color={palette["cyan-soft"]}
          side={DoubleSide}
          transparent
          opacity={0.48}
          depthWrite={false}
        />
      </mesh>
      {[0.25, 0.5, 0.75, 1].map((r) => (
        <Curve
          key={r}
          points={samples((t) => surfacePoint(r, t))}
          color={palette.cyan}
          radius={0.009}
        />
      ))}
    </>
  )
})

export default function DirectionalSurface({ u, h }: { u: Vec2; h: number }) {
  const palette = useScenePalette()
  const at = (s: number) => advance(START, u, s)
  const curve = (s: number) => project(at(s), temperature(at(s)))
  return (
    <ModelViewport
      name="온도 곡면과 이동 방향의 단면"
      start={{ yaw: -0.38, pitch: 0.52 }}
      views={[
        { label: "단면 옆에서", yaw: -Math.atan2(u[1], u[0]), pitch: 0 },
        { label: "위에서", yaw: 0, pitch: 1.55 },
      ]}
      caption={
        <p>
          바닥의 한 칸은 0.25 m입니다. 곡면의 높이는 온도를 나타냅니다. 파란
          단면에 닿는 붉은 직선이 출발점의 접선입니다. 주황색 점은 {fmt(h)} m
          앞에서 {fmt(temperature(at(h)), 4)} °C입니다.
        </p>
      }
    >
      <Field />
      <Curve
        points={samples((t) => curve(2 * t - 1))}
        color={palette.blue}
        radius={0.026}
      />
      <Curve
        points={samples((t) =>
          project(at(2 * t - 1), base + (2 * t - 1) * slope(u))
        )}
        color={palette.pink}
        radius={0.022}
      />
      <mesh position={curve(0)}>
        <sphereGeometry args={[0.066, 20, 16]} />
        <meshBasicMaterial color={palette.ink} />
      </mesh>
      <mesh position={curve(h)}>
        <sphereGeometry args={[0.072, 20, 16]} />
        <meshBasicMaterial color={palette.orange} />
      </mesh>
    </ModelViewport>
  )
}
