import type { MainModule } from "@mujoco/mujoco"
import type { Vec3 } from "@workspace/kinematics"
import { degToRad } from "@workspace/kinematics/planar3r"
import type { Sim } from "./mj-shared"

// The second hinge rotates about the first body's local y-axis. Positive
// tilt moves the rail from +z toward local +x. Extension follows the rail.
export const xml = `<mujoco model="spherical RRP">
  <option gravity="0 0 0"/>
  <default><geom contype="0" conaffinity="0"/></default>
  <worldbody>
    <body>
      <joint name="theta" type="hinge" axis="0 0 1"/>
      <geom type="cylinder" size="0.12 0.05"/>
      <body>
        <joint name="phi" type="hinge" axis="0 1 0" range="0 180"/>
        <geom type="capsule" fromto="0 0 0 0 0 5" size="0.03"/>
        <body>
          <joint name="rho" type="slide" axis="0 0 1" range="0 5"/>
          <geom type="box" size="0.06 0.06 0.08"/>
          <site name="tip"/>
        </body>
      </body>
    </body>
  </worldbody>
  <sensor><framelinvel objtype="site" objname="tip"/></sensor>
</mujoco>`

export interface Reading {
  tip: Vec3
  velocity: Vec3
  radius: number
  speed: number
}

// Each sample measures the instantaneous world velocity from a pure change
// in azimuth. Varying phi across the table does not imply a tilt velocity.
export function polarSweep(
  mj: MainModule,
  { model, data }: Sim,
  rho: number,
  theta: number
) {
  mj.mj_resetData(model, data)
  data.qvel.set([degToRad(30), 0, 0])
  const readings = Array.from({ length: 181 }, (_, phi): Reading => {
    data.qpos.set([degToRad(theta), degToRad(phi), rho])
    mj.mj_forward(model, data)
    const [x, y, z] = data.site_xpos
    const [vx, vy, vz] = data.sensordata
    return {
      tip: [x, y, z],
      velocity: [vx, vy, vz],
      radius: Math.hypot(x, y),
      speed: Math.hypot(vx, vy, vz),
    }
  })
  const rows = readings.map(({ radius, speed, tip, velocity }, phi) => [
    phi,
    speed,
    radius,
    ...tip,
    ...velocity,
  ])
  return { readings, rows }
}
