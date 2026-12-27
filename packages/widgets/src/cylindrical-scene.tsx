"use client"

import { useScenePalette } from "./use-scene-palette"
import { memo, useMemo } from "react"
import { DoubleSide, SRGBColorSpace } from "three"
import { Grid, ModelViewport } from "./model-viewport"

type Coordinates = {
  r: number
  theta: number
  z: number
  surface: "r" | "theta" | "z" | "none"
}

const turn = Math.PI / 2

function Axis({
  label,
  color,
  span,
}: {
  label: string
  color: string
  span: number
}) {
  const palette = useScenePalette()
  // Keep the axis letters facing the reader when the plot rotates.
  const image = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 96
    const ctx = canvas.getContext("2d")!
    ctx.fillStyle = palette.bg
    ctx.beginPath()
    ctx.arc(48, 48, 47, 0, 2 * Math.PI)
    ctx.fill()
    ctx.fillStyle = color
    ctx.textAlign = "center"
    ctx.font = "bold 78px sans-serif"
    ctx.fillText(label, 48, 65)
    return canvas
  }, [color, label, palette.bg])
  return (
    <>
      <mesh>
        <cylinderGeometry args={[0.03, 0.03, 2 * span, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position-y={span + 0.15}>
        <coneGeometry args={[0.12, 0.3, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <sprite position-y={span + 0.79} scale={0.96}>
        <spriteMaterial depthWrite={false} toneMapped={false}>
          <canvasTexture
            attach="map"
            args={[image]}
            colorSpace={SRGBColorSpace}
          />
        </spriteMaterial>
      </sprite>
    </>
  )
}

const Frame = memo(function Frame() {
  const palette = useScenePalette()
  const grid: number[] = []
  for (let i = -4; i <= 4; i++) {
    if (i === 0) continue
    const span = Math.sqrt(4.35 ** 2 - i ** 2)
    grid.push(i, -span, 0, i, span, 0, -span, i, 0, span, i, 0)
  }
  return (
    <>
      <Grid segments={grid} color={palette.grid} />
      <group rotation-z={-turn}>
        <Axis label="x" span={4.18} color={palette.red} />
      </group>
      <Axis label="y" span={4.18} color={palette.green} />
      <group rotation-x={turn}>
        <Axis label="z" span={3.4} color={palette.blue} />
      </group>
      <mesh>
        <sphereGeometry args={[0.117, 16, 12]} />
        <meshBasicMaterial color={palette.ink} />
      </mesh>
    </>
  )
})

function Surface({ surface, r, theta, z }: Coordinates) {
  const palette = useScenePalette()
  if (surface === "none") return null
  if (surface === "theta") {
    // Only positive radii lie in this direction. The opposite half belongs to θ + π.
    return (
      <group rotation-z={theta}>
        <mesh position-x={2} rotation-x={turn}>
          <planeGeometry args={[4, 6]} />
          <meshBasicMaterial
            color={palette.violet}
            side={DoubleSide}
            transparent
            opacity={0.17}
            depthWrite={false}
          />
        </mesh>
        <Grid
          color={palette.violet}
          segments={[0, 0, 3, 4, 0, 3, 4, 0, 3, 4, 0, -3, 4, 0, -3, 0, 0, -3]}
        />
      </group>
    )
  }
  if (surface === "z") {
    return (
      <group position-z={z}>
        <mesh>
          <circleGeometry args={[4, 96]} />
          <meshBasicMaterial
            color={palette.blue}
            side={DoubleSide}
            transparent
            opacity={0.15}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[4, 0.025, 8, 96]} />
          <meshBasicMaterial color={palette.blue} />
        </mesh>
      </group>
    )
  }
  // At r = 0 the cylinder collapses to the z axis.
  if (r === 0) {
    return (
      <mesh rotation-x={turn}>
        <cylinderGeometry args={[0.055, 0.055, 6, 12]} />
        <meshBasicMaterial color={palette.cyan} />
      </mesh>
    )
  }
  const generators = [r, -r].flatMap((d) => [
    d,
    0,
    -3,
    d,
    0,
    3,
    0,
    d,
    -3,
    0,
    d,
    3,
  ])
  return (
    <>
      <mesh rotation-x={turn}>
        <cylinderGeometry args={[r, r, 6, 96, 1, true]} />
        <meshStandardMaterial
          color={palette.cyan}
          side={DoubleSide}
          transparent
          opacity={0.21}
          depthWrite={false}
        />
      </mesh>
      {[-3, 3].map((height) => (
        <mesh key={height} position-z={height}>
          <torusGeometry args={[r, 0.022, 8, 96]} />
          <meshBasicMaterial color={palette.cyan} />
        </mesh>
      ))}
      <Grid color={palette.cyan} segments={generators} />
    </>
  )
}

function Position({ r, theta, z }: Coordinates) {
  const palette = useScenePalette()
  const arc = Math.min(r * 0.7, 1.35)
  const direction = Math.sign(theta)
  const dashes: number[] = []
  if (r > 0 && z !== 0) {
    const count = Math.ceil(Math.hypot(r, z) / 0.37)
    for (let i = 0; i < count; i++) {
      const a = i / count,
        b = (i + 0.58) / count
      dashes.push(r * a, 0, z * a, r * b, 0, z * b)
    }
  }
  return (
    <>
      {arc > 0 && theta !== 0 && (
        <>
          <mesh rotation-z={Math.min(0, theta)}>
            <torusGeometry args={[arc, 0.049, 8, 80, Math.abs(theta)]} />
            <meshBasicMaterial color={palette.violet} />
          </mesh>
          {arc * Math.abs(theta) > 0.45 && (
            <group rotation-z={theta - (direction * 0.16) / arc}>
              <mesh position-x={arc} rotation-z={theta < 0 ? Math.PI : 0}>
                <coneGeometry args={[0.13, 0.32, 12]} />
                <meshBasicMaterial color={palette.violet} />
              </mesh>
            </group>
          )}
        </>
      )}
      <group rotation-z={theta}>
        {dashes.length > 0 && <Grid segments={dashes} color={palette.muted} />}
        {r > 0 && (
          <mesh position-x={r / 2} rotation-z={-turn} scale-y={r}>
            <cylinderGeometry args={[0.07, 0.07, 1, 12]} />
            <meshBasicMaterial color={palette.cyan} />
          </mesh>
        )}
        <group position-x={r}>
          {r > 0 && z !== 0 && (
            <mesh>
              <sphereGeometry args={[0.14, 16, 12]} />
              <meshBasicMaterial color={palette.cyan} />
            </mesh>
          )}
          {z !== 0 && (
            <mesh position-z={z / 2} rotation-x={turn} scale-y={Math.abs(z)}>
              <cylinderGeometry args={[0.073, 0.073, 1, 12]} />
              <meshBasicMaterial color={palette.blue} />
            </mesh>
          )}
          <mesh position-z={z} renderOrder={2}>
            <sphereGeometry args={[0.235, 28, 20]} />
            <meshStandardMaterial
              color={palette.orange}
              emissive={palette.orange}
              emissiveIntensity={0.35 * palette.brightness}
              transparent
              depthTest={false}
            />
          </mesh>
        </group>
      </group>
    </>
  )
}

export default function CylindricalScene(props: Coordinates) {
  const { r, theta, z, surface } = props
  const description = {
    none: "격자는 높이 0인 평면에 놓여 있습니다.",
    r:
      r === 0
        ? "반지름이 0인 점은 모두 z축 위에 있습니다."
        : "청록색 원기둥의 옆면에서는 z축까지의 거리가 같습니다.",
    theta: "보라색 반평면은 z축에서 시작해 입력한 각도 쪽으로만 펼쳐집니다.",
    z: "파란 원판은 높이가 같은 점들이 이루는 수평면의 일부입니다.",
  }
  return (
    <ModelViewport
      name="원통좌표와 좌표면"
      start={{ yaw: -0.65, pitch: 0.55 }}
      caption={
        <>
          <p aria-live="polite">
            {description[surface]}{" "}
            {r === 0
              ? "주황색 점은 z축 위에 있어 각도를 바꿔도 움직이지 않습니다."
              : `+x축에서 ${Number(((theta * 180) / Math.PI).toFixed(2))}° 방향으로 ${Number(r.toFixed(4))} m 이동합니다.`}{" "}
            주황색 점의 높이는 {Number(z.toFixed(4))} m입니다.
          </p>
          <p>
            격자 한 칸은 1 m입니다. 청록색 선은 반지름, 보라색 호는 회전각, 파란
            선은 높이를 나타냅니다.{" "}
            {r > 0 && z !== 0 && "점선은 원점과 주황색 점을 곧바로 잇습니다."}
          </p>
        </>
      }
    >
      {/* Three.js is Y-up. Map the lesson's (x, y, z) to (x, z, -y). */}
      <group scale={0.55} rotation-x={-turn}>
        <Frame />
        <Surface {...props} />
        <Position {...props} />
      </group>
    </ModelViewport>
  )
}
