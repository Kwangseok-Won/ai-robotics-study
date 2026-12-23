"use client"

import { useRef, useState, type ReactNode } from "react"
import { Canvas, extend, useThree } from "@react-three/fiber"
import { CatmullRomCurve3, Vector3 } from "three"
import { ParametricGeometry } from "three/addons/geometries/ParametricGeometry.js"
import type { Vec3 } from "@workspace/kinematics/se3"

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
  color = "#59819a",
}: {
  segments: number[]
  color?: string
}) {
  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[new Float32Array(segments), 3]}
        />
      </bufferGeometry>
      <lineBasicMaterial color={color} />
    </lineSegments>
  )
}

function ResponsiveModel({ children }: { children: ReactNode }) {
  const viewport = useThree((state) => state.viewport)
  return (
    <group scale={Math.min(viewport.width, viewport.height) / 6.15}>
      {children}
    </group>
  )
}

export function webGLAvailable() {
  if (typeof document === "undefined") return false
  const gl = document.createElement("canvas").getContext("webgl2")
  gl?.getExtension("WEBGL_lose_context")?.loseContext()
  return !!gl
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
  const [available, setAvailable] = useState(webGLAvailable)
  // Follow the model's framing until the learner starts dragging or rotating.
  const [manualView, setManualView] = useState<typeof start | null>(null)
  const view = manualView ?? start
  const pointer = useRef<{ x: number; y: number; id: number } | null>(null)
  function rotate(dx: number, dy: number) {
    setManualView((current) => {
      const { yaw, pitch } = current ?? start
      return {
        yaw: yaw + dx,
        pitch: Math.max(-1.55, Math.min(1.55, pitch + dy)),
      }
    })
  }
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
      <div
        className="viewport"
        role="group"
        aria-label={name + " 회전"}
        tabIndex={0}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          pointer.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
        }}
        onLostPointerCapture={() => {
          pointer.current = null
        }}
        onPointerMove={(e) => {
          const p = pointer.current
          if (p?.id !== e.pointerId) return
          rotate((e.clientX - p.x) * 0.015, (p.y - e.clientY) * 0.015)
          p.x = e.clientX
          p.y = e.clientY
        }}
        onKeyDown={(e) => {
          const dx =
            Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft")
          const dy = Number(e.key === "ArrowUp") - Number(e.key === "ArrowDown")
          if (dx || dy) {
            e.preventDefault()
            rotate(dx * 0.18, dy * 0.18)
          }
        }}
      >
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
          <ambientLight intensity={1.2} />
          <directionalLight position={[4, 7, 5]} intensity={2.2} />
          <directionalLight position={[-5, 1, -2]} intensity={1.1} />
          <ResponsiveModel>
            <group rotation={[view.pitch, view.yaw, 0]}>{children}</group>
          </ResponsiveModel>
        </Canvas>
      </div>
      <div className="tools">
        드래그하거나 방향키로 돌려 보세요.
        <span className="views">
          {views.map(({ label, yaw, pitch }) => (
            <button
              key={label}
              type="button"
              onClick={() => setManualView({ yaw, pitch })}
            >
              {label}
            </button>
          ))}
          <button type="button" onClick={() => setManualView(null)}>
            시점 초기화
          </button>
        </span>
      </div>
      {caption}
      <style jsx>{`
        .explorer {
          background: #eef5fa;
          color: #172e42;
          padding: 0.875rem;
          border-radius: 0.75rem;
          font-size: 0.95rem;
          margin: 0.625rem 0;
        }
        .viewport {
          height: clamp(14rem, 56vw, 20rem);
          touch-action: none;
          cursor: grab;
          background: linear-gradient(#fff, #f4f9fc);
          border-radius: 0.5rem;
          margin: 0.625rem 0;
          overflow: hidden;
        }
        .viewport:active {
          cursor: grabbing;
        }
        .viewport:focus-visible {
          outline: 3px solid #195db2;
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
          border: 1px solid #879db1;
          background: white;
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
