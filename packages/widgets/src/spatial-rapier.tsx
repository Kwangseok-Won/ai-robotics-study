"use client"

import { useScenePalette } from "./use-scene-palette"
import { Suspense, useEffect, useRef, useState } from "react"
import { Canvas } from "@react-three/fiber"
import {
  BallCollider,
  Physics,
  RigidBody,
  useRapier,
  type RapierRigidBody,
} from "@react-three/rapier"
import type { Collider } from "@dimforge/rapier3d-compat"
import { BackSide } from "three"
import { OrbitCamera, type OrbitCommand } from "./orbit-camera"
import { CameraToolbar } from "./camera-toolbar"
import { formatValue } from "./sample-data"
import { SpatialGeometry, scenePoint } from "./spatial-geometry"
import type { Diagram, Point } from "./spatial-types"
import type { ViewStatus } from "./twin-panel"
import { webGLAvailable } from "./webgl"
import styles from "./robot-digital-twin.module.css"

// One grid interval in the normalized view. The marker has no physical extent.
const range = 0.25
const tick = 1 / 60
type Reading = { distance: number; zone: "안" | "경계" | "밖" }
type Status = (value: ViewStatus) => void

/** Step only when a control changes. There is no elapsed simulation time between
 * samples: the prescribed position comes from the lesson, not an integrated velocity. */
export function Probe({
  diagram,
  origin,
  report,
  onStatus,
}: {
  diagram: Diagram
  origin: Point | null
  report: (reading: Reading) => void
  onStatus: Status
}) {
  const palette = useScenePalette()
  const body = useRef<RapierRigidBody>(null)
  const sensor = useRef<Collider>(null)
  const { step } = useRapier()
  const [initial] = useState(() => scenePoint(diagram.focus, diagram))
  useEffect(() => {
    const marker = body.current
    if (!marker) return
    const [x, y, z] = scenePoint(diagram.focus, diagram)
    marker.setNextKinematicTranslation({ x, y, z })
    step(tick)
    const ball = sensor.current
    if (origin && ball) {
      const point = marker.translation()
      const center = ball.translation()
      const distance = Math.hypot(
        point.x - center.x,
        point.y - center.y,
        point.z - center.z
      )
      // Rapier stores coordinates in f32. Don't flip a boundary point on a rounding error.
      report({
        distance: distance * diagram.radius,
        zone:
          Math.abs(distance - range) < 1e-6
            ? "경계"
            : ball.containsPoint(point)
              ? "안"
              : "밖",
      })
    }
    onStatus("ready")
  }, [step, diagram, origin, report, onStatus])

  return (
    <>
      <RigidBody
        ref={body}
        type="kinematicPosition"
        position={initial}
        colliders={false}
      >
        <mesh>
          <sphereGeometry args={[0.065, 24, 16]} />
          <meshStandardMaterial
            color={palette.orange}
            emissive={palette.orange}
            emissiveIntensity={0.15}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.076, 24, 16]} />
          <meshBasicMaterial color={palette.bg} side={BackSide} />
        </mesh>
      </RigidBody>
      {origin && (
        <RigidBody
          type="fixed"
          position={scenePoint(origin, diagram)}
          colliders={false}
        >
          <BallCollider ref={sensor} args={[range]} sensor />
          <mesh>
            <sphereGeometry args={[range, 16, 10]} />
            <meshBasicMaterial
              color={palette.cyan}
              transparent
              opacity={0.32}
              wireframe
              depthWrite={false}
            />
          </mesh>
        </RigidBody>
      )}
    </>
  )
}

export default function SpatialRapier({
  diagram,
  label,
  ready,
  onStatus,
}: {
  diagram: Diagram
  label: string
  ready: boolean
  onStatus: Status
}) {
  const palette = useScenePalette()
  const [available] = useState(webGLAvailable)
  const [origin, setOrigin] = useState<Point | null>(null)
  const [reading, setReading] = useState<Reading | null>(null)
  const command = useRef<OrbitCommand | null>(null)
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = host.current
    if (!available || !element) {
      onStatus("error")
      return
    }
    const lost = () => onStatus("error")
    element.addEventListener("webglcontextlost", lost, true)
    return () => element.removeEventListener("webglcontextlost", lost, true)
  }, [available, onStatus])

  return (
    <>
      <div ref={host} className={styles.viewport}>
        {available && (
          <Canvas
            frameloop="demand"
            dpr={[1, 1.75]}
            camera={{ fov: 43, near: 0.01, far: 40 }}
          >
            <color attach="background" args={[palette.bg]} />
            <hemisphereLight
              color="white"
              groundColor={palette.grid}
              intensity={1.85 * palette.brightness}
            />
            <directionalLight
              position={[3, 6, 4]}
              intensity={2.25 * palette.brightness}
            />
            <OrbitCamera
              command={command}
              label={label}
              fit
              position={[1.15, 2.45, 2]}
              focus={scenePoint(diagram.focus, diagram)}
            />
            <Suspense fallback={null}>
              <SpatialGeometry diagram={diagram} />
              <Physics
                paused
                colliders={false}
                gravity={[0, 0, 0]}
                timeStep={tick}
                interpolate={false}
              >
                <Probe
                  diagram={diagram}
                  origin={origin}
                  report={setReading}
                  onStatus={onStatus}
                />
              </Physics>
            </Suspense>
          </Canvas>
        )}
        {!ready && (
          <div role="status" className={styles.message}>
            Rapier를 준비하고 있습니다.
          </div>
        )}
      </div>
      {ready && (
        <>
          <CameraToolbar
            onAction={(action) => command.current?.(action)}
            focusLabel="표시점 중심"
          >
            <button
              type="button"
              data-reference=""
              onClick={() => {
                setReading(null)
                setOrigin(origin ? null : diagram.focus)
              }}
            >
              {origin ? "기준점 지우기" : "기준점 찍기"}
            </button>
          </CameraToolbar>
          <div className={styles.probe} aria-live="polite">
            {origin && reading ? (
              <>
                <b data-zone={reading.zone}>
                  기준점에서 {formatValue(reading.distance, 4)} m · 감지 구역{" "}
                  {reading.zone}
                </b>
                <div>
                  그물 구의 반지름은 격자 한 칸(
                  {formatValue(diagram.radius * range, 4)} m)입니다. Rapier가
                  주황색 점의 중심이 구 안에 있는지 판정합니다.
                </div>
              </>
            ) : (
              <>
                주황색 점은 수업에서 계산한 위치를 따라갑니다. 기준점을 찍고
                아래 값을 바꾸면 두 위치 사이의 직선거리를 잴 수 있습니다.
              </>
            )}
          </div>
        </>
      )}
    </>
  )
}
