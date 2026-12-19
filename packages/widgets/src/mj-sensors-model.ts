import type { MainModule } from "@mujoco/mujoco"
import {
  degToRad,
  floorCameraPose,
  intrinsicMatrix,
  projectPoint,
  radToDeg,
  type Vec2,
  type Vec3,
} from "@workspace/kinematics"
import { wallHit } from "@workspace/kinematics/polar"
import type { Sim } from "./mj-shared"

const focal = 500
const cameraHeight = 0.8
const pose = floorCameraPose([0, 0, cameraHeight], 0, 0)
const k = intrinsicMatrix({ fx: focal, fy: focal, cx: 320, cy: 240 })

// MuJoCo looks along camera -Z with +Y up. Match the lesson's +X forward in world space.
export const cameraXml = `<mujoco>
  <worldbody>
    <camera name="cam" pos="0 0 ${cameraHeight}" xyaxes="0 -1 0 0 0 1"
      resolution="640 480" fovy="${radToDeg(2 * Math.atan(240 / focal))}"/>
    <body>
      <joint type="slide" axis="1 0 0"/>
      <joint type="slide" axis="0 1 0"/>
      <joint type="slide" axis="0 0 1"/>
      <geom type="sphere" size="0.02"/>
      <site name="marker"/>
    </body>
  </worldbody>
  <sensor><camprojection camera="cam" site="marker"/></sensor>
</mujoco>`

export function cameraReading(
  mj: MainModule,
  { model, data }: Sim,
  depth: number,
  alongRay: boolean
) {
  const scale = alongRay ? depth / 2 : 1
  const point: Vec3 = [depth, 0.25 * scale, cameraHeight - 0.3 * scale]
  mj.mj_resetData(model, data)
  data.qpos.set(point)
  mj.mj_forward(model, data)
  const [u, v] = data.sensordata
  const measured: Vec2 = [u, v]
  return { point, measured, expected: projectPoint(k, pose, point).pixel }
}

// The same snapshots drive the projection and both data views. Derive each
// depth from an integer to keep the slider and the plotted values aligned.
export function cameraSweep(mj: MainModule, sim: Sim, ray: boolean) {
  const readings = Array.from({ length: 41 }, (_, i) =>
    cameraReading(mj, sim, (10 + i) / 10, ray)
  )
  const rows = readings.map(({ point: [x, y, z], measured: [u, v] }) => [
    x,
    u,
    v,
    y,
    z,
  ])
  return { readings, rows }
}

// Raise the box off the horizontal scan plane to obtain a wall-only reading.
export const scannerXml = `<mujoco>
  <worldbody>
    <geom type="plane" size="0 0 0.1" pos="3 0 0" zaxis="-1 0 0"/>
    <body>
      <joint type="hinge" axis="0 0 1"/>
      <geom type="sphere" size="0.02"/>
      <site name="beam" zaxis="1 0 0"/>
    </body>
    <body pos="1.75 0 0">
      <joint type="slide" axis="0 0 1"/>
      <geom type="box" size="0.25 0.5 0.5"/>
    </body>
  </worldbody>
  <sensor><rangefinder site="beam"/></sensor>
</mujoco>`

export function scan(
  mj: MainModule,
  { model, data }: Sim,
  angle: number,
  box: boolean
) {
  const theta = degToRad(angle)
  mj.mj_resetData(model, data)
  data.qpos.set([theta, box ? 0 : 1])
  mj.mj_forward(model, data)
  const distance: number = data.sensordata[0]
  // Roundoff at ±60° must not discard a return at the inclusive limit.
  const hit = distance >= 0 && distance <= 6 + 1e-12
  const length = hit ? Math.min(distance, 6) : 6
  const x = length * Math.cos(theta)
  const y = length * Math.sin(theta)
  const object = hit ? (box && x <= 2 ? "box" : "wall") : null
  return { x, y, distance, hit, object, expected: wallHit(angle) }
}

// Only these integer bearings return a measurement within the 6 m limit.
// Never turn a miss or an out-of-range ray into a zero-distance sample.
export function scanSweep(mj: MainModule, sim: Sim, box: boolean) {
  const readings = Array.from({ length: 121 }, (_, i) =>
    scan(mj, sim, i - 60, box)
  )
  const rows = readings.map(({ distance, expected, x, y }, i) => [
    i - 60,
    distance,
    expected!.range,
    x,
    y,
  ])
  return { readings, rows }
}
