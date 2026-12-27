"use client"

/** The stick on two fingers of Example 12.10 in Rapier. Metres, seconds, kilograms. */

import { useScenePalette } from "./use-scene-palette"
import { useMemo, useRef, type RefObject } from "react"
import {
  CapsuleCollider,
  CuboidCollider,
  RigidBody,
  useAfterPhysicsStep,
  useBeforePhysicsStep,
  type RapierRigidBody,
} from "@react-three/rapier"
import {
  STICK_LENGTH,
  STICK_START,
  STICK_STOP,
} from "@workspace/kinematics/manipulation"
import { Floor, RapierStage, TIME_STEP } from "./rapier-stage"

const FRICTION = 0.5
const STICK = { height: 0.015, depth: 0.04, mass: 0.2 }
const FINGER = { radius: 0.015, half: 0.08, z: 0.06 }
const FLOOR = -0.4
/** The stick settles on the fingers before the right one starts. */
const REST_STEPS = 12
/** How fast the finger closes in on the hand of the learner, per second, and its limit. */
const FOLLOW = 25
const TOP_SPEED = 3

export interface StickSample {
  /** Seconds since the finger started. */
  time: number
  right: number
  /** Speed of the right finger to the left. */
  speed: number
  center: number
  /** The stick neither slides nor turns. */
  still: boolean
  fell: "left" | "right" | null
}

/** A constant speed in m/s, or the place in metres to which the learner drags the finger. */
export type Drive = { speed: number } | { hand: RefObject<number> }

function Ruler() {
  const palette = useScenePalette()
  const ticks = useMemo(() => {
    const { height, depth } = STICK
    const lines: number[] = []
    for (let i = 1; i < 100; i++) {
      const x = i / 100 - STICK_LENGTH / 2
      const reach = depth * (i % 10 === 0 ? 0.95 : i % 5 === 0 ? 0.55 : 0.32)
      lines.push(x, height / 2 + 2e-4, depth / 2)
      lines.push(x, height / 2 + 2e-4, depth / 2 - reach)
    }
    return new Float32Array(lines)
  }, [])
  return (
    <>
      <mesh castShadow>
        <boxGeometry args={[STICK_LENGTH, STICK.height, STICK.depth]} />
        <meshStandardMaterial color={palette["yellow-soft"]} roughness={0.7} />
      </mesh>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[ticks, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={palette.ink} toneMapped={false} />
      </lineSegments>
      <mesh>
        <boxGeometry args={[0.012, STICK.height + 1e-3, STICK.depth + 1e-3]} />
        <meshStandardMaterial color={palette.red} />
      </mesh>
    </>
  )
}

function Finger({
  x,
  color,
  body,
}: {
  x: number
  color: string
  body?: RefObject<RapierRigidBody | null>
}) {
  return (
    <RigidBody
      ref={body}
      type="kinematicPosition"
      colliders={false}
      position={[x, -STICK.height / 2 - FINGER.radius, FINGER.z]}
    >
      <group rotation={[Math.PI / 2, 0, 0]}>
        <CapsuleCollider
          args={[FINGER.half, FINGER.radius]}
          friction={FRICTION}
        />
        <mesh castShadow>
          <capsuleGeometry args={[FINGER.radius, 2 * FINGER.half, 8, 24]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
      </group>
    </RigidBody>
  )
}

export function StickBodies({
  drive,
  onStep,
}: {
  drive: Drive
  onStep: (sample: StickSample) => void
}) {
  const palette = useScenePalette()
  const stick = useRef<RapierRigidBody>(null)
  const finger = useRef<RapierRigidBody>(null)
  const step = useRef(0)
  const place = useRef(STICK_START.right)
  const speed = useRef(0)
  const fell = useRef<StickSample["fell"]>(null)
  useBeforePhysicsStep(() => {
    step.current++
    if (step.current <= REST_STEPS) return
    const reach =
      "speed" in drive
        ? drive.speed
        : Math.min(TOP_SPEED, FOLLOW * (place.current - drive.hand.current))
    const next = Math.max(
      STICK_STOP,
      place.current - Math.max(-TOP_SPEED, reach) * TIME_STEP
    )
    speed.current = (place.current - next) / TIME_STEP
    place.current = next
    finger.current?.setNextKinematicTranslation({
      x: next,
      y: -STICK.height / 2 - FINGER.radius,
      z: FINGER.z,
    })
  })
  useAfterPhysicsStep(() => {
    if (!stick.current) return
    const { x, y } = stick.current.translation()
    // The stick turns about z only: z = sin(half the angle). More than 10 degrees is a fall.
    const tilted = Math.abs(stick.current.rotation().z) > 0.0872
    if (!fell.current && (tilted || y < -0.05))
      fell.current = x < STICK_START.left ? "left" : "right"
    onStep({
      time: Math.max(0, step.current - REST_STEPS) * TIME_STEP,
      right: place.current,
      speed: speed.current,
      center: x,
      still:
        Math.abs(stick.current.linvel().x) < 1e-3 &&
        Math.abs(stick.current.angvel().z) < 1e-2,
      fell: fell.current,
    })
  })
  return (
    <>
      <RigidBody
        ref={stick}
        colliders={false}
        canSleep={false}
        position={[STICK_START.center, 0, 0]}
      >
        <CuboidCollider
          args={[STICK_LENGTH / 2, STICK.height / 2, STICK.depth / 2]}
          mass={STICK.mass}
          friction={FRICTION}
        />
        <Ruler />
      </RigidBody>
      <Finger x={STICK_START.left} color={palette.blue} />
      <Finger x={STICK_START.right} color={palette.violet} body={finger} />
      <Floor y={FLOOR} friction={FRICTION} />
    </>
  )
}

export default function StickScene({
  onReady,
  run,
  running,
  rate,
  drive,
  label,
  onStep,
}: {
  onReady: () => void
  run: number
  running: boolean
  rate: number
  drive: Drive
  label: string
  onStep: (sample: StickSample) => void
}) {
  return (
    <RapierStage
      onReady={onReady}
      label={label}
      run={run}
      running={running}
      rate={rate}
      camera={[0.32, 0.85, 1.4]}
      target={[0.32, -0.09, 0]}
      light={{ position: [0.7, 2, 0.9], reach: 1.3 }}
    >
      <StickBodies drive={drive} onStep={onStep} />
    </RapierStage>
  )
}
