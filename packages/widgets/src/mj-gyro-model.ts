import type { MainModule } from "@mujoco/mujoco"
import {
  rotationStep,
  type StepRule,
  type Vec2,
} from "@workspace/kinematics/small-rotations"
import type { Sim } from "./mj-shared"

/** The robot turns at a constant 90 degrees per second. */
export const RATE = Math.PI / 2
const STEP = 0.001
const SECONDS = 10
/** Physics steps between two samples of the picture. */
const SAMPLE = 50
export const LAST = SECONDS / STEP / SAMPLE
export const SAMPLE_SECONDS = STEP * SAMPLE

/**
 * A disk on a vertical hinge without friction. The gyro sits on the disk and reads its angular
 * velocity in the frame of the disk; the third number is the rate about the vertical axis.
 */
export const gyroXml = `<mujoco>
  <option timestep="${STEP}" gravity="0 0 -9.81" integrator="Euler"/>
  <worldbody>
    <body name="robot" pos="0 0 0.05">
      <joint name="turn" type="hinge" axis="0 0 1"/>
      <geom type="cylinder" size="0.17 0.03" mass="2"/>
      <site name="imu" pos="0.05 0 0.03"/>
    </body>
  </worldbody>
  <sensor>
    <gyro site="imu"/>
  </sensor>
</mujoco>`

/**
 * Lets the disk turn for ten seconds. A program reads the gyro `hertz` times a second, adds
 * `bias` (rad/s) to each reading as a real gyro would, and turns its own arrow by reading
 * times interval with the chosen rule.
 */
export function readGyro(
  mj: MainModule,
  { model, data }: Sim,
  hertz: 100 | 1000,
  rule: StepRule,
  bias: number
) {
  const id = mj.mj_name2id(model, mj.mjtObj.mjOBJ_JOINT.value, "turn")
  const position = model.jnt_qposadr[id]
  mj.mj_resetData(model, data)
  data.qvel[model.jnt_dofadr[id]] = RATE
  const every = Math.round(1 / (hertz * STEP))
  const interval = every * STEP
  let arrow: Vec2 = [1, 0]
  let known = 0
  let reading = RATE + bias
  const sample = (i: number) => ({
    time: i * STEP,
    /** Angle of the disk in the simulation. */
    angle: data.qpos[position] as number,
    arrow,
    length: Math.hypot(arrow[0], arrow[1]),
    /** Angle that the arrow of the program has turned by. */
    known,
    /** Last reading of the gyro with its bias, rad/s. */
    reading,
  })
  const samples = [sample(0)]
  for (let i = 1; i <= LAST * SAMPLE; i++) {
    mj.mj_step(model, data)
    if (i % every === 0) {
      reading = (data.sensordata[2] as number) + bias
      const next = rotationStep(arrow, reading * interval, rule)
      known += Math.atan2(
        arrow[0] * next[1] - arrow[1] * next[0],
        arrow[0] * next[0] + arrow[1] * next[1]
      )
      arrow = next
    }
    if (i % SAMPLE === 0) samples.push(sample(i))
  }
  return samples
}

export type GyroSample = ReturnType<typeof readGyro>[number]

const DEG = Math.PI / 180

/** Time, length of the arrow, angle of the program minus the real one, real angle, reading. */
export const gyroRow = ({
  time,
  length,
  known,
  angle,
  reading,
}: GyroSample) => [
  time,
  // Nine decimals: an exact rotation leaves 1e-16 of rounding, which a plot would magnify.
  Math.round(length * 1e9) / 1e9,
  (known - angle) / DEG,
  angle / DEG,
  reading / DEG,
]
