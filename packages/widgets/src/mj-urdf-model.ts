import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"

// Preserve fixed child frames so we can read both by name from data.xpos.
export const urdfXml = `<robot name="branched_arm">
  <mujoco>
    <compiler fusestatic="false"/>
  </mujoco>
  <link name="base"/>
  <link name="upper">
    <inertial>
      <origin xyz="0.5 0 0"/>
      <mass value="1"/>
      <inertia ixx="0.001" iyy="0.084" izz="0.084" ixy="0" ixz="0" iyz="0"/>
    </inertial>
  </link>
  <link name="forearm">
    <inertial>
      <origin xyz="0.4 0 0"/>
      <mass value="1"/>
      <inertia ixx="0.001" iyy="0.054" izz="0.054" ixy="0" ixz="0" iyz="0"/>
    </inertial>
  </link>
  <link name="tip"/>
  <link name="camera"/>
  <joint name="J1" type="continuous">
    <parent link="base"/>
    <child link="upper"/>
    <origin xyz="0 0 0"/>
    <axis xyz="0 0 1"/>
  </joint>
  <joint name="J2" type="continuous">
    <parent link="upper"/>
    <child link="forearm"/>
    <origin xyz="1 0 0"/>
    <axis xyz="0 0 1"/>
  </joint>
  <joint name="tip_mount" type="fixed">
    <parent link="forearm"/>
    <child link="tip"/>
    <origin xyz="0.8 0 0"/>
  </joint>
  <joint name="camera_mount" type="fixed">
    <parent link="upper"/>
    <child link="camera"/>
    <origin xyz="0.5 0.2 0"/>
  </joint>
</robot>`

export const STEP_DEGREES = 5

export function urdfSweep(mj: MainModule, { model, data }: Sim) {
  const body = (name: string) => {
    const id = mj.mj_name2id(model, mj.mjtObj.mjOBJ_BODY.value, name)
    if (id < 0) throw new Error(`Missing URDF link ${name}`)
    return () => [data.xpos[3 * id]!, data.xpos[3 * id + 1]!] as const
  }
  const elbow = body("forearm")
  const tip = body("tip")
  const camera = body("camera")
  const joint = mj.mj_name2id(model, mj.mjtObj.mjOBJ_JOINT.value, "J2")
  if (joint < 0) throw new Error("Missing URDF joint J2")
  const address = model.jnt_qposadr[joint]!
  mj.mj_resetData(model, data)
  return Array.from({ length: 90 / STEP_DEGREES + 1 }, (_, step) => {
    const angle = step * STEP_DEGREES
    data.qpos[address] = (angle * Math.PI) / 180
    mj.mj_forward(model, data)
    return { angle, elbow: elbow(), tip: tip(), camera: camera() }
  })
}
