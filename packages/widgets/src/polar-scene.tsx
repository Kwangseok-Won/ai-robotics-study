"use client"

import { useScenePalette } from "./use-scene-palette"
import { memo } from "react"
import { polarPoint, sensorOrigin } from "@workspace/kinematics/polar"
import { Grid, ModelViewport } from "./model-viewport"

const height = 0.78
const quarterTurn = Math.PI / 2

// A horizontal arrow starts at the group's origin and points along +X.
function Arrow({
  length,
  color,
  width,
}: {
  length: number
  color: string
  width: number
}) {
  const head = 7 * width
  const shaft = length - head
  return (
    <group rotation-z={-quarterTurn}>
      <mesh position-y={shaft / 2}>
        <cylinderGeometry args={[width, width, shaft, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position-y={shaft + head / 2}>
        <coneGeometry args={[3 * width, head, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  )
}

// The ground is centred on the sensor. World (x,y) maps to Three.js (x,0,-y).
const Ground = memo(function Ground({ radius }: { radius: number }) {
  const palette = useScenePalette()
  const { x, y } = sensorOrigin
  const grid: number[] = []
  for (let i = -Math.floor(radius); i <= radius; i++) {
    const half = Math.sqrt(radius * radius - i * i)
    if (x + i !== 0) grid.push(i, 0, -half, i, 0, half)
    if (y + i !== 0) grid.push(-half, 0, -i, half, 0, -i)
  }
  const spanX = Math.sqrt(radius * radius - y * y)
  const spanY = Math.sqrt(radius * radius - x * x)
  return (
    <>
      <Grid segments={grid} color={palette.grid} />
      <group position={[-spanX, 0, y]}>
        <Arrow length={2 * spanX} color={palette.red} width={0.034} />
      </group>
      <group position={[-x, 0, spanY]} rotation-y={quarterTurn}>
        <Arrow length={2 * spanY} color={palette.green} width={0.034} />
      </group>
      <mesh position={[-x, 0, y]}>
        <sphereGeometry args={[0.115, 16, 12]} />
        <meshBasicMaterial color={palette.ink} />
      </mesh>
    </>
  )
})

const Robot = memo(function Robot() {
  const palette = useScenePalette()
  return (
    <>
      <mesh position-y={0.3}>
        <boxGeometry args={[0.88, 0.31, 0.6]} />
        <meshStandardMaterial color={palette["blue-soft"]} />
      </mesh>
      {[-0.39, 0.39].map((z) => (
        <mesh key={z} position={[0, 0.23, z]} rotation-x={quarterTurn}>
          <cylinderGeometry args={[0.23, 0.23, 0.18, 24]} />
          <meshStandardMaterial color={palette.ink} />
        </mesh>
      ))}
      <mesh position-y={0.57}>
        <cylinderGeometry args={[0.17, 0.17, 0.25, 24]} />
        <meshStandardMaterial color={palette.muted} />
      </mesh>
      <mesh position-y={height}>
        <cylinderGeometry args={[0.2, 0.2, 0.18, 24]} />
        <meshStandardMaterial color={palette.panel} />
      </mesh>
      <group position={[0.2, 0.47, 0]}>
        <Arrow length={1.02} color={palette.blue} width={0.065} />
      </group>
    </>
  )
})

export default function PolarScene({
  r,
  thetaDeg,
  yawDeg,
}: {
  r: number
  thetaDeg: number
  yawDeg: number
}) {
  const palette = useScenePalette()
  const { worldX, worldY, range } = polarPoint(r, thetaDeg, yawDeg)
  const dx = worldX - sensorOrigin.x
  const dy = worldY - sensorOrigin.y
  const radius = Math.max(3.25, Math.abs(r) + 0.55)
  return (
    <ModelViewport
      name="극좌표와 로봇의 방향"
      start={{ yaw: 0.24, pitch: 1.05 }}
      caption={
        <>
          <p aria-live="polite">
            파란 화살표가 로봇의 전방을 가리킵니다. 월드 +x축을 기준으로{" "}
            {yawDeg}°입니다. 주황색 점의 월드 좌표는{" "}
            <strong>
              ({worldX.toFixed(3)}, {worldY.toFixed(3)}) m
            </strong>
            입니다.{" "}
            {r === 0
              ? "센서와 점이 겹쳐서 방향을 정할 수 없습니다."
              : r < 0
                ? "반지름이 음수여서 주황색 선은 입력한 각도와 반대 방향을 가리킵니다."
                : "주황색 선은 센서에서 관측점까지 이어집니다."}
          </p>
          <p>
            검은 점이 월드 원점입니다. 빨간 화살표는 +x, 초록 화살표는 +y를
            가리킵니다. 점이 멀어지면 화면을 축소합니다. 격자 한 칸은 항상 1
            m입니다.
          </p>
        </>
      }
    >
      <group scale={2.9 / radius}>
        <group position-y={-height / 2}>
          <Ground radius={radius} />
          <group rotation-y={(yawDeg * Math.PI) / 180}>
            <Robot />
          </group>
          {range > 0 && (
            <group rotation-y={Math.atan2(dy, dx)} position-y={height}>
              <mesh
                position-x={range / 2}
                rotation-z={-quarterTurn}
                scale-y={range}
              >
                <cylinderGeometry args={[0.048, 0.048, 1, 12]} />
                <meshBasicMaterial color={palette.orange} />
              </mesh>
            </group>
          )}
          <group position={[dx, 0, -dy]}>
            {range > 0 && (
              <mesh position-y={height / 2}>
                <cylinderGeometry args={[0.023, 0.023, height, 8]} />
                <meshBasicMaterial color={palette.orange} />
              </mesh>
            )}
            <mesh position-y={height}>
              <sphereGeometry args={[0.155, 20, 16]} />
              <meshBasicMaterial color={palette.orange} />
            </mesh>
          </group>
        </group>
      </group>
    </ModelViewport>
  )
}
