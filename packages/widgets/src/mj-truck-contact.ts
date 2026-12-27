import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"

export const sampleSeconds = 0.02
const substeps = 80
const mass = 100
const footRadius = 0.01

// The truck frame translates without rotating. The support surface is infinite.
// The round feet and the top also bound the legs against the flat floor.
export function tableXml(height: number) {
  return `<mujoco>
  <option timestep="${sampleSeconds / substeps}" gravity="0 0 -10" cone="elliptic" impratio="100"/>
  <default><geom friction=".3" solref=".007 1"/></default>
  <worldbody>
    <geom type="plane" size="0 0 .02"/>
    <body pos="0 0 ${height}">
      <joint type="slide" axis="1 0 0"/>
      <joint type="slide" axis="0 0 1"/>
      <joint type="hinge" axis="0 -1 0"/>
      <inertial pos="0 0 0" mass="${mass}" diaginertia="2 2 2"/>
      <geom type="sphere" size="${footRadius}" pos="-.15 0 ${footRadius - height}"/>
      <geom type="sphere" size="${footRadius}" pos=".15 0 ${footRadius - height}"/>
      <geom type="capsule" size=".02" fromto="-.22 0 .02 .22 0 .02"/>
      <site name="a" size=".03" pos="-.15 0 ${footRadius - height}"/>
      <site name="b" size=".03" pos=".15 0 ${footRadius - height}"/>
      <site name="top" type="capsule" size=".04" fromto="-.22 0 .02 .22 0 .02"/>
    </body>
  </worldbody>
  <sensor><touch site="a"/><touch site="b"/><touch site="top"/></sensor>
</mujoco>`
}

export type TableFrame = {
  t: number
  x: number
  z: number
  angle: number
  a: number
  b: number
  top: number
}

export function simulateTable(
  mj: MainModule,
  { model, data }: Sim,
  acceleration: number
): TableFrame[] {
  mj.mj_resetData(model, data)
  // Let the supports settle before time zero, then start the truck to the left.
  for (let i = 0; i < 400; i++) mj.mj_step(model, data)
  mj.mj_forward(model, data)
  const sensors: Float64Array = data.sensordata
  // Average normal forces over the last 100 ms. Solver steps are much shorter
  // than the time between frames, so a single sample could miss an impact.
  const recent: number[][] = []
  return Array.from({ length: 81 }, (_, frame) => {
    if (frame > 0) {
      data.qfrc_applied[0] = mass * acceleration
      const forces = [0, 0, 0]
      for (let i = 0; i < substeps; i++) {
        mj.mj_step(model, data)
        for (let j = 0; j < 3; j++)
          forces[j] = forces[j]! + sensors[j]! / substeps
      }
      recent.push(forces)
      if (recent.length > 5) recent.shift()
    }
    const normal = (j: number) =>
      recent.length
        ? recent.reduce((sum, f) => sum + f[j]!, 0) / recent.length
        : sensors[j]!
    return {
      t: frame * sampleSeconds,
      x: data.qpos[0]!,
      z: model.body_pos[5]! + data.qpos[1]!,
      angle: (data.qpos[2]! * 180) / Math.PI,
      a: normal(0),
      b: normal(1),
      top: normal(2),
    }
  })
}
