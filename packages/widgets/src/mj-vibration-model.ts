import type { MainModule } from "@mujoco/mujoco"
import type { Part } from "@workspace/kinematics/vibration"
import type { Sim } from "./mj-shared"

const DEG = Math.PI / 180
/** The motor is told to turn by this many degrees in all. */
export const TARGET = 60
const STEP = 0.001
const SECONDS = 3
/** Physics steps between two samples of the picture. */
const SAMPLE = 10
export const LAST = SECONDS / STEP / SAMPLE
export const SAMPLE_SECONDS = STEP * SAMPLE

/** Spring of the gear and of the shaft in N m/rad, inertia of each rotor in kg m^2. */
export const STIFFNESS = 2
export const INERTIA = 0.02

/**
 * Two rotors on one axis. A position actuator pulls the first towards the commanded angle like
 * a spring (the elastic gear), and a second spring joins the tool to the arm. Nothing damps.
 */
export const shaftXml = `<mujoco>
  <option timestep="${STEP}" gravity="0 0 0" integrator="Euler"/>
  <worldbody>
    <body name="arm">
      <joint name="arm" type="hinge" axis="0 0 1"/>
      <inertial pos="0 0 0" mass="1" diaginertia="${INERTIA} ${INERTIA} ${INERTIA}"/>
      <body name="tool" pos="0 0 0.1">
        <joint name="tool" type="hinge" axis="0 0 1" stiffness="${STIFFNESS}"/>
        <inertial pos="0 0 0" mass="1" diaginertia="${INERTIA} ${INERTIA} ${INERTIA}"/>
      </body>
    </body>
  </worldbody>
  <actuator>
    <position name="motor" joint="arm" kp="${STIFFNESS}"/>
  </actuator>
</mujoco>`

/** Half periods of the two modes, rounded to the step of the simulation. */
export const SLOW_HALF = 0.508
export const FAST_HALF = 0.194

export const plans = {
  once: [{ share: 1, time: 0 }],
  twice: [
    { share: 0.5, time: 0 },
    { share: 0.5, time: SLOW_HALF },
  ],
  four: [
    { share: 0.25, time: 0 },
    { share: 0.25, time: FAST_HALF },
    { share: 0.25, time: SLOW_HALF },
    { share: 0.25, time: SLOW_HALF + FAST_HALF },
  ],
} as const satisfies Record<string, readonly Part[]>
export type Plan = keyof typeof plans

/** Sends the command in the parts of the plan and records three seconds; angles in degrees. */
export function runShaft(mj: MainModule, { model, data }: Sim, plan: Plan) {
  const address = (name: string) =>
    model.jnt_qposadr[
      mj.mj_name2id(model, mj.mjtObj.mjOBJ_JOINT.value, name)
    ] as number
  const arm = address("arm")
  const tool = address("tool")
  const parts: readonly Part[] = plans[plan]
  mj.mj_resetData(model, data)
  const sample = (i: number, command: number) => ({
    time: i * STEP,
    command,
    arm: (data.qpos[arm] as number) / DEG,
    /** The joint of the tool measures its angle against the arm. */
    tool: ((data.qpos[arm] as number) + (data.qpos[tool] as number)) / DEG,
  })
  const samples = [sample(0, 0)]
  for (let i = 1; i <= LAST * SAMPLE; i++) {
    // The command that holds during this step, in whole steps to keep rounding out.
    let share = 0
    for (const part of parts)
      if (Math.round(part.time / STEP) < i) share += part.share
    data.ctrl[0] = share * TARGET * DEG
    mj.mj_step(model, data)
    if (i % SAMPLE === 0) samples.push(sample(i, share * TARGET))
  }
  return samples
}

export type ShaftSample = ReturnType<typeof runShaft>[number]

/** Lowest and highest angle of the tool from the last part of the command on. */
export function toolRange(samples: readonly ShaftSample[], plan: Plan) {
  const from = plans[plan].at(-1)!.time
  let low = Infinity
  let high = -Infinity
  for (const { time, tool } of samples) {
    if (time < from - 1e-9) continue
    low = Math.min(low, tool)
    high = Math.max(high, tool)
  }
  return { from, low, high }
}

/** Time, tool, arm and command: seconds and degrees. */
export const shaftRow = ({ time, command, arm, tool }: ShaftSample) => [
  time,
  tool,
  arm,
  command,
]
