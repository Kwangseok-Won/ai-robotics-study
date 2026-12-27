"use client"

/**
 * The height map of PotentialStarts as a landscape with both paths on it. Three.js y is
 * the potential, cut off at CUT because it grows without limit at the disks. Only the
 * upper side is drawn, so the near rim of the bowl never hides the paths.
 */
import { useScenePalette } from "./use-scene-palette"
import { memo, useLayoutEffect, useMemo } from "react"
import { useThree } from "@react-three/fiber"
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  type Vector3Tuple,
} from "three"
import type { FieldPoint } from "@workspace/kinematics/potential-field"
import {
  insideDisk,
  startContours,
  startDisks,
  startField,
  startGoal,
} from "@workspace/kinematics/potential-traps"

import { Curve, Grid, ModelViewport } from "./model-viewport"

const CUT = 3
const SIDE = 0.44
const RISE = 0.95
const LEVELS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5]

const heightAt = (q: FieldPoint) =>
  insideDisk(q) ? CUT : Math.min(CUT, startField(q).potential)
/** A map point on the landscape, raised a little so that lines stay visible. */
const onSurface = (q: FieldPoint, lift = 0): Vector3Tuple => [
  SIDE * q[0],
  RISE * heightAt(q) + lift - 2.1,
  -SIDE * q[1],
]

const Landscape = memo(function Landscape() {
  const palette = useScenePalette()
  const invalidate = useThree((state) => state.invalidate)
  const { geometry, levels, colors } = useMemo(() => {
    const n = 160
    const positions: number[] = []
    const levels: number[] = []
    const index: number[] = []
    const cutOff = (q: FieldPoint) => heightAt(q) >= CUT
    const nearDisk = (q: FieldPoint) =>
      startDisks.some(
        ({ center, radius }) =>
          Math.hypot(q[0] - center[0], q[1] - center[1]) < radius + 0.5
      )
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= n; i++) {
        const q: FieldPoint = [-5 + (10 * i) / n, -5 + (10 * j) / n]
        positions.push(...onSurface(q))
        levels.push(heightAt(q) / CUT)
        // Leave out the flat corners outside the bowl, where the height is cut off.
        if (i < n && j < n && !(cutOff(q) && !nearDisk(q))) {
          const a = j * (n + 1) + i
          index.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1)
        }
      }
    const g = new BufferGeometry()
    g.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(positions), 3)
    )
    const colors = new BufferAttribute(new Float32Array(3 * levels.length), 3)
    g.setAttribute("color", colors)
    g.setIndex(index)
    g.computeVertexNormals()
    return { geometry: g, levels, colors }
  }, [])
  // Update only the colour buffer. The sampled potential and the camera stay put.
  useLayoutEffect(() => {
    // Always make the summit lighter than the basin. On dark themes lift
    // the summit instead of brightening the low regions around the goal.
    const low = new Color(palette["cyan-soft"])
    const high = new Color(palette["yellow-soft"])
    if (new Color(palette.bg).r < 0.5)
      high.lerp(new Color(palette.yellow), 0.12)
    else low.lerp(new Color(palette.cyan), 0.28)
    const c = new Color()
    levels.forEach((height, i) => {
      c.lerpColors(low, high, height)
      colors.setXYZ(i, c.r, c.g, c.b)
    })
    colors.needsUpdate = true
    invalidate()
  }, [colors, levels, palette, invalidate])
  const contours = useMemo(
    () =>
      startContours(LEVELS)
        .flat()
        .flatMap((line) =>
          line
            .slice(1)
            .flatMap((q, i) => [
              ...onSurface(line[i]!, 0.015),
              ...onSurface(q, 0.015),
            ])
        ),
    []
  )
  return (
    <>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          vertexColors
          roughness={0.85}
          polygonOffset
          polygonOffsetFactor={1}
          polygonOffsetUnits={1}
        />
      </mesh>
      <Grid segments={contours} color={palette.ink} />
      {startDisks.map(({ center, radius }, i) => (
        <mesh
          key={i}
          position={onSurface(center, 0.012)}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[SIDE * radius, 64]} />
          <meshStandardMaterial color={palette.orange} roughness={0.85} />
        </mesh>
      ))}
    </>
  )
})

/** Points far enough apart for a smooth tube, with the last one kept. */
function sparse(points: readonly FieldPoint[]) {
  let kept = points[0]!
  return points.filter((p, i) => {
    const keep =
      i === 0 ||
      i === points.length - 1 ||
      Math.hypot(p[0] - kept[0], p[1] - kept[1]) > 0.12
    if (keep) kept = p
    return keep
  })
}

function Path({
  points,
  color,
}: {
  points: readonly FieldPoint[]
  color: string
}) {
  const line = sparse(points).map((q) => onSurface(q, 0.05))
  return (
    <>
      {line.length > 1 && <Curve points={line} color={color} radius={0.035} />}
      <mesh position={onSurface(points.at(-1)!, 0.09)}>
        <sphereGeometry args={[0.1, 24, 16]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
    </>
  )
}

export default function PotentialStartsScene({
  path,
  compared,
}: {
  path: readonly FieldPoint[] | null
  compared: readonly FieldPoint[]
}) {
  const palette = useScenePalette()
  return (
    <ModelViewport
      name="세 장애물의 높이 지도"
      start={{ yaw: 0.4, pitch: 0.75 }}
      views={[
        { label: "비스듬히", yaw: 0.4, pitch: 0.75 },
        { label: "함정 쪽에서", yaw: 1.4, pitch: 0.6 },
        { label: "위에서", yaw: 0, pitch: 1.55 },
      ]}
      caption={
        <>
          분홍색은 고른 출발점의 길, 초록색은 비교하는 길입니다. 세로가 높이
          P이고, 장애물 가까이에서는 끝없이 높아지므로 3에서 잘랐습니다. 주황색
          원판이 장애물이고, 노란 막대가 목표 위치입니다.
        </>
      }
    >
      <Landscape />
      <mesh position={onSurface(startGoal, 0.28)}>
        <cylinderGeometry args={[0.025, 0.025, 0.56, 12]} />
        <meshBasicMaterial color={palette.yellow} />
      </mesh>
      <Path points={compared} color={palette.green} />
      {path && <Path points={path} color={palette.pink} />}
    </ModelViewport>
  )
}
