import { useRef } from "react"
import { Canvas } from "@react-three/fiber"
import {
  CapsuleCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useBeforePhysicsStep,
  type RapierRigidBody,
} from "@react-three/rapier"

const SPEED = 0.1 // m/s
const TIME_STEP = 1 / 240 // s
const FRICTION = 0.5

function Stick() {
  return (
    <RigidBody position={[0.5, 0, 0]} colliders={false} canSleep={false}>
      <CuboidCollider
        args={[0.5, 0.0075, 0.02]} // half of 1 m, 1.5 cm and 4 cm
        mass={0.2}
        friction={FRICTION}
      />
      <mesh>
        <boxGeometry args={[1, 0.015, 0.04]} />
        <meshStandardMaterial color="#e8c98f" />
      </mesh>
    </RigidBody>
  )
}

function Finger({ from, to }: { from: number; to: number }) {
  const body = useRef<RapierRigidBody>(null)
  const x = useRef(from)
  useBeforePhysicsStep(() => {
    x.current = Math.max(to, x.current - SPEED * TIME_STEP)
    body.current?.setNextKinematicTranslation({
      x: x.current,
      y: -0.0225,
      z: 0,
    })
  })
  return (
    <RigidBody
      ref={body}
      type="kinematicPosition"
      position={[from, -0.0225, 0]}
      rotation={[Math.PI / 2, 0, 0]}
      colliders={false}
    >
      <CapsuleCollider args={[0.05, 0.015]} friction={FRICTION} />
      <mesh>
        <capsuleGeometry args={[0.015, 0.1]} />
        <meshStandardMaterial color="#2563eb" />
      </mesh>
    </RigidBody>
  )
}

export function StickWorld() {
  return (
    <Physics
      timeStep={TIME_STEP}
      numSolverIterations={8}
      allowedLinearError={1e-5}
      contactNaturalFrequency={120}
    >
      <Stick />
      <Finger from={0.1} to={0.1} />
      <Finger from={0.6} to={0.14} />
    </Physics>
  )
}

export default function StickOnFingers() {
  return (
    <Canvas
      style={{ height: "60vh" }}
      camera={{ position: [0.35, 0.3, 1.2], rotation: [-0.25, 0, 0], fov: 40 }}
    >
      <hemisphereLight intensity={3} />
      <StickWorld />
    </Canvas>
  )
}
