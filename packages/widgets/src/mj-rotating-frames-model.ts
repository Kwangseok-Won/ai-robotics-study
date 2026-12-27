import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"

// No gravity, contact, damping or controller in this planar snapshot.
export const railXml = `<mujoco model="Rotating rail">
 <option gravity="0 0 0"/>
 <worldbody>
  <body>
   <joint type="hinge" axis="0 0 1"/>
   <geom type="box" size="1.4 .03 .03" pos="1.4 0 0" mass="2" contype="0" conaffinity="0"/>
   <body pos="2 0 0">
    <joint type="slide" axis="1 0 0"/>
    <geom type="sphere" size=".09" mass="1" contype="0" conaffinity="0"/>
    <site name="P"/>
   </body>
  </body>
 </worldbody>
 <sensor>
  <framelinvel objtype="site" objname="P"/>
  <framelinacc objtype="site" objname="P"/>
 </sensor>
</mujoco>`

export function railSweep(mj: MainModule, { model, data }: Sim) {
  mj.mj_resetData(model, data)
  return Array.from({ length: 17 }, (_, i) => {
    const speed = (i - 8) / 8
    data.qvel[0] = 1
    data.qvel[1] = speed
    // Balance the bias forces to keep both generalized speeds constant
    // while still measuring nonzero Cartesian acceleration at P.
    mj.mj_forward(model, data)
    data.qfrc_applied.set(data.qfrc_bias)
    mj.mj_forward(model, data)
    const d = data.sensordata
    return { speed, vx: d[0]!, vy: d[1]!, ax: d[3]!, ay: d[4]! }
  })
}

// At constant angular speed compare a motor holding the radial speed with
// a freely sliding mass. The two generalized mass axes are orthogonal.
export function railRun(mj: MainModule, { model, data }: Sim, driven: boolean) {
  mj.mj_resetData(model, data)
  data.qvel.set([1, 1])
  const frames = []
  const steps = Math.round(0.5 / model.opt.timestep)
  for (let k = 0; k <= steps; k++) {
    mj.mj_forward(model, data)
    data.qfrc_applied[0] = data.qfrc_bias[0]!
    data.qfrc_applied[1] = driven ? data.qfrc_bias[1]! : 0
    if (k % 5 === 0) {
      const x = data.site_xpos[0]!,
        y = data.site_xpos[1]!
      frames.push({
        time: data.time,
        railEnd: [2.8 * data.xmat[9]!, 2.8 * data.xmat[12]!] as const,
        tip: [x, y] as const,
        radius: Math.hypot(x, y),
        speed: data.qvel[1]!,
        force: data.qfrc_applied[1]!,
      })
    }
    if (k < steps) mj.mj_step(model, data)
  }
  return frames
}
