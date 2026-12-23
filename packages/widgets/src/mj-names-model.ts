/**
 * One robot file attached twice to a scene, in the MuJoCo WebAssembly module. MuJoCo refuses a
 * name that is already taken, so the second robot needs a prefix of its own.
 */

import type { MainModule, MjData, MjModel } from "@mujoco/mujoco"

/** Seconds per step, and seconds that a command lasts. */
export const STEP = 0.01
export const SECONDS = 1
/** Time after the command in which the robots come to rest. */
const REST = 0.3

export const robotXml = `<mujoco model="robot">
  <worldbody>
    <body name="base_link" pos="0 0 0.1">
      <joint name="drive" type="slide" axis="1 0 0"/>
      <geom type="box" size="0.2 0.14 0.06" mass="4"/>
    </body>
  </worldbody>
  <actuator>
    <velocity name="cmd_vel" joint="drive" kv="200"/>
  </actuator>
</mujoco>`

/** Prefixes of the first and the second robot. */
export type Prefixes = readonly [string, string]

export const sceneXml = ([a, b]: Prefixes) => `<mujoco model="two robots">
  <option timestep="${STEP}"/>
  <asset>
    <model name="robot" file="robot.xml"/>
  </asset>
  <worldbody>
    <frame pos="0 0.4 0">
      <attach model="robot" body="base_link" prefix="${a}"/>
    </frame>
    <frame pos="5 -0.4 0">
      <attach model="robot" body="base_link" prefix="${b}"/>
    </frame>
  </worldbody>
</mujoco>`

export type Scene = {
  bodies: string[]
  actuators: string[]
  /** Positions along the floor in m. */
  positions: () => number[]
  /** 1 m/s to one actuator for a second. Returns the positions after every step. */
  drive: (actuator: string) => number[][]
  dispose: () => void
}

/** The scene, or the words with which MuJoCo refuses it. */
export function openScene(
  mj: MainModule,
  prefixes: Prefixes
): Scene | { error: string } {
  const files = new mj.MjVFS()
  let model: MjModel
  try {
    files.addBuffer("robot.xml", new TextEncoder().encode(robotXml))
    model = mj.MjModel.from_xml_string(sceneXml(prefixes), files)
  } catch (error) {
    const text = String((error as Error)?.message ?? error)
    const said = text.match(/XML Error: *([^\n]*)/)?.[1]?.trim()
    return { error: said ?? text.trim() }
  } finally {
    files.delete()
  }
  let data: MjData
  try {
    data = new mj.MjData(model)
  } catch (error) {
    model.delete()
    throw error
  }
  mj.mj_forward(model, data)
  const names = (type: number, count: number) =>
    Array.from({ length: count }, (_, i) => mj.mj_id2name(model, type, i)!)
  const actuators = names(mj.mjtObj.mjOBJ_ACTUATOR.value, model.nu)
  const positions = () => [1, 2].map((body) => data.xpos[3 * body]!)
  return {
    // Body 0 is the world.
    bodies: names(mj.mjtObj.mjOBJ_BODY.value, model.nbody).slice(1),
    actuators,
    positions,
    drive(actuator) {
      const which = actuators.indexOf(actuator)
      return Array.from({ length: (SECONDS + REST) / STEP }, (_, i) => {
        data.ctrl[which] = i * STEP < SECONDS ? 1 : 0
        mj.mj_step(model, data)
        mj.mj_kinematics(model, data)
        return positions()
      })
    },
    dispose() {
      data.delete()
      model.delete()
    },
  }
}
