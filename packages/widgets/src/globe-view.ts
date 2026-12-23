import type { Earth, GeoPoint } from "./spatial-types"

const DEG = Math.PI / 180

/** The middle of everything a lesson draws on the globe. The camera starts above it. */
export function viewCenter({ lines, places }: Earth): GeoPoint {
  let x = 0
  let y = 0
  let z = 0
  for (const [lon, lat] of [
    ...lines.flatMap(({ path }) => path),
    ...places.map(({ at }) => at),
  ]) {
    x += Math.cos(lat * DEG) * Math.cos(lon * DEG)
    y += Math.cos(lat * DEG) * Math.sin(lon * DEG)
    z += Math.sin(lat * DEG)
  }
  return [Math.atan2(y, x) / DEG, Math.atan2(z, Math.hypot(x, y)) / DEG]
}
