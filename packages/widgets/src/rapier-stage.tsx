"use client"

/**
 * The picture and the clock of an experiment in the physics engine Rapier. The world moves in
 * fixed steps, so a run gives the same numbers on every device and in the tests.
 */

import { useScenePalette } from "./use-scene-palette"
import { useEffect, useRef, type ReactNode, type RefObject } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import {
  CuboidCollider,
  Physics,
  RigidBody,
  useRapier,
  type RapierRigidBody,
} from "@react-three/rapier"
import type { DirectionalLight, Group } from "three"
import { OrbitCamera, type OrbitCommand } from "./orbit-camera"
import { CameraToolbar } from "./camera-toolbar"

type Vec3 = [number, number, number]

/** Seconds of the experiment per physics step. */
export const TIME_STEP = 1 / 240

function Clock({
  running,
  rate,
  onReady,
}: {
  running: boolean
  rate: number
  onReady?: () => void
}) {
  const { step } = useRapier()
  useEffect(() => {
    onReady?.()
  }, [onReady])
  // After a pause of the browser the first frame is long: do not jump ahead.
  useFrame((_, delta) => {
    if (running) step(Math.min(delta, 0.05) * rate)
  })
  return null
}

interface WorldProps {
  onReady?: () => void
  /** A new number starts again from the first state. */
  run: number
  running: boolean
  /** Seconds of the experiment per second on the clock. */
  rate?: number
  children: ReactNode
}

/**
 * A world that this file steps by hand: `paused` stops the clock of the library. The last two
 * settings make the contacts stiffer than in a game: a body at rest sinks 0.03 mm, not 1.3 mm.
 *
 * Put the carried body before its supports among the children. In 0.19.2 the engine keeps old
 * contact points on the body that was created later, so a stick that slides slowly over an older
 * finger would keep its first contact point.
 */
export function RapierWorld({
  onReady,
  run,
  running,
  rate = 1,
  children,
}: WorldProps) {
  return (
    <Physics
      key={run}
      paused
      timeStep={TIME_STEP}
      numSolverIterations={8}
      interpolate={false}
      allowedLinearError={1e-5}
      contactNaturalFrequency={120}
    >
      <Clock onReady={onReady} running={running} rate={rate} />
      {children}
    </Physics>
  )
}

/** The ground at the height `y`, `2 * half` metres wide. */
export function Floor({
  y,
  half = 4,
  friction,
}: {
  y: number
  half?: number
  friction: number
}) {
  const palette = useScenePalette()
  return (
    <RigidBody type="fixed" colliders={false} position={[0, y - 0.05, 0]}>
      <CuboidCollider args={[half, 0.05, half]} friction={friction} />
      <mesh receiveShadow>
        <boxGeometry args={[2 * half, 0.1, 2 * half]} />
        <meshStandardMaterial color={palette["blue-soft"]} />
      </mesh>
    </RigidBody>
  )
}

interface View {
  camera: Vec3
  /** The point in the middle of the picture. */
  target: Vec3
  /** Position of the lamp and half the width that its shadows cover. */
  light: { position: Vec3; reach: number }
  /** Camera and lamp move with this body along x. */
  follow?: RefObject<RapierRigidBody | null>
}

/** Comes after the clock in the tree, so it sees the bodies where the last step put them. */
function Lamp({ light, follow }: View) {
  const palette = useScenePalette()
  const group = useRef<Group>(null)
  useFrame(() => {
    const x = follow?.current?.translation().x ?? 0
    if (group.current) group.current.position.x = x
  })
  const aim = (lamp: DirectionalLight | null) => {
    if (lamp && group.current) group.current.add(lamp.target)
  }
  return (
    <group ref={group}>
      <directionalLight
        ref={aim}
        castShadow
        position={light.position}
        intensity={2.4 * palette.brightness}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-light.reach}
        shadow-camera-right={light.reach}
        shadow-camera-top={light.reach}
        shadow-camera-bottom={-light.reach}
      />
    </group>
  )
}

export function RapierStage({
  onReady,
  label,
  children,
  run,
  running,
  rate,
  ...view
}: WorldProps & View & { /** For screen readers. */ label: string }) {
  const palette = useScenePalette()
  const command = useRef<OrbitCommand | null>(null)
  const { camera, target } = view
  const distance = Math.hypot(...camera.map((v, i) => v - target[i]!))
  return (
    <>
      <div className="stage" role="group" aria-label={label}>
        <Canvas
          shadows
          frameloop={running ? "always" : "demand"}
          dpr={[1, 2]}
          camera={{ position: camera, fov: 35, near: 0.05, far: 20 }}
          onCreated={({ camera: eye }) => eye.lookAt(...target)}
        >
          <color attach="background" args={[palette.bg]} />
          <fog attach="fog" args={[palette.bg, 3 * distance, 5 * distance]} />
          <hemisphereLight
            color="white"
            groundColor={palette.grid}
            intensity={1.9 * palette.brightness}
          />
          <RapierWorld
            onReady={onReady}
            run={run}
            running={running}
            rate={rate}
          >
            {children}
            <Lamp {...view} />
          </RapierWorld>
          <OrbitCamera
            command={command}
            label={label}
            position={camera}
            target={target}
            followX={
              view.follow
                ? () => view.follow?.current?.translation().x ?? 0
                : undefined
            }
            maxPolarAngle={Math.PI / 2}
          />
        </Canvas>
      </div>
      <CameraToolbar onAction={(action) => command.current?.(action)} />
      <style jsx>{`
        .stage {
          height: clamp(13rem, 60cqi, 22rem);
          overflow: hidden;
          background: var(--study-bg);
          border: 1px solid var(--fr-border);
          border-radius: 0.5rem;
        }
        .stage:focus-within {
          outline: 3px solid var(--study-accent);
          outline-offset: -3px;
        }
      `}</style>
    </>
  )
}
