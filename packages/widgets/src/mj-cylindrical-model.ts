import type { MainModule } from "@mujoco/mujoco"
import type { Vec3 } from "@workspace/kinematics"
import { degToRad } from "@workspace/kinematics/planar3r"
import type { Sim } from "./mj-shared"

// The radial rail turns around world z. Its carriage carries the vertical
// guide. The origin is a reference height, so the guide spans both signs.
export const xml = `<mujoco model="cylindrical RPP">
  <option gravity="0 0 0"/>
  <default><geom contype="0" conaffinity="0"/></default>
  <worldbody>
    <body>
      <joint name="theta" type="hinge" axis="0 0 1"/>
      <geom type="capsule" fromto="0 0 0 4 0 0" size="0.05"/>
      <body>
        <joint name="radius" type="slide" axis="1 0 0" range="0 4"/>
        <geom type="capsule" fromto="0 0 -2 0 0 2" size="0.03"/>
        <body>
          <joint name="height" type="slide" axis="0 0 1" range="-2 2"/>
          <geom type="box" size="0.08 0.08 0.05"/>
          <site name="tip"/>
        </body>
      </body>
    </body>
  </worldbody>
  <sensor><framelinvel objtype="site" objname="tip"/></sensor>
</mujoco>`

export interface Reading {
  radius: number
  tip: Vec3
  velocity: Vec3
  speed: number
}

// Independent instantaneous measurements at the same angular velocity.
// framelinvel without a reference object uses the world axes.
export function radiusSweep(
  mj: MainModule,
  { model, data }: Sim,
  angle: number,
  height: number
) {
  mj.mj_resetData(model, data)
  data.qvel.set([degToRad(30), 0, 0])
  const readings = Array.from({ length: 41 }, (_, i): Reading => {
    const radius = i / 10
    data.qpos.set([degToRad(angle), radius, height])
    mj.mj_forward(model, data)
    const [x, y, z] = data.site_xpos
    const [vx, vy, vz] = data.sensordata
    return {
      radius,
      tip: [x, y, z],
      velocity: [vx, vy, vz],
      speed: Math.hypot(vx, vy, vz),
    }
  })
  const rows = readings.map(({ radius, speed, tip, velocity }) => [
    radius,
    speed,
    ...tip,
    ...velocity,
  ])
  return { readings, rows }
}
