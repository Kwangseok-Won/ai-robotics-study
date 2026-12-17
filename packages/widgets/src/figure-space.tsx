"use client"

import { memo, useRef, useState } from "react"
import { Canvas, extend, useThree } from "@react-three/fiber"
import { CatmullRomCurve3, DoubleSide, Vector3 } from "three"
import { ParametricGeometry } from "three/addons/geometries/ParametricGeometry.js"
import {
  configurationPoint,
  imageCoordinates,
  potentialHeight,
  type CriticalPoint,
  type Space,
} from "@workspace/kinematics/figure-models"
import type { Vec3 } from "@workspace/kinematics/se3"

const SurfaceGeometry = extend(ParametricGeometry)
const blue = "#195db2"
const green = "#00735d"
const orange = "#c04c06"

function Dot({
  at,
  color = orange,
  radius = 0.105,
}: {
  at: Vec3
  color?: string
  radius?: number
}) {
  return (
    <mesh position={at}>
      <sphereGeometry args={[radius, 24, 16]} />
      <meshStandardMaterial color={color} roughness={0.4} />
    </mesh>
  )
}

function Curve({ points, color }: { points: Vec3[]; color: string }) {
  const path = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
  return (
    <mesh>
      <tubeGeometry args={[path, 64, 0.035, 8]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

function Grid({ segments }: { segments: number[] }) {
  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[new Float32Array(segments), 3]}
        />
      </bufferGeometry>
      <lineBasicMaterial color="#59819a" />
    </lineSegments>
  )
}

type Axis = {
  label: string
  min: number
  max: number
  initial: number
  step: number
  unit: string
}
const angle = (label: string, initial: number, min = 0, max = 360): Axis => ({
  label,
  min,
  max,
  step: 5,
  initial,
  unit: "°",
})
const distance = (label: string, initial: number): Axis => ({
  label,
  min: -2,
  max: 2,
  step: 0.1,
  initial,
  unit: "",
})
const spaces: Record<Space, { name: string; a: Axis; b: Axis }> = {
  torus: {
    name: "2R 로봇 팔 · 토러스",
    a: angle("첫째 각도", 0),
    b: angle("둘째 각도", 90),
  },
  sphere: {
    name: "구면 진자 · 구면",
    a: angle("경도", 30, -180, 180),
    b: angle("위도", 30, -90, 90),
  },
  plane: {
    name: "평면 위의 점",
    a: distance("가로 위치", 2),
    b: distance("세로 위치", 1),
  },
  cylinder: {
    name: "손잡이 · 원기둥",
    a: distance("직선 위치", 1),
    b: angle("회전각", 30),
  },
}
const potentials: Record<CriticalPoint, string> = {
  maximum: "최댓점",
  saddle: "안장점",
  minimum: "최솟점",
}
const depthAxis: Axis = {
  label: "점 P의 깊이 Z",
  min: 4,
  max: 10,
  step: 0.5,
  initial: 6,
  unit: "",
}
type Surface = (u: number, v: number) => Vec3
const samples = (f: (t: number) => Vec3) =>
  Array.from({ length: 65 }, (_, i) => f(i / 64))
const value = (axis: Axis, t: number) => axis.min + t * (axis.max - axis.min)

// Keep the mesh and grid fixed while the learner moves the two coordinate lines.
const SurfaceMesh = memo(function SurfaceMesh({
  shape,
}: {
  shape: Space | CriticalPoint
}) {
  let point: Surface
  if (shape === "maximum" || shape === "saddle" || shape === "minimum") {
    point = (u, v) => {
      const x = 2 * u - 1,
        y = 2 * v - 1
      return [1.65 * x, potentialHeight(shape, x, y), -1.65 * y]
    }
  } else {
    const { a, b } = spaces[shape]
    point = (u, v) => configurationPoint(shape, value(a, u), value(b, v))
  }
  const segments: number[] = []
  for (let i = 0; i <= 12; i++) {
    for (let j = 0; j < 48; j++) {
      const t = i / 12,
        s = j / 48,
        next = (j + 1) / 48
      segments.push(
        ...point(t, s),
        ...point(t, next),
        ...point(s, t),
        ...point(next, t)
      )
    }
  }
  return (
    <>
      <mesh>
        <SurfaceGeometry
          args={[
            (u: number, v: number, target: Vector3) =>
              target.set(...point(u, v)),
            48,
            48,
          ]}
        />
        <meshStandardMaterial
          side={DoubleSide}
          color="#b5ddef"
          polygonOffset
          polygonOffsetFactor={1}
          polygonOffsetUnits={1}
        />
      </mesh>
      <Grid segments={segments} />
      {(shape === "maximum" || shape === "saddle" || shape === "minimum") && (
        <>
          <Curve color={blue} points={samples((t) => point(t, 0.5))} />
          <Curve color={green} points={samples((t) => point(0.5, t))} />
          <Dot at={[0, 0, 0]} />
        </>
      )}
    </>
  )
})

const Configuration = memo(function Configuration({
  space,
  u,
  v,
}: {
  space: Space
  u: number
  v: number
}) {
  const { a, b } = spaces[space]
  return (
    <>
      <SurfaceMesh shape={space} />
      {(space !== "sphere" || Math.abs(v) !== 90) && (
        <Curve
          color={blue}
          points={samples((t) => configurationPoint(space, value(a, t), v))}
        />
      )}
      <Curve
        color={green}
        points={samples((t) => configurationPoint(space, u, value(b, t)))}
      />
      <Dot at={configurationPoint(space, u, v)} />
    </>
  )
})

const Projection = memo(function Projection({ depth }: { depth: number }) {
  const { x, y } = imageCoordinates(depth)
  const segments: number[] = []
  for (let i = -3; i <= 3; i++) segments.push(i, -2, -2, i, 2, -2)
  for (let j = -2; j <= 2; j++) segments.push(-3, j, -2, 3, j, -2)
  // The viewer looks along -z. In MIT's frame positive X points left.
  const point: Vec3 = [-6, 3, -depth]
  return (
    <group scale={0.4} position={[0.79, -0.38, 1.65]}>
      <mesh position={[0, 0, -2]}>
        <planeGeometry args={[6, 4]} />
        <meshBasicMaterial
          side={DoubleSide}
          color="#73bfeb"
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>
      <Grid segments={segments} />
      <Curve
        color="#718395"
        points={[
          [0, 0, 0],
          [0, 0, -depth],
        ]}
      />
      <Curve color={orange} points={[[0, 0, 0], point]} />
      <Dot at={[0, 0, 0]} color="#172e42" radius={0.18} />
      <Dot at={[-x, y, -2]} radius={0.2} />
      <Dot at={point} color={blue} radius={0.22} />
    </group>
  )
})

function Slider({
  axis,
  current,
  change,
}: {
  axis: Axis
  current: number
  change: (n: number) => void
}) {
  const { min, max, label, step, unit } = axis
  return (
    <label>
      {label}{" "}
      <b>
        {current}
        {unit}
      </b>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(event) => change(event.currentTarget.valueAsNumber)}
      />
      <style jsx>{`
        label {
          display: grid;
          grid-template-columns: auto 1fr;
          align-items: center;
          gap: 0 0.5rem;
        }
        b {
          font-variant-numeric: tabular-nums;
          text-align: right;
        }
        input {
          grid-column: 1/-1;
          width: 100%;
          height: 1.75rem;
          margin: 0;
          accent-color: #195db2;
        }
      `}</style>
    </label>
  )
}

function ResponsiveModel({ children }: { children: React.ReactNode }) {
  const viewport = useThree((state) => state.viewport)
  return (
    <group scale={Math.min(viewport.width, viewport.height) / 6.15}>
      {children}
    </group>
  )
}

function webGLAvailable() {
  const gl = document.createElement("canvas").getContext("webgl2")
  gl?.getExtension("WEBGL_lose_context")?.loseContext()
  return !!gl
}

function rounded(value: number) {
  return Number(value.toFixed(2))
}

export default function SpaceView({
  number,
}: {
  number: "table-2.2" | "columbia-4.2" | "mit-39.5"
}) {
  const topology = number === "table-2.2",
    projection = number === "mit-39.5"
  const [available, setAvailable] = useState(webGLAvailable)
  const [space, setSpace] = useState<Space>("torus")
  const [kind, setKind] = useState<CriticalPoint>("saddle")
  const [u, setU] = useState(spaces.torus.a.initial)
  const [v, setV] = useState(spaces.torus.b.initial)
  const [depth, setDepth] = useState(depthAxis.initial)
  const start = {
    yaw: projection ? 0.88 : topology ? -0.38 : -0.73,
    pitch: projection ? 0.3 : topology ? 0.56 : 0.78,
  }
  const [view, setView] = useState(start)
  const pointer = useRef<{ x: number; y: number; id: number } | null>(null)
  function rotate(dx: number, dy: number) {
    setView(({ yaw, pitch }) => ({
      yaw: yaw + dx,
      pitch: Math.max(-1.55, Math.min(1.55, pitch + dy)),
    }))
  }
  function selectSpace(key: Space) {
    setSpace(key)
    setU(spaces[key].a.initial)
    setV(spaces[key].b.initial)
  }
  if (!available)
    return (
      <p role="status">
        이 브라우저에서 WebGL 2를 사용할 수 없습니다. 위의 그림과 설명을
        참고하세요.
      </p>
    )
  const { column, row, bottomRow, x, y } = imageCoordinates(depth)
  const name = topology
    ? spaces[space].name
    : projection
      ? "핀홀 카메라"
      : potentials[kind]
  return (
    <section className="explorer" aria-label={name + " 3D 모형"}>
      {topology && (
        <label>
          형상공간{" "}
          <select
            value={space}
            onChange={(e) => selectSpace(e.target.value as Space)}
          >
            {Object.entries(spaces).map(([key, s]) => (
              <option value={key} key={key}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {!topology && !projection && (
        <label>
          중심의 모양{" "}
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as CriticalPoint)}
          >
            {Object.entries(potentials).map(([key, title]) => (
              <option value={key} key={key}>
                {title}
              </option>
            ))}
          </select>
        </label>
      )}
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
            <group rotation={[view.pitch, view.yaw, 0]}>
              {topology ? (
                <Configuration space={space} u={u} v={v} />
              ) : projection ? (
                <Projection depth={depth} />
              ) : (
                <SurfaceMesh shape={kind} />
              )}
            </group>
          </ResponsiveModel>
        </Canvas>
      </div>
      <div className="tools">
        드래그하거나 방향키로 돌려 보세요.
        <button type="button" onClick={() => setView(start)}>
          시점 초기화
        </button>
      </div>
      {topology ? (
        <>
          <Slider axis={spaces[space].a} current={u} change={setU} />
          <Slider axis={spaces[space].b} current={v} change={setV} />
          <p>
            {space === "sphere" && Math.abs(v) === 90
              ? "극에서는 경도를 바꿔도 점이 움직이지 않습니다."
              : "주황색 점은 첫째 좌표를 바꾸면 파란 선을, 둘째 좌표를 바꾸면 초록 선을 따라갑니다."}
          </p>
        </>
      ) : projection ? (
        <>
          <Slider axis={depthAxis} current={depth} change={setDepth} />
          <p>
            검은 핀홀에서 파란 점 P로 향하는 선이 영상면과 만나는 주황색 점은 p
            = ({rounded(x)}, {rounded(y)})입니다.
          </p>
          <p>
            왼쪽 아래 기준 (열, 행)은 ({rounded(column)}, {rounded(bottomRow)}),
            왼쪽 위 기준은 ({rounded(column)}, {rounded(row)})입니다.
          </p>
        </>
      ) : (
        <p>
          주황색 점에서 멀어질 때{" "}
          {kind === "saddle"
            ? "파란 선(x축)은 올라가고 초록 선(y축)은 내려갑니다."
            : kind === "minimum"
              ? "파란 선과 초록 선이 모두 올라갑니다."
              : "파란 선과 초록 선이 모두 내려갑니다."}
        </p>
      )}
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
        label {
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
        button,
        select {
          font: inherit;
          padding: 0.4rem 0.6rem;
          border-radius: 0.4rem;
          border: 1px solid #879db1;
          background: white;
          color: inherit;
          cursor: pointer;
          max-width: 100%;
        }
        p {
          margin: 0.5rem 0 0;
          line-height: 1.55;
        }
      `}</style>
    </section>
  )
}
