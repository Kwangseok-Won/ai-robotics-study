import type { MainModule } from "@mujoco/mujoco"
import { sigmoid } from "@workspace/kinematics/norm-probability"
import { degToRad } from "@workspace/kinematics/planar3r"
import type { Vec2 } from "@workspace/kinematics"
import { scan } from "./mj-sensors-model"
import type { Sim } from "./mj-shared"

// Without a reference frame, framelinvel resolves the tip's velocity in
// world axes. A site-local velocimeter would give different components.
export const velocityXml = `<mujoco>
  <option gravity="0 0 0"/>
  <worldbody>
    <body>
      <joint type="hinge" axis="0 0 1"/>
      <geom type="capsule" size="0.025" fromto="0 0 0 1 0 0"/>
      <body pos="1 0 0">
        <joint type="hinge" axis="0 0 1"/>
        <geom type="capsule" size="0.025" fromto="0 0 0 0.8 0 0"/>
        <site name="tip" pos="0.8 0 0"/>
      </body>
    </body>
  </worldbody>
  <sensor><framelinvel objtype="site" objname="tip"/></sensor>
</mujoco>`

export function velocitySweep(mj: MainModule, { model, data }: Sim) {
  function measure(v1: number, v2: number): Vec2 {
    data.qvel.set([v1, v2])
    mj.mj_forward(model, data)
    const [x, y] = data.sensordata
    return [x, y]
  }

  mj.mj_resetData(model, data)
  const readings = Array.from({ length: 361 }, (_, i) => {
    const angle = i - 180
    data.qpos.set([degToRad(30), degToRad(angle)])
    // Probe both basis vectors at the exact same pose, without advancing time.
    const a = measure(1, 0)
    const b = measure(0, 1)
    const det = a[0] * b[1] - b[0] * a[1]
    return { angle, a, b, det, expected: 0.8 * Math.sin(degToRad(angle)) }
  })
  const rows = readings.map(({ angle, det, expected, a, b }) => [
    angle,
    det,
    expected,
    ...a,
    ...b,
  ])
  return { readings, rows }
}

export function occupancySweep(mj: MainModule, sim: Sim, box: boolean) {
  // This forward ray either hits the cell at 1.5 m or passes through it
  // to the wall at 3 m. The likelihood depends on the measurement alone.
  const { distance, hit } = scan(mj, sim, 0, box)
  if (!hit) throw new Error("Expected a forward range measurement")
  const near = distance <= 2
  const evidence = Math.log(near ? 7 / 3 : 3 / 7)
  // One simulated observation. The other counts are hypothetical independent
  // observations with the same outcome, starting at prior P(occupied) = 1/2.
  const rows = Array.from({ length: 7 }, (_, n) => {
    const logOdds = n * evidence
    return [n, sigmoid(logOdds), logOdds]
  })
  return { distance, near, rows }
}
