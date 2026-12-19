import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"

// ENU world axes. The inspection point starts at the origin, 20 m south
// of the hinge. The link is a kinematic construction for the circular path.
export const xml = `<mujoco model="inspection route">
  <option gravity="0 0 0"/>
  <worldbody>
    <body pos="0 20 0">
      <joint type="hinge" axis="0 0 1"/>
      <geom type="capsule" fromto="0 0 0 0 -20 0" size="0.05"/>
      <site name="robot" pos="0 -20 0"/>
    </body>
  </worldbody>
  <sensor><framelinvel objtype="site" objname="robot"/></sensor>
</mujoco>`

export function routeSweep(mj: MainModule, { model, data }: Sim) {
  mj.mj_resetData(model, data)
  const omega = Math.PI / 20
  data.qvel.set([omega])
  const readings = Array.from({ length: 41 }, (_, time) => {
    // Evaluate each prescribed pose directly, without integration.
    data.qpos.set([time * omega])
    mj.mj_forward(model, data)
    const [east, north] = data.site_xpos
    const [ve, vn] = data.sensordata
    return { time, east, north, ve, vn, speed: Math.hypot(ve, vn) }
  })
  // LessonData plots the first two columns and retains the others in the grid.
  const rows = (first: "east" | "north", second: "east" | "north") =>
    readings.map((r) => [r.time, r[first], r[second], r.ve, r.vn, r.speed])
  return { readings, east: rows("east", "north"), north: rows("north", "east") }
}
