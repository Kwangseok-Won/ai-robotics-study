"use client"

import { useScenePalette } from "./use-scene-palette"
import { memo, useMemo } from "react"
import { DoubleSide, SRGBColorSpace } from "three"
import { Grid, ModelViewport } from "./model-viewport"

type Coordinates = {
  rho: number
  theta: number
  phi: number
  surface: "rho" | "theta" | "phi" | "none"
}

const quarter = Math.PI / 2
const limit = 5

function Axis({ label, color }: { label: string; color: string }) {
  const palette = useScenePalette()
  // A sprite keeps each axis label upright while the reader rotates the model.
  const image = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 96
    const ctx = canvas.getContext("2d")!
    ctx.fillStyle = palette.bg
    ctx.beginPath()
    ctx.arc(48, 48, 47, 0, 2 * Math.PI)
    ctx.fill()
    ctx.textAlign = "center"
    ctx.font = "bold 76px sans-serif"
    ctx.fillStyle = color
    ctx.fillText(label, 48, 66)
    return canvas
  }, [color, label, palette.bg])
  return (
    <>
      <mesh>
        <cylinderGeometry args={[0.031, 0.031, 2 * limit, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position-y={limit + 0.18}>
        <coneGeometry args={[0.13, 0.36, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <sprite position-y={limit + 0.91} scale={1.1}>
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
  for (let i = 1 - limit; i < limit; i++) {
    if (i === 0) continue
    const span = Math.sqrt(limit ** 2 - i ** 2)
    grid.push(i, -span, 0, i, span, 0, -span, i, 0, span, i, 0)
  }
  return (
    <>
      <Grid segments={grid} color={palette.grid} />
      <group rotation-z={-quarter}>
        <Axis label="x" color={palette.red} />
      </group>
      <Axis label="y" color={palette.green} />
      <group rotation-x={quarter}>
        <Axis label="z" color={palette.blue} />
      </group>
      <mesh>
        <sphereGeometry args={[0.14, 16, 12]} />
        <meshBasicMaterial color={palette.ink} />
      </mesh>
    </>
  )
})

function Tint({ color }: { color: string }) {
  return (
    <meshBasicMaterial
      color={color}
      side={DoubleSide}
      transparent
      opacity={0.14}
      depthWrite={false}
    />
  )
}

function Surface({ rho, theta, phi, surface }: Coordinates) {
  const palette = useScenePalette()
  if (surface === "none") return null
  if (surface === "rho") {
    // The point marker itself represents the entire locus for zero radius.
    if (rho === 0) return null
    return (
      <group scale={rho}>
        <mesh>
          <sphereGeometry args={[1, 64, 40]} />
          <meshStandardMaterial
            color={palette.cyan}
            transparent
            opacity={0.27}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[1, 0.007, 8, 96]} />
          <meshBasicMaterial color={palette.cyan} />
        </mesh>
        {[0, quarter].map((angle) => (
          <group key={angle} rotation-z={angle}>
            <mesh rotation-x={quarter}>
              <torusGeometry args={[1, 0.006, 8, 96]} />
              <meshBasicMaterial color={palette.cyan} />
            </mesh>
          </group>
        ))}
      </group>
    )
  }
  if (surface === "theta") {
    // Clip the azimuth half-plane to the same radial extent as the cone.
    return (
      <group rotation-z={theta}>
        <group rotation-x={quarter}>
          <mesh>
            <circleGeometry args={[limit, 96, -quarter, Math.PI]} />
            <Tint color={palette.violet} />
          </mesh>
          <mesh rotation-z={-quarter}>
            <torusGeometry args={[limit, 0.035, 8, 96, Math.PI]} />
            <meshBasicMaterial color={palette.violet} />
          </mesh>
        </group>
      </group>
    )
  }
  if (phi === 0 || phi === Math.PI) {
    return (
      <group rotation-x={phi === 0 ? quarter : -quarter}>
        <mesh position-y={limit / 2}>
          <cylinderGeometry args={[0.075, 0.075, limit, 12]} />
          <meshBasicMaterial color={palette.blue} />
        </mesh>
        <mesh position-y={limit + 0.18}>
          <coneGeometry args={[0.17, 0.36, 16]} />
          <meshBasicMaterial color={palette.blue} />
        </mesh>
      </group>
    )
  }
  const radius = limit * Math.sin(phi)
  const height = phi === quarter ? 0 : limit * Math.cos(phi)
  return (
    <>
      {height === 0 ? (
        <mesh>
          <circleGeometry args={[limit, 96]} />
          <Tint color={palette.blue} />
        </mesh>
      ) : (
        // The apex stays at the origin. Only one side of the xy plane is used.
        <mesh
          position-z={height / 2}
          rotation-x={height > 0 ? -quarter : quarter}
        >
          <coneGeometry args={[radius, Math.abs(height), 96, 1, true]} />
          <Tint color={palette.blue} />
        </mesh>
      )}
      <mesh position-z={height}>
        <torusGeometry args={[radius, 0.03, 8, 96]} />
        <meshBasicMaterial color={palette.blue} />
      </mesh>
    </>
  )
}

function Arc({
  radius,
  angle,
  color,
}: {
  radius: number
  angle: number
  color: string
}) {
  if (!radius || !angle) return null
  const length = radius * Math.abs(angle)
  return (
    <>
      <mesh rotation-z={Math.min(0, angle)}>
        <torusGeometry args={[radius, 0.059, 8, 80, Math.abs(angle)]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {length > 0.55 && (
        <group rotation-z={angle - (Math.sign(angle) * 0.2) / radius}>
          <mesh position-x={radius} rotation-z={angle < 0 ? Math.PI : 0}>
            <coneGeometry args={[0.16, 0.4, 12]} />
            <meshBasicMaterial color={color} />
          </mesh>
        </group>
      )}
    </>
  )
}

function Position({ rho, theta, phi }: Coordinates) {
  const palette = useScenePalette()
  const r = phi === Math.PI ? 0 : rho * Math.sin(phi)
  const z = phi === quarter ? 0 : rho * Math.cos(phi)
  const projection: number[] = []
  if (r > 0 && z !== 0) {
    projection.push(0, 0, 0, r, 0, 0)
    const count = Math.ceil(Math.abs(z) / 0.43)
    for (let i = 0; i < count; i++) {
      projection.push(r, 0, (z * i) / count, r, 0, (z * (i + 0.6)) / count)
    }
  }
  return (
    <>
      <Arc
        radius={Math.min(1.65, r * 0.7)}
        angle={theta}
        color={palette.violet}
      />
      {/* At the south pole draw the semicircle in a fixed reference plane. */}
      <group rotation-z={r === 0 ? 0 : theta}>
        <group rotation-x={quarter}>
          <group rotation-z={quarter}>
            <Arc
              radius={Math.min(2.35, rho * 0.67)}
              angle={-phi}
              color={palette.blue}
            />
          </group>
        </group>
        {projection.length > 0 && (
          <>
            <Grid segments={projection} color={palette.muted} />
            <mesh position-x={r}>
              <sphereGeometry args={[0.14, 16, 12]} />
              <meshBasicMaterial color={palette.muted} />
            </mesh>
          </>
        )}
        {rho > 0 && (
          <group rotation-y={phi}>
            <mesh position-z={rho / 2} rotation-x={quarter} scale-y={rho}>
              <cylinderGeometry args={[0.088, 0.088, 1, 12]} />
              <meshBasicMaterial color={palette.cyan} />
            </mesh>
          </group>
        )}
        <mesh position={[r, 0, z]} renderOrder={2}>
          <sphereGeometry args={[0.275, 28, 20]} />
          <meshStandardMaterial
            color={palette.orange}
            emissive={palette.orange}
            emissiveIntensity={0.35 * palette.brightness}
            transparent
            depthTest={false}
          />
        </mesh>
      </group>
    </>
  )
}

function surfaceDescription({ surface, rho, phi }: Coordinates) {
  if (surface === "none") return "격자는 xy평면에 있습니다."
  if (surface === "rho")
    return rho === 0
      ? "원점에서 거리가 0인 점은 원점 하나입니다."
      : "청록색 구면의 모든 점은 원점에서 같은 거리에 있습니다."
  if (surface === "theta")
    return "보라색 반평면은 z축에서 시작해 선택한 방위각 쪽으로 펼쳐집니다."
  if (phi === 0) return "극각이 0°이면 +z축 방향의 반직선이 됩니다."
  if (phi === Math.PI) return "극각이 180°이면 −z축 방향의 반직선이 됩니다."
  if (phi === quarter)
    return "극각이 90°이면 xy평면이 됩니다. 파란 원판은 그 일부입니다."
  return `극각을 고정하면 원점에서 ${phi < quarter ? "위" : "아래"}로 펼쳐지는 원뿔의 옆면이 됩니다.`
}

export default function SphericalScene(props: Coordinates) {
  const { rho, theta, phi } = props
  const degrees = (angle: number) =>
    Number(((angle * 180) / Math.PI).toFixed(2))
  return (
    <ModelViewport
      name="구면좌표와 좌표면"
      start={{ yaw: -0.72, pitch: 0.46 }}
      caption={
        <>
          <p aria-live="polite">
            {surfaceDescription(props)}{" "}
            {rho === 0
              ? "주황색 점은 원점에 있으므로 두 각을 정할 수 없습니다."
              : phi === 0 || phi === Math.PI
                ? `주황색 점의 극각은 ${degrees(phi)}°입니다. z축 위에서는 방위각을 정할 수 없습니다.`
                : `주황색 점은 원점에서 ${Number(rho.toFixed(4))} m 떨어져 있습니다. 방위각은 ${degrees(theta)}°, 극각은 ${degrees(phi)}°입니다.`}
          </p>
          <p>
            격자 한 칸은 1 m입니다. 청록색 선은 원점에서 점까지의 거리를
            나타냅니다. 보라색 호는 +x축에서 잰 방위각, 파란색 호는 +z축에서 잰
            극각입니다.{" "}
            {rho > 0 &&
              phi !== 0 &&
              phi !== quarter &&
              phi !== Math.PI &&
              "점선을 따라 xy평면에 내린 점까지 원점에서 잰 값이 수평 반지름입니다."}
          </p>
        </>
      }
    >
      {/* Three.js is Y-up. Map (x, y, z) to (x, z, -y). */}
      <group scale={0.46} rotation-x={-quarter}>
        <Frame />
        <Surface {...props} />
        <Position {...props} />
      </group>
    </ModelViewport>
  )
}
