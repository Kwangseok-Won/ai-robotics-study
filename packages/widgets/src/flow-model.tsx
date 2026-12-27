"use client"

import { useScenePalette } from "./use-scene-palette"
import { formation, velocity } from "./flow-math"
import { Grid, ModelViewport } from "./model-viewport"

function Vector({ length, color }: { length: number; color: string }) {
  if (length === 0) return null
  const head = Math.min(length * 0.5, 0.2)
  const body = length - head
  return (
    <>
      <mesh position={[0, body / 2, 0]}>
        <cylinderGeometry args={[0.03, 0.03, body, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, body + head / 2, 0]}>
        <coneGeometry args={[head * 0.48, head, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </>
  )
}

const samples = [-1, 0, 1]
const grid = samples.flatMap((u) => [
  -1.6,
  u,
  0,
  1.6,
  u,
  0,
  u,
  -1.6,
  0,
  u,
  1.6,
  0,
])

export default function FlowModel({
  a,
  b,
  t,
}: {
  a: number
  b: number
  t: number
}) {
  const palette = useScenePalette()
  const { points, curl } = formation(a, b, t)
  return (
    <ModelViewport
      name="네 로봇과 curl"
      start={{ yaw: 0.35, pitch: -0.94 }}
      views={[
        { label: "위에서 보기", yaw: 0, pitch: 0 },
        { label: "옆에서 보기", yaw: 0, pitch: -Math.PI / 2 },
      ]}
      caption={
        <p>
          파란 속도는 바닥을 따라갑니다.{" "}
          {curl === 0
            ? "curl이 0이어서 분홍색 화살표가 사라집니다."
            : `분홍색 화살표는 curl 방향인 ${curl > 0 ? "+z(위)" : "−z(아래)"}를 가리킵니다.`}{" "}
          속도와 curl은 단위가 달라 길이를 따로 정했습니다.
        </p>
      }
    >
      <Grid segments={grid} />
      {samples.flatMap((x) =>
        samples.map((y) => {
          const [vx, vy] = velocity(a, b, x, y)
          return (
            <group
              key={x + "," + y}
              position={[x, y, 0]}
              rotation={[0, 0, Math.atan2(-vx, vy)]}
            >
              <Vector length={0.42 * Math.hypot(vx, vy)} color={palette.blue} />
            </group>
          )
        })
      )}
      <Grid
        color={palette.cyan}
        segments={points.flatMap(([x, y]) => [x, y, 0, -y, x, 0])}
      />
      {points.map(([x, y], i) => (
        <mesh position={[x, y, 0]} key={i}>
          <sphereGeometry args={[0.115, 20, 14]} />
          <meshStandardMaterial color={i === 0 ? palette.pink : palette.cyan} />
        </mesh>
      ))}
      <group rotation={[(Math.sign(curl) * Math.PI) / 2, 0, 0]}>
        <Vector length={Math.abs(curl)} color={palette.pink} />
      </group>
    </ModelViewport>
  )
}
