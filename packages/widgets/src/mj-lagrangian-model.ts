import type { MainModule } from "@mujoco/mujoco"
import {
  GRAVITY,
  gravityTorque,
  steadyTorque,
  unitArm,
  velocityTorque,
  type Pair,
} from "@workspace/kinematics/lagrangian"
import type { Sim } from "./mj-shared"

export const TIMESTEP = 0.001
/** Time between two frames of the drawing, and the length of a run, in s. */
export const FRAME = 0.02
export const DURATION = 2
const START: Pair = [-Math.PI / 2, Math.PI / 2]

const [first, second] = unitArm.masses
const [upper, lower] = unitArm.lengths
// A point mass sits at the end of each link. MuJoCo asks for some inertia, so it is tiny.
const inertia = `diaginertia="1e-9 1e-9 1e-9"`

/** The arm in the vertical plane of x and z. A positive angle lifts a link. */
export const armXml = `<mujoco model="two links with a motor each">
  <option timestep="${TIMESTEP}" gravity="0 0 -${GRAVITY}" integrator="Euler"/>
  <default><joint type="hinge" axis="0 -1 0"/></default>
  <worldbody>
    <body>
      <joint name="joint 1"/>
      <inertial pos="${upper} 0 0" mass="${first}" ${inertia}/>
      <body pos="${upper} 0 0">
        <joint name="joint 2"/>
        <inertial pos="${lower} 0 0" mass="${second}" ${inertia}/>
      </body>
    </body>
  </worldbody>
  <actuator>
    <motor joint="joint 1"/>
    <motor joint="joint 2"/>
  </actuator>
</mujoco>`

export interface Parts {
  velocity: boolean
  gravity: boolean
}

/**
 * Motor 1 keeps joint 1 at a constant speed. Motor 2 gets the parts of equation (8.10)
 * that are switched on. The run ends when the elbow is straight or after DURATION.
 */
export function holdElbow(
  mj: MainModule,
  { model, data }: Sim,
  speed: number,
  parts: Parts
) {
  mj.mj_resetData(model, data)
  data.qpos.set(START)
  data.qvel.set([speed, 0])
  const samples = []
  const last = Math.round(DURATION / TIMESTEP)
  let before: Pair = START
  for (let k = 0; ; k++) {
    const theta: Pair = [data.qpos[0], data.qpos[1]]
    const rate: Pair = [data.qvel[0], data.qvel[1]]
    const turning = velocityTorque(theta[1], rate, unitArm).total[1]
    const holding = gravityTorque(theta, unitArm)[1]
    const given = (parts.velocity ? turning : 0) + (parts.gravity ? holding : 0)
    const straight = theta[1] <= 0
    if (straight || k % Math.round(FRAME / TIMESTEP) === 0) {
      // MuJoCo's own answer: the torque that lets no joint change its speed.
      data.qacc.fill(0)
      mj.mj_inverse(model, data)
      // The elbow passes 0 degrees within the last step.
      const late = straight ? theta[1] / (theta[1] - before[1]) : 0
      samples.push({
        t: (k - late) * TIMESTEP,
        theta: [
          theta[0] - late * (theta[0] - before[0]),
          straight ? 0 : theta[1],
        ] as Pair,
        speed: rate[0],
        needed: turning + holding,
        inverse: data.qfrc_inverse[1] as number,
        given,
      })
    }
    if (straight || k === last) return { samples, straight }
    before = theta
    data.ctrl.set([steadyTorque(theta, rate, given, unitArm), given])
    mj.mj_step(model, data)
  }
}

export type Sample = ReturnType<typeof holdElbow>["samples"][number]

export const elbowDegrees = ({ theta }: Sample) => (theta[1] * 180) / Math.PI

/** Time, missing torque, elbow angle, needed torque twice and given torque. */
export const elbowRow = (sample: Sample) => [
  sample.t,
  sample.needed - sample.given,
  elbowDegrees(sample),
  sample.needed,
  sample.inverse,
  sample.given,
]
