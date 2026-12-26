import patches from "./orb-patches.json"

/** A rectified pair with equal focal lengths and principal points. */
export const ORB_CAMERA = {
  fx: 400,
  baseline: 0.12,
  cx: 320,
  cy: 240,
  uLeft: 360,
} as const

/** In the left optical frame X points right, Z forward. Here v = cy. */
export function stereoPoint(uRight: number) {
  const { fx, baseline, cx, uLeft } = ORB_CAMERA
  const disparity = uLeft - uRight
  if (!Number.isFinite(disparity) || disparity <= 0) return null
  const depth = (fx * baseline) / disparity
  return { disparity, depth, x: ((uLeft - cx) * depth) / fx }
}

/** One row per possible correspondence on the rectified image. */
export const depthSweep = Array.from({ length: 25 }, (_, i) => {
  const u = 330 + i
  const { depth, x, disparity } = stereoPoint(u)!
  return [disparity, depth, u, x, stereoPoint(u + 1)!.depth - depth]
}).reverse()

/** Model choice precedes the distinct geometric checks for initialization. */
export function initialization(h: number, f: number) {
  if (h < 0 || f < 0 || !Number.isFinite(h + f) || h + f === 0) return null
  const ratio = h / (h + f)
  const choose = (limit: number) => (ratio > limit ? "H" : "F")
  return {
    ratio,
    paper: choose(0.45),
    original: choose(0.4),
    third: choose(0.5),
  }
}

/** XOR, most significant bit first within each of the 32 bytes. */
export function orbDifference(left: string, right: string) {
  for (const descriptor of [left, right]) {
    if (!/^[0-9a-f]{64}$/i.test(descriptor))
      throw new RangeError("Expected 32 hexadecimal bytes")
  }
  const bits = Array.from({ length: 256 }, (_, i) => {
    const j = Math.floor(i / 4)
    const xor = parseInt(left[j]!, 16) ^ parseInt(right[j]!, 16)
    return (xor >>> (3 - (i % 4))) & 1
  })
  return { bits, distance: bits.reduce((sum, bit) => sum + bit, 0) }
}

type XY = readonly [number, number]
type Pose = { origin: XY; yaw: number }

/** Active planar rotation, positive counterclockwise. Angles are radians. */
function rotate([x, y]: XY, yaw: number): XY {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [c * x - s * y, s * x + c * y]
}
export function transformPoint(t: Pose, point: XY): XY {
  const [x, y] = rotate(point, t.yaw)
  return [x + t.origin[0], y + t.origin[1]]
}

/** T_map,odom = T_map,base * inverse(T_odom,base) at one timestamp. */
export function mapFromOdom(map: Pose, odom: Pose): Pose {
  const yaw = map.yaw - odom.yaw
  const [x, y] = rotate(odom.origin, yaw)
  return { origin: [map.origin[0] - x, map.origin[1] - y], yaw }
}

export const ODOM_POSE: Pose = { origin: [2, 1], yaw: Math.PI / 2 }
export function landmarkInMap(uRight: number, mapYaw = 90) {
  const point = stereoPoint(uRight)
  if (!point) return null
  const base: XY = [point.depth, -point.x]
  const mapPose: Pose = { origin: [3, 2], yaw: (mapYaw * Math.PI) / 180 }
  const correction = mapFromOdom(mapPose, ODOM_POSE)
  const odom = transformPoint(ODOM_POSE, base)
  return {
    base,
    odom,
    map: transformPoint(correction, odom),
    correction,
    mapPose,
  }
}

export const referencePatch = patches.left
const locations = { A: [254, 166], B: [336, 240], C: [268, 240] } as const
export function comparePatch(id: keyof typeof locations) {
  const [u, v] = locations[id]
  const difference = orbDifference(referencePatch.hex, patches[id].hex)
  const eligible = v === ORB_CAMERA.cy && u < ORB_CAMERA.uLeft
  return { id, u, v, eligible, png: patches[id].png, ...difference }
}
export const candidates = (["A", "B", "C"] as const).map(comparePatch)
export const bestPatch = candidates
  .filter((p) => p.eligible)
  .sort((a, b) => a.distance - b.distance)[0]!

/** A one-parameter slice of motion-only reprojection, without robust weights. */
export function trackingTrial(rightCm: number) {
  const points = [
    { x: 0.2, z: 2, observed: 360 },
    { x: -0.4, z: 4, observed: 280 },
  ].map(({ x, z, observed }) => {
    const predicted = ORB_CAMERA.cx + (ORB_CAMERA.fx * (x - rightCm / 100)) / z
    return { observed, predicted, error: observed - predicted, z }
  })
  return {
    points,
    cost: points.reduce((total, p) => total + p.error * p.error, 0),
  }
}
