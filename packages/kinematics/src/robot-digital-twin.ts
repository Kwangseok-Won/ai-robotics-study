import { degToRad } from "./planar3r"

// WGS84 tangent point at 127° E, 37° N and zero ellipsoidal height.
const lon = degToRad(127)
const lat = degToRad(37)
const flattening = 1 / 298.257223563
const e2 = flattening * (2 - flattening)
const primeVertical = 6378137 / Math.sqrt(1 - e2 * Math.sin(lat) ** 2)
const x0 = primeVertical * Math.cos(lat) * Math.cos(lon)
const y0 = primeVertical * Math.cos(lat) * Math.sin(lon)
const z0 = primeVertical * (1 - e2) * Math.sin(lat)

/**
 * One 40 s lap on the ENU tangent plane. Positions are in meters.
 * Yaw runs counterclockwise from east, in radians from 0 through 2π.
 */
export function twinFrame(time: number) {
  if (!Number.isFinite(time) || time < 0 || time > 40)
    throw new RangeError("Expected a time in [0, 40] seconds")

  const yaw = (2 * Math.PI * time) / 40
  // Keep the two crossings of the north axis exact, including the finish.
  const east = time % 20 === 0 ? 0 : 20 * Math.sin(yaw)
  const north = 20 * (1 - Math.cos(yaw))

  // Add the east and north columns of the ENU-to-ECEF rotation, scaled
  // by the offsets. The up component stays zero in this fixed local frame.
  const x = x0 - Math.sin(lon) * east - Math.sin(lat) * Math.cos(lon) * north
  const y = y0 + Math.cos(lon) * east - Math.sin(lat) * Math.sin(lon) * north
  const z = z0 + Math.cos(lat) * north
  return { time, east, north, yaw, x, y, z }
}
