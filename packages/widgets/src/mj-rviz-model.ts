import type { MainModule } from "@mujoco/mujoco"
import type { Vec3 } from "@workspace/kinematics"
import { degToRad } from "@workspace/kinematics/planar3r"
import { lidarScan, scanAngles } from "@workspace/kinematics/rviz-gazebo"
import type { Sim } from "./mj-shared"

// MuJoCo casts each ray along the local +Z axis of its site. All beams
// originate at the same laser frame, fixed to the front of the robot.
const sites = scanAngles.map((angle, i) => {
  const yaw = degToRad(angle)
  return `<site name="beam${i}" zaxis="${Math.cos(yaw)} ${Math.sin(yaw)} 0"/>`
})
const sensors = scanAngles.map(
  (_, i) => `<rangefinder site="beam${i}" data="dist point"/>`
)

// MJCF box sizes are half extents. The wall's near face is at x = 4 m.
export const xml = `<mujoco model="five laser rays">
  <worldbody>
    <geom name="wall" type="box" pos="4.05 1 0.75" size="0.05 4 0.75"/>
    <body name="base_link" pos="0 1 0">
      <joint type="slide" axis="1 0 0"/>
      <geom type="box" pos="0 0 0.15" size="0.30 0.225 0.15"/>
      <body name="laser" pos="0.25 0 0.40">
        ${sites.join("\n        ")}
      </body>
    </body>
  </worldbody>
  <sensor>
    ${sensors.join("\n    ")}
  </sensor>
</mujoco>`

export function wallScan(mj: MainModule, { model, data }: Sim, baseX: number) {
  const rays = lidarScan(baseX)
  mj.mj_resetData(model, data)
  data.qpos[0] = baseX
  mj.mj_forward(model, data)
  const [x, y, z] = data.site_xpos
  const origin: Vec3 = [x, y, z]
  const values = data.sensordata
  const readings = rays.map((expected, i) => {
    // Each rangefinder returns distance followed by its world-space hit.
    const offset = 4 * i
    const range: number = values[offset]
    if (!(range >= 0)) throw new Error("Laser ray missed the wall")
    const hit: Vec3 = [
      values[offset + 1],
      values[offset + 2],
      values[offset + 3],
    ]
    return { expected, range, hit }
  })
  const rows = readings.map(({ expected, range, hit }) => [
    expected.angleDeg,
    range,
    expected.range,
    ...hit,
  ])
  return { origin, readings, rows }
}
