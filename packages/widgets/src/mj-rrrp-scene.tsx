"use client"

import { useScenePalette } from "./use-scene-palette"
import { memo } from "react"
import { Color } from "three"
import type { RrrpJoints, Vec3 } from "@workspace/kinematics"
import { ModelViewport } from "./model-viewport"
import { ARM, scene } from "./yolo-arm-data"

const [l1, l2, l3] = ARM.lengths
// Keep the actual detection colours distinct from the annotation palette.
const colors: Record<string, string> = {
  apple: "#d94b46",
  orange: "#ff9e18",
  ball: "#a1cb2d",
  bottle: "#32916d",
  cup: "#eef8ff",
  banana: "#f2cc33",
}

// Map the lesson's (x,y,z) to Three.js (-y,z,-x), keeping +x away from the viewer.
const position = ([x, y, z]: Vec3): Vec3 => [-y, z, -x]

const Table = memo(function Table() {
  const palette = useScenePalette()
  // The pale 2D fill alone nearly disappears against the black backdrop.
  const wood = new Color(palette["orange-soft"]).lerp(
    new Color(palette.orange),
    0.22
  )
  return (
    <>
      <mesh name="tabletop" position={[0, -0.02, -0.4]}>
        <boxGeometry args={[0.8, 0.04, 0.9]} />
        <meshStandardMaterial color={wood} />
      </mesh>
      <mesh position-y={0.075}>
        <cylinderGeometry args={[0.06, 0.06, 0.15, 24]} />
        <meshStandardMaterial color={palette.ink} />
      </mesh>
      {scene.objects.map(({ name, graspPoint }) => (
        <mesh
          key={name}
          position={position(graspPoint)}
          rotation={
            name === "banana" ? [-Math.PI / 2, 0, Math.PI / 6] : [0, 0, 0]
          }
        >
          {name === "banana" ? (
            <capsuleGeometry args={[0.02, 0.16, 4, 12]} />
          ) : name === "bottle" || name === "cup" ? (
            <cylinderGeometry args={[0.04, 0.04, 2 * graspPoint[2], 20]} />
          ) : (
            <sphereGeometry args={[graspPoint[2], 20, 12]} />
          )}
          <meshStandardMaterial color={colors[name]} />
          {name === "cup" && (
            <mesh
              name="cup rim"
              position-y={graspPoint[2] + 0.0005}
              rotation-x={-Math.PI / 2}
            >
              <ringGeometry args={[0.029, 0.04, 20]} />
              <meshBasicMaterial color={palette.line} />
            </mesh>
          )}
        </mesh>
      ))}
    </>
  )
})

const Link = memo(function Link({ length }: { length: number }) {
  const palette = useScenePalette()
  return (
    <>
      <mesh position-z={-length / 2}>
        <boxGeometry args={[0.046, 0.04, length]} />
        <meshStandardMaterial color={palette.blue} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.038, 0.038, 0.064, 20]} />
        <meshStandardMaterial color={palette.ink} />
      </mesh>
    </>
  )
})

export default function RrrpScene({
  joints: [a, b, c, d],
  goal,
}: {
  joints: RrrpJoints
  goal: Vec3
}) {
  const palette = useScenePalette()
  return (
    <ModelViewport
      name="RRRP 로봇 팔"
      start={{ yaw: -0.55, pitch: 0.68 }}
      caption={
        <p>
          파란 점은 End-effector이고 주황색 고리는 목표입니다. 탁자 위 물체의
          모양은 단순화했습니다.
        </p>
      }
    >
      <group scale={3.35} position={[0, -0.4, 0.34]}>
        <Table />
        <group position-y={0.175} rotation-y={a}>
          <Link length={l1} />
          <group position={[0, 0.045, -l1]} rotation-y={b}>
            <Link length={l2} />
            <group position-z={-l2} rotation-y={c}>
              <Link length={l3} />
              <group position={[0, ARM.toolHeight - 0.22 - d, -l3]}>
                <mesh position-y={0.158}>
                  <cylinderGeometry args={[0.009, 0.009, 0.184, 16]} />
                  <meshStandardMaterial color={palette.ink} />
                </mesh>
                <mesh position-y={0.066}>
                  <boxGeometry args={[0.136, 0.012, 0.024]} />
                  <meshStandardMaterial color={palette.ink} />
                </mesh>
                {[-0.062, 0.062].map((x) => (
                  <mesh key={x} position={[x, 0.032, 0]}>
                    <boxGeometry args={[0.008, 0.064, 0.016]} />
                    <meshStandardMaterial color={palette.ink} />
                  </mesh>
                ))}
                <mesh renderOrder={2}>
                  <sphereGeometry args={[0.018, 20, 12]} />
                  <meshBasicMaterial color={palette.blue} depthTest={false} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
        <mesh
          position={position(goal)}
          rotation-x={-Math.PI / 2}
          renderOrder={1}
        >
          <torusGeometry args={[0.055, 0.008, 8, 36]} />
          <meshBasicMaterial color={palette.orange} depthTest={false} />
        </mesh>
      </group>
    </ModelViewport>
  )
}
