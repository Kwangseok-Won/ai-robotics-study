"use client"

import { useScenePalette } from "./use-scene-palette"
import { ModelViewport } from "./model-viewport"

// The arrow is a positive rotation axis. The ring is a circle
// perpendicular to it, not the geometry of a mechanical bearing.
function Axis({ radius, color }: { radius: number; color: string }) {
  return (
    <>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.034, 10, 96]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.042, 0.042, 2.4, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, 2.52, 0]}>
        <coneGeometry args={[0.133, 0.36, 18]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </>
  )
}

export default function GimbalModel({ pitch }: { pitch: number }) {
  const palette = useScenePalette()
  const quarter = Math.PI / 2
  return (
    <ModelViewport
      name="카메라의 세 회전축"
      start={{ yaw: 0.55, pitch: -0.35 }}
      views={[{ label: "그림과 같은 시점", yaw: 0, pitch: 0 }]}
      caption={
        <p>
          카메라 렌즈가 파란 롤 축을 향합니다. 각 원은 같은 색 축에 수직입니다.
          피치가 90°일 때 빨간 원과 파란 원이 한 평면에 놓입니다.
        </p>
      }
    >
      {/* Map the lesson's +z to the viewport's +y, and +y into the screen. */}
      <group rotation={[-quarter, 0, 0]}>
        <group rotation={[quarter, 0, 0]}>
          <Axis color={palette.pink} radius={2.35} />
        </group>
        <Axis color={palette.cyan} radius={1.99} />
        <group rotation={[0, pitch, 0]}>
          <group rotation={[0, 0, -quarter]}>
            <Axis color={palette.blue} radius={1.63} />
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.315, 0.315, 0.44, 32]} />
              <meshStandardMaterial color={palette.line} />
            </mesh>
            <mesh position={[0, 0.68, 0]}>
              <cylinderGeometry args={[0.247, 0.247, 0.02, 32]} />
              <meshStandardMaterial color={palette.muted} />
            </mesh>
          </group>
          <mesh>
            <boxGeometry args={[0.55, 1.12, 0.85]} />
            <meshStandardMaterial color={palette.ink} />
          </mesh>
        </group>
      </group>
    </ModelViewport>
  )
}
