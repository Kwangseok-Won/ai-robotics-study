"use client"

import { useScenePalette } from "./use-scene-palette"
import { useRef, useState, type ReactNode } from "react"
import { Canvas, extend } from "@react-three/fiber"
import { CatmullRomCurve3, Vector3 } from "three"
import { ParametricGeometry } from "three/addons/geometries/ParametricGeometry.js"
import type { Vec3 } from "@workspace/kinematics/se3"
import { OrbitCamera, type OrbitCommand } from "./orbit-camera"
import { CameraToolbar } from "./camera-toolbar"
import { webGLAvailable } from "./webgl"

export const SurfaceGeometry = extend(ParametricGeometry)
export const samples = (f: (t: number) => Vec3) =>
  Array.from({ length: 65 }, (_, i) => f(i / 64))

export function Curve({
  points,
  color,
  radius = 0.035,
}: {
  points: Vec3[]
  color: string
  radius?: number
}) {
  const path = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
  return (
    <mesh>
      <tubeGeometry args={[path, 64, radius, 8]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

export function Grid({
  segments,
  color,
}: {
  segments: number[]
  color?: string
}) {
  const palette = useScenePalette()
  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[new Float32Array(segments), 3]}
        />
      </bufferGeometry>
      <lineBasicMaterial color={color ?? palette.line} toneMapped={false} />
    </lineSegments>
  )
}

export function ModelViewport({
  name,
  start,
  views = [],
  header,
  children,
  caption,
}: {
  name: string
  start: { yaw: number; pitch: number }
  /** Extra buttons that turn the model to a named view. */
  views?: readonly { label: string; yaw: number; pitch: number }[]
  header?: ReactNode
  children: ReactNode
  caption: ReactNode
}) {
  const palette = useScenePalette()
  const [available, setAvailable] = useState(webGLAvailable)
  const command = useRef<OrbitCommand | null>(null)
  if (!available)
    return (
      <p role="status">
        이 브라우저에서 WebGL 2를 사용할 수 없습니다. 위의 그림과 설명을
        참고하세요.
      </p>
    )
  return (
    <section className="explorer" aria-label={name + " 3D 모형"}>
      {header && <div className="choices">{header}</div>}
      <div className="viewport">
        <Canvas
          orthographic
          frameloop="demand"
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 12], zoom: 60 }}
          onCreated={({ gl }) =>
            gl.domElement.addEventListener(
              "webglcontextlost",
              () => setAvailable(false),
              { once: true }
            )
          }
        >
          <ambientLight intensity={1.2 * palette.brightness} />
          <directionalLight
            position={[4, 7, 5]}
            intensity={2.2 * palette.brightness}
          />
          <directionalLight
            position={[-5, 1, -2]}
            intensity={1.1 * palette.brightness}
          />
          <OrbitCamera
            command={command}
            label={name}
            position={[0, 0, 12]}
            start={start}
          />
          {children}
        </Canvas>
      </div>
      <CameraToolbar
        onAction={(action) => command.current?.(action)}
        resetLabel="시점 초기화"
      />
      <div className="tools">
        드래그하거나 방향키로 돌려 보세요.
        <span className="views">
          {views.map(({ label, yaw, pitch }) => (
            <button
              key={label}
              type="button"
              onClick={() => command.current?.({ yaw, pitch })}
            >
              {label}
            </button>
          ))}
        </span>
      </div>
      {caption}
      <style jsx>{`
        .explorer {
          background: var(--study-panel);
          color: var(--study-ink);
          padding: 0.875rem;
          border-radius: 0.75rem;
          font-size: 0.95rem;
          margin: 0.625rem 0;
        }
        .viewport {
          height: clamp(14rem, 56vw, 20rem);
          touch-action: none;
          cursor: grab;
          background: var(--study-bg);
          border-radius: 0.5rem;
          margin: 0.625rem 0;
          overflow: hidden;
        }
        .viewport:active {
          cursor: grabbing;
        }
        .viewport:focus-within {
          outline: 3px solid var(--study-accent);
          outline-offset: -3px;
        }
        .tools,
        .choices > :global(label) {
          display: flex;
          gap: 0.5rem;
          align-items: center;
          flex-wrap: wrap;
          justify-content: space-between;
        }
        .tools {
          font-size: 0.85rem;
          margin-bottom: 0.7rem;
        }
        .views {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        button,
        .choices > :global(label) > :global(select) {
          font: inherit;
          padding: 0.4rem 0.6rem;
          border-radius: 0.4rem;
          border: 1px solid var(--study-line);
          background: var(--study-bg);
          color: inherit;
          cursor: pointer;
          max-width: 100%;
        }
        .explorer > :global(p) {
          margin: 0.5rem 0 0;
          line-height: 1.55;
        }
      `}</style>
    </section>
  )
}
