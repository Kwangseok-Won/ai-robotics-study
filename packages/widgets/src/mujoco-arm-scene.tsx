"use client"

import { useScenePalette } from "./use-scene-palette"
import { memo } from "react"
import { planar3rTrig, type JointAngles } from "@workspace/kinematics/planar3r"
import { Grid, ModelViewport } from "./model-viewport"
import { lengths } from "./mujoco-model"

const quarterTurn = Math.PI / 2
const shoulder = -0.12
const rise = 0.15

function Axis({ color }: { color: string }) {
  return (
    <group rotation-z={-quarterTurn}>
      <mesh>
        <cylinderGeometry args={[0.012, 0.012, 5, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position-y={2.59}>
        <coneGeometry args={[0.072, 0.18, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  )
}

const Base = memo(function Base() {
  const palette = useScenePalette()
  const grid: number[] = []
  for (let i = -2.5; i <= 2.5; i += 0.5) {
    if (i === 0) continue
    const span = Math.sqrt(2.6 ** 2 - i ** 2)
    grid.push(-span, 0, i, span, 0, i, i, 0, -span, i, 0, span)
  }
  return (
    <group position-y={-0.37}>
      <Grid segments={grid} color={palette.grid} />
      <Axis color={palette.red} />
      <group rotation-y={quarterTurn}>
        <Axis color={palette.green} />
      </group>
      <mesh position-y={0.04}>
        <cylinderGeometry args={[0.29, 0.31, 0.08, 32]} />
        <meshStandardMaterial color={palette.ink} />
      </mesh>
      <mesh position-y={0.16}>
        <cylinderGeometry args={[0.16, 0.24, 0.16, 32]} />
        <meshStandardMaterial color={palette.line} />
      </mesh>
    </group>
  )
})

// Offset the links vertically on their shafts so they can fold over each other.
const Link = memo(function Link({ length }: { length: number }) {
  const palette = useScenePalette()
  return (
    <>
      <mesh position-x={length / 2}>
        <boxGeometry args={[length, 0.12, 0.17]} />
        <meshStandardMaterial color={palette.blue} />
      </mesh>
      <mesh position={[length / 2, 0.062, 0]}>
        <boxGeometry args={[length, 0.012, 0.09]} />
        <meshStandardMaterial color={palette["cyan-soft"]} />
      </mesh>
      <mesh position-y={-0.07}>
        <cylinderGeometry args={[0.13, 0.13, 0.32, 24]} />
        <meshStandardMaterial color={palette.ink} />
      </mesh>
      <mesh position-y={0.1}>
        <cylinderGeometry args={[0.076, 0.085, 0.025, 24]} />
        <meshStandardMaterial color={palette["blue-soft"]} />
      </mesh>
    </>
  )
})

export default function MujocoArmScene({
  angles,
  target,
}: {
  angles: JointAngles
  target: JointAngles
}) {
  const palette = useScenePalette()
  const { x, y } = planar3rTrig(lengths, target)
  // MuJoCo (x, y, z) maps to Three.js (x, z, -y). Each angle is relative
  // to the preceding link, so the child transforms accumulate the rotations.
  return (
    <ModelViewport
      name="평면 3R 로봇 팔"
      start={{ yaw: -0.3, pitch: 1.08 }}
      caption={
        <p>
          파란 점은 End-effector의 현재 위치이고 주황색 고리는 목표 위치입니다.
          빨간 화살표는 +x, 초록 화살표는 +y를 가리킵니다. 격자 한 칸은 0.5
          m입니다.
        </p>
      }
    >
      <group scale={1.08}>
        <Base />
        <group position-y={shoulder} rotation-y={angles[0]}>
          <Link length={lengths[0]} />
          <group position={[lengths[0], rise, 0]} rotation-y={angles[1]}>
            <Link length={lengths[1]} />
            <group position={[lengths[1], rise, 0]} rotation-y={angles[2]}>
              <Link length={lengths[2]} />
              <mesh position-x={lengths[2]} renderOrder={2}>
                <sphereGeometry args={[0.1, 20, 16]} />
                <meshBasicMaterial color={palette.blue} depthTest={false} />
              </mesh>
            </group>
          </group>
        </group>
        <mesh
          position={[x, shoulder + 2 * rise, -y]}
          rotation-x={-quarterTurn}
          renderOrder={1}
        >
          <torusGeometry args={[0.18, 0.031, 8, 40]} />
          <meshBasicMaterial color={palette.orange} depthTest={false} />
        </mesh>
      </group>
    </ModelViewport>
  )
}
