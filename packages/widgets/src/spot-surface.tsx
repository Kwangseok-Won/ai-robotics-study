"use client"

import { useScenePalette } from "./use-scene-palette"
import { DoubleSide, type Vector3 } from "three"
import {
  brightness,
  derivativesAt,
} from "@workspace/kinematics/gaussian-fields"
import {
  Curve,
  ModelViewport,
  SurfaceGeometry,
  samples,
} from "./model-viewport"

const point = (
  x: number,
  y: number,
  z = brightness(x, y)
): [number, number, number] => [0.84 * x, 2 * z - 0.8, -0.84 * y]
function surface(u: number, v: number, target: Vector3) {
  target.set(...point(5 * u - 2.5, 5 * v - 2.5))
}
export default function SpotSurface({ x, y }: { x: number; y: number }) {
  const palette = useScenePalette()
  const { value, dx } = derivativesAt(x, y, 1)
  return (
    <ModelViewport
      name="밝기 곡면과 가로 단면"
      start={{ yaw: -0.4, pitch: 0.42 }}
      views={[
        { label: "가로 단면 옆에서", yaw: 0, pitch: 0 },
        { label: "위에서", yaw: 0, pitch: 1.55 },
      ]}
      caption={
        <p>
          높이가 밝기입니다. 파란 단면을 따라 주황색 점에서 그은 붉은 접선의
          기울기가 가로 편미분입니다.
        </p>
      }
    >
      <mesh>
        <SurfaceGeometry args={[surface, 64, 64]} />
        <meshStandardMaterial
          color={palette["cyan-soft"]}
          transparent
          opacity={0.54}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {[-2, -1, 0, 1, 2].map((t) => (
        <Curve
          key={t}
          color={palette.cyan}
          radius={0.009}
          points={samples((u) => point(t, 5 * u - 2.5))}
        />
      ))}
      <Curve
        color={palette.blue}
        radius={0.023}
        points={samples((u) => point(5 * u - 2.5, y))}
      />
      <Curve
        color={palette.pink}
        radius={0.026}
        points={samples((u) => point(x + u - 0.5, y, value + dx * (u - 0.5)))}
      />
      <mesh position={point(x, y)}>
        <sphereGeometry args={[0.09, 24, 16]} />
        <meshBasicMaterial color={palette.orange} />
      </mesh>
    </ModelViewport>
  )
}
