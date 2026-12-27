import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"

// The rangefinder casts along the site's local +z, aligned here with world +x.
export const wallXml = `<mujoco model="Delayed laser">
  <worldbody>
    <geom type="box" size=".05 1 .5" pos="4.05 1 .5"/>
    <body name="base" pos="1 1 0">
      <joint type="slide" axis="1 0 0"/>
      <geom type="box" size=".2 .12 .1" pos="0 0 .1"/>
      <site name="laser" pos=".25 0 .4" zaxis="1 0 0"/>
    </body>
  </worldbody>
  <sensor>
    <framepos objtype="site" objname="laser"/>
    <rangefinder site="laser"/>
  </sensor>
</mujoco>`

export function wallSweep(mj: MainModule, { model, data }: Sim) {
  mj.mj_resetData(model, data)
  let saved = 0
  return Array.from({ length: 11 }, (_, i) => {
    const delay = i / 10
    data.qpos[0] = delay
    mj.mj_forward(model, data)
    const sensor = data.sensordata[0]!
    const range = data.sensordata[3]!
    if (i === 0) saved = range
    return {
      time: 10 + delay,
      sensor,
      range,
      live: sensor + range,
      stale: sensor + saved,
    }
  })
}
