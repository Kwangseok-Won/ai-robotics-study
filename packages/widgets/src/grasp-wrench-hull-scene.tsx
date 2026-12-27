"use client"

/**
 * The grasp wrench hull of GraspWrenchHull with all three wrench components. Three.js x
 * is f_y, y is m_z and z (toward the reader) is f_x, so the front view is the plane
 * drawing of the widget and turning the model shows the depth that it leaves out.
 */

import { useScenePalette } from "./use-scene-palette"
import { useMemo, useState } from "react"
import { DoubleSide, Quaternion, SRGBColorSpace, Vector3 } from "three"
import {
  hullEdges,
  type GraspAnalysis,
  type HullFace,
  type SquareContact,
  type Vec3,
} from "@workspace/kinematics"

import { fmt } from "./friction-shared"
import { Grid, ModelViewport } from "./model-viewport"

const contactColors = {
  1: "blue",
  2: "orange",
  3: "cyan",
} as const satisfies Record<SquareContact, string>

/** Half the length of the axes, in model units. */
const REACH = 2.35
/** Largest component that fills REACH: it grows in steps, as in the plane drawing. */
const SPANS = [1, 1.5, 2, 3, 4, 6]

const spanOf = (points: readonly Vec3[]) => {
  const most = Math.max(...points.flatMap((w) => w.map(Math.abs)))
  return SPANS.find((s) => most <= s + 1e-9) ?? SPANS[SPANS.length - 1]!
}

/** (m, f_x, f_y) in the axes of Three.js. */
const place = (w: Vec3, scale: number): Vec3 => [
  scale * w[2],
  scale * w[0],
  scale * w[1],
]

/** The name of an axis, a letter with a subscript that always faces the reader. */
function AxisName({ at, base, sub }: { at: Vec3; base: string; sub: string }) {
  const palette = useScenePalette()
  const image = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 96
    const ctx = canvas.getContext("2d")!
    ctx.fillStyle = palette.ink
    ctx.strokeStyle = palette.bg
    ctx.lineWidth = 10
    ctx.lineJoin = "round"
    // The contrasting edge keeps the letters legible in front of the ball.
    const write = (text: string, align: "left" | "right", size: number) => {
      ctx.textAlign = align
      ctx.font = `bold ${size}px sans-serif`
      const y = align === "right" ? 60 : 72
      ctx.strokeText(text, 56, y)
      ctx.fillText(text, 56, y)
    }
    write(base, "right", 58)
    write(sub, "left", 40)
    return canvas
  }, [base, sub, palette])
  return (
    <sprite position={at} scale={0.62}>
      <spriteMaterial depthTest={false} depthWrite={false} toneMapped={false}>
        <canvasTexture
          attach="map"
          args={[image]}
          colorSpace={SRGBColorSpace}
        />
      </spriteMaterial>
    </sprite>
  )
}

function Dot({ at, color, r }: { at: Vec3; color: string; r: number }) {
  return (
    <mesh position={at}>
      <sphereGeometry args={[r, 20, 14]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

const UP = new Vector3(0, 1, 0)

/** An arrow from the origin along a direction, `length` long. */
function Arrow({
  along,
  length,
  color,
}: {
  along: Vec3
  length: number
  color: string
}) {
  const turn = useMemo(
    () =>
      new Quaternion().setFromUnitVectors(
        UP,
        new Vector3(...along).normalize()
      ),
    [along]
  )
  const head = 0.24
  return (
    <group quaternion={turn}>
      <mesh position-y={(length - head) / 2}>
        <cylinderGeometry args={[0.03, 0.03, length - head, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position-y={length - head / 2}>
        <coneGeometry args={[0.09, head, 20]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  )
}

/** The faces of a hull as one see-through mesh, each face with its own normal. */
function Skin({
  faces,
  scale,
  color,
  opacity,
}: {
  faces: readonly HullFace[]
  scale: number
  color: string
  opacity: number
}) {
  const { positions, normals } = useMemo(() => {
    const at: number[] = []
    const up: number[] = []
    for (const { normal, corners } of faces) {
      for (let i = 1; i + 1 < corners.length; i++) {
        for (const w of [corners[0]!, corners[i]!, corners[i + 1]!]) {
          at.push(...place(w, scale))
          up.push(...place(normal, 1))
        }
      }
    }
    return {
      positions: new Float32Array(at),
      normals: new Float32Array(up),
    }
  }, [faces, scale])
  return (
    <mesh>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-normal" args={[normals, 3]} />
      </bufferGeometry>
      <meshStandardMaterial
        color={color}
        side={DoubleSide}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  )
}

/** The edges of a hull; a hull without faces is a segment between its far ends. */
function Frame({
  faces,
  points,
  scale,
  color,
}: {
  faces: readonly HullFace[]
  points: readonly Vec3[]
  scale: number
  color: string
}) {
  const edges = hullEdges(faces)
  if (edges.length === 0) {
    const sorted = [...points].sort((a, b) => a[2] - b[2] || a[0] - b[0])
    edges.push([sorted[0]!, sorted[sorted.length - 1]!])
  }
  return (
    <Grid
      segments={edges.flatMap(([a, b]) => [
        ...place(a, scale),
        ...place(b, scale),
      ])}
      color={color}
    />
  )
}

export default function GraspWrenchHullScene({
  ids,
  analysis,
}: {
  ids: readonly SquareContact[]
  analysis: GraspAnalysis
}) {
  const palette = useScenePalette()
  const [shows, setShows] = useState<"hull" | "space">("hull")
  const { edges, hull, space, quality, touches } = analysis
  const whole = shows === "space"
  const scale = (REACH - 0.15) / spanOf(whole ? space.points : hull.points)
  return (
    <ModelViewport
      name="grasp wrench hull"
      start={{ yaw: 0.58, pitch: 0.34 }}
      views={[
        { label: "정면", yaw: 0, pitch: 0 },
        { label: "옆면", yaw: Math.PI / 2, pitch: 0 },
      ]}
      header={
        <label>
          그릴 범위{" "}
          <select
            value={shows}
            onChange={(e) => setShows(e.target.value as "hull" | "space")}
          >
            <option value="hull">W̃와 공</option>
            <option value="space">W와 그 안의 W̃</option>
          </select>
        </label>
      }
      caption={
        <>
          <p>
            가로는 f<sub>y</sub>, 세로는 m<sub>z</sub>, 앞뒤는 f<sub>x</sub>
            입니다. <strong>정면</strong>을 누르면 f<sub>x</sub>축을 따라 보게
            되어 위의 평면 그림과 같은 모양이 됩니다. <strong>옆면</strong>을
            누르면 f<sub>x</sub>가 가로축이 됩니다.
          </p>
          <p aria-live="polite">
            {quality > 0 ? (
              <>
                공의 반지름은 ε = <strong>{fmt(quality, 3)}</strong>입니다. 공은
                검은 점에서 W̃의 면에 닿습니다. 화살표는 그 반대쪽을 향한 크기
                1의 외란이고, 가장 버티기 어려운 외란입니다.
              </>
            ) : (
              "원점이 W̃의 안쪽에 없어서 원점을 중심으로 한 공이 들어가지 않습니다."
            )}
          </p>
        </>
      }
    >
      <Grid
        color={palette.muted}
        segments={[
          ...[-REACH, 0, 0, REACH, 0, 0],
          ...[0, -REACH, 0, 0, REACH, 0],
          ...[0, 0, -REACH, 0, 0, REACH],
        ]}
      />
      <AxisName at={[REACH + 0.28, 0, 0]} base="f" sub="y" />
      <AxisName at={[0, REACH + 0.28, 0]} base="m" sub="z" />
      <AxisName at={[0, 0, REACH + 0.28]} base="f" sub="x" />
      <Dot at={[0, 0, 0]} color={palette.ink} r={0.07} />
      {quality > 0 && (
        <mesh scale={quality * scale}>
          <sphereGeometry args={[1, 40, 28]} />
          <meshStandardMaterial color={palette.pink} roughness={0.55} />
        </mesh>
      )}
      {touches.map((touch, i) => (
        <group key={i}>
          <Dot at={place(touch, scale)} color={palette.ink} r={0.06} />
          <Arrow along={place(touch, -1)} length={scale} color={palette.pink} />
        </group>
      ))}
      {whole && (
        <>
          <Skin
            faces={space.faces}
            scale={scale}
            color={palette.line}
            opacity={0.16}
          />
          <Frame
            faces={space.faces}
            points={space.points}
            scale={scale}
            color={palette.line}
          />
        </>
      )}
      <Skin
        faces={hull.faces}
        scale={scale}
        color={palette.blue}
        opacity={0.34}
      />
      <Frame
        faces={hull.faces}
        points={hull.points}
        scale={scale}
        color={palette.ink}
      />
      {edges.map((w, i) => (
        <Dot
          key={i}
          at={place(w, scale)}
          color={palette[contactColors[ids[Math.floor(i / 2)]!]]}
          r={0.095}
        />
      ))}
    </ModelViewport>
  )
}
