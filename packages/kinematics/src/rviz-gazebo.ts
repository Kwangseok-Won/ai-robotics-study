import { degToRad } from "./planar3r"

// REP 103 body axes: x forward, y left, z up. All three frames are
// parallel in this scene. Positions and ranges are measured in meters.
export const scanAngles = [-30, -15, 0, 15, 30] as const
export const wallX = 4
const mountX = 0.25
type Position = readonly [number, number, number]

export function laserOrigin(baseX: number): Position {
  return [baseX + mountX, 1, 0.4]
}

export interface Ray {
  angleDeg: number
  range: number
  laser: Position
  world: Position
}

// Ideal intersection with the front face of wall.sdf. The slider bounds
// keep every beam on this wall and inside the 0.1 to 6 m sensor interval.
export function lidarScan(baseX: number): Ray[] {
  if (!Number.isFinite(baseX) || baseX < 0.5 || baseX > 3) {
    throw new RangeError("Choose a base x coordinate between 0.5 and 3 m.")
  }
  const [x, y, z] = laserOrigin(baseX)
  return scanAngles.map((angleDeg) => {
    const a = degToRad(angleDeg)
    const range = (wallX - x) / Math.cos(a)
    const dx = range * Math.cos(a)
    const dy = range * Math.sin(a)
    return { angleDeg, range, laser: [dx, dy, 0], world: [x + dx, y + dy, z] }
  })
}

export type ScanFault = "healthy" | "bridge" | "tf" | "offset"
export type FixedFrame = "world" | "laser"

// Independent snapshots, after clearing previous messages and transforms.
// The display can lose its data or misplace it without affecting the sensor.
export function scanDisplay(
  rays: readonly Ray[],
  frame: FixedFrame,
  fault: ScanFault
) {
  if (fault === "bridge") return { status: "no-scan" as const, points: [] }
  if (frame === "laser")
    return { status: "ok" as const, points: rays.map((ray) => ray.laser) }
  if (fault === "tf") return { status: "no-transform" as const, points: [] }
  const shift = fault === "offset" ? -mountX : 0
  const points = rays.map(({ world: [x, y, z] }): Position => [x + shift, y, z])
  return { status: "ok" as const, points }
}
