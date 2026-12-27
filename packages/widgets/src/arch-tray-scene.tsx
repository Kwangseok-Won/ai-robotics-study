"use client"

/** The arch of Example 12.11 in Rapier, on a tray that accelerates to the left. */

import { useScenePalette } from "./use-scene-palette"
import { useMemo, useRef } from "react"
import {
  ConvexHullCollider,
  CuboidCollider,
  RigidBody,
  useAfterPhysicsStep,
  useBeforePhysicsStep,
  type RapierRigidBody,
} from "@react-three/rapier"
import {
  Color,
  ExtrudeGeometry,
  RepeatWrapping,
  Shape,
  SRGBColorSpace,
} from "three"
import { ARCH } from "@workspace/kinematics/manipulation"
import { Floor, RapierStage, TIME_STEP } from "./rapier-stage"

const G = 9.81
/** Short side of a stone and the depth of the arch, in metres. */
const UNIT = 0.05
const DEPTH = 0.06
const DENSITY = 2000
const TRAY = { half: 0.175, height: 0.01, depth: 0.15, above: 0.12 }
/** The stones settle before the tray starts. */
const REST_STEPS = 60
/** The tray speeds up for this long, in seconds, and then keeps its speed. */
const PUSH_TIME = 1
/** The run goes on for this long after the push or the fall. */
const AFTER = 0.3
/** The arch has fallen when a stone has moved this far on the tray, in metres. */
const LOST = 0.02

/** Width of the striped ground, in metres. A light and a dark stripe take 20 cm. */
const ROAD = 18

function StripedGround() {
  const palette = useScenePalette()
  // The pattern moves past the tray in 20 cm periods, even after a colour change.
  const stripes = useMemo(() => {
    const bytes = new Uint8Array(8)
    const pixels = new DataView(bytes.buffer)
    pixels.setUint32(0, new Color(palette["blue-soft"]).getHex() * 256 + 255)
    pixels.setUint32(4, new Color(palette.grid).getHex() * 256 + 255)
    return bytes
  }, [palette])
  return (
    <mesh
      receiveShadow
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -TRAY.above + 1e-3, 0]}
    >
      <planeGeometry args={[ROAD, ROAD]} />
      <meshStandardMaterial>
        <dataTexture
          attach="map"
          args={[stripes, 2, 1]}
          colorSpace={SRGBColorSpace}
          wrapS={RepeatWrapping}
          repeat-x={ROAD / 0.2}
          needsUpdate
        />
      </meshStandardMaterial>
    </mesh>
  )
}

/** Shape of each stone about its centre of mass. */
const STONES = ARCH.map(({ corners, center }) => {
  const outline = corners.map(([x, y]) => [
    (x - center[0]) * UNIT,
    (y - center[1]) * UNIT,
  ]) as [number, number][]
  const shape = new Shape()
  outline.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
  const geometry = new ExtrudeGeometry(shape, {
    depth: DEPTH,
    bevelEnabled: false,
  })
  geometry.translate(0, 0, -DEPTH / 2)
  return {
    start: [center[0] * UNIT, center[1] * UNIT, 0] as [number, number, number],
    vertices: new Float32Array(
      outline.flatMap(([x, y]) => [x, y, -DEPTH / 2, x, y, DEPTH / 2])
    ),
    geometry,
  }
})

export interface ArchSample {
  /** Seconds since the tray started. */
  time: number
  /** Distance and speed of the tray to the left. */
  travelled: number
  speed: number
  /** When the arch fell, or null. */
  fell: number | null
  /** true once there is nothing more to see. */
  over: boolean
}

export function ArchBodies({
  mu,
  acceleration,
  tray,
  onStep,
}: {
  mu: number
  /** Of the tray to the left, over g. */
  acceleration: number
  tray: React.RefObject<RapierRigidBody | null>
  onStep: (sample: ArchSample) => void
}) {
  const palette = useScenePalette()
  const stones = useRef<(RapierRigidBody | null)[]>([])
  const step = useRef(0)
  const speed = useRef(0)
  const travelled = useRef(0)
  const fell = useRef<number | null>(null)
  useBeforePhysicsStep(() => {
    step.current++
    const time = (step.current - REST_STEPS) * TIME_STEP
    if (time <= 0) return
    if (time <= PUSH_TIME + 1e-9) speed.current += acceleration * G * TIME_STEP
    travelled.current += speed.current * TIME_STEP
    tray.current?.setNextKinematicTranslation({
      x: -travelled.current,
      y: 0,
      z: 0,
    })
  })
  useAfterPhysicsStep(() => {
    const time = Math.max(0, step.current - REST_STEPS) * TIME_STEP
    const base = tray.current?.translation().x ?? 0
    const lost = stones.current.some((stone, i) => {
      if (!stone) return false
      const { x, y } = stone.translation()
      const { start } = STONES[i]!
      return Math.hypot(x - base - start[0], y - start[1]) > LOST
    })
    if (lost && fell.current === null) fell.current = time
    onStep({
      time,
      travelled: travelled.current,
      speed: speed.current,
      fell: fell.current,
      over: time > (fell.current ?? PUSH_TIME) + AFTER,
    })
  })
  return (
    <>
      {STONES.map(({ start, vertices, geometry }, i) => (
        <RigidBody
          key={i}
          ref={(body) => {
            stones.current[i] = body
          }}
          colliders={false}
          canSleep={false}
          position={start}
        >
          <ConvexHullCollider
            args={[vertices]}
            density={DENSITY}
            friction={mu}
          />
          <mesh castShadow receiveShadow geometry={geometry}>
            <meshStandardMaterial
              color={i === 2 ? palette.yellow : palette.orange}
              roughness={0.85}
            />
          </mesh>
        </RigidBody>
      ))}
      <RigidBody ref={tray} type="kinematicPosition" colliders={false}>
        <CuboidCollider
          args={[TRAY.half, TRAY.height / 2, TRAY.depth / 2]}
          position={[0, -TRAY.height / 2, 0]}
          friction={mu}
        />
        <mesh castShadow receiveShadow position={[0, -TRAY.height / 2, 0]}>
          <boxGeometry args={[2 * TRAY.half, TRAY.height, TRAY.depth]} />
          <meshStandardMaterial color={palette.muted} roughness={0.6} />
        </mesh>
      </RigidBody>
      <Floor y={-TRAY.above} half={ROAD / 2} friction={0.5} />
      <StripedGround />
    </>
  )
}

export default function ArchScene({
  onReady,
  run,
  running,
  rate,
  mu,
  acceleration,
  label,
  onStep,
}: {
  onReady: () => void
  run: number
  running: boolean
  rate: number
  mu: number
  acceleration: number
  label: string
  onStep: (sample: ArchSample) => void
}) {
  const tray = useRef<RapierRigidBody>(null)
  return (
    <RapierStage
      onReady={onReady}
      label={label}
      run={run}
      running={running}
      rate={rate}
      camera={[0.12, 0.24, 0.62]}
      target={[0, 0.02, 0]}
      light={{ position: [0.35, 0.9, 0.5], reach: 0.35 }}
      follow={tray}
    >
      <ArchBodies
        mu={mu}
        acceleration={acceleration}
        tray={tray}
        onStep={onStep}
      />
    </RapierStage>
  )
}
