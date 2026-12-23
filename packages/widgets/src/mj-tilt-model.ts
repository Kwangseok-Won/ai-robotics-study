import type { MainModule } from "@mujoco/mujoco"
import {
  G,
  tiltFromOneAxis,
  tiltFromTwoAxes,
} from "@workspace/kinematics/sensor-angles"
import type { Sim } from "./mj-shared"

const DEG = Math.PI / 180
const TIMESTEP = 0.002
const STEPS_PER_FRAME = 10
/** Seconds between two samples of the picture. */
export const FRAME = STEPS_PER_FRAME * TIMESTEP
/** Each of the four parts of the drive takes this long: rest, push, constant speed, brake. */
export const PART = 1
export const LAST = Math.round((4 * PART) / FRAME)
/** How hard the cart is pushed and braked, in m/s^2. */
export const PUSH = 1
const CART_MASS = 2
const BOARD_MASS = 0.5
export const TILTS = [0, 30, 80] as const
export type Tilt = (typeof TILTS)[number]

// The board turns about the y axis of the cart, and its centre of mass and the accelerometer
// lie on that axis. So neither gravity nor a push of the cart tries to turn the board, and
// the sensor feels the acceleration of the cart only. A positive angle lifts the +x end.
export const tiltXml = `<mujoco model="accelerometer on a tilted board on a cart">
  <option timestep="${TIMESTEP}" gravity="0 0 -${G}" integrator="implicitfast"/>
  <worldbody>
    <body name="cart" pos="0 0 0.05">
      <joint name="slide" type="slide" axis="1 0 0"/>
      <geom type="box" size="0.15 0.08 0.03" mass="${CART_MASS}"/>
      <body name="board" pos="0 0 0.2">
        <joint name="tilt" type="hinge" axis="0 -1 0"/>
        <geom type="box" size="0.12 0.06 0.01" mass="${BOARD_MASS}"/>
        <site name="imu"/>
      </body>
    </body>
  </worldbody>
  <actuator>
    <motor joint="slide"/>
    <position joint="tilt" kp="200" kv="10"/>
  </actuator>
  <sensor>
    <accelerometer site="imu"/>
  </sensor>
</mujoco>`

/** The acceleration that the motor gives the cart at the time t, in m/s^2. */
export function pushAt(time: number): number {
  if (time >= PART && time < 2 * PART) return PUSH
  if (time >= 3 * PART && time < 4 * PART) return -PUSH
  return 0
}

/**
 * Drives the cart for four seconds with the board held at `degrees`: one second at rest, one
 * second of pushing, one second at constant speed and one second of braking. Every sample
 * holds what the accelerometer reads and the tilt that the two formulas compute from it.
 */
export function driveTilted(
  mj: MainModule,
  { model, data }: Sim,
  degrees: Tilt
) {
  const id = (name: string) =>
    mj.mj_name2id(model, mj.mjtObj.mjOBJ_JOINT.value, name)
  const slide = model.jnt_qposadr[id("slide")]!
  const hinge = model.jnt_qposadr[id("tilt")]!
  const speed = model.jnt_dofadr[id("slide")]!
  mj.mj_resetData(model, data)
  data.qpos[hinge] = degrees * DEG
  const samples = []
  const steps = LAST * STEPS_PER_FRAME
  for (let k = 0; k <= steps; k++) {
    const time = k * TIMESTEP
    const push = pushAt(time)
    data.ctrl.set([(CART_MASS + BOARD_MASS) * push, degrees * DEG])
    // Accelerations and the sensors that depend on them belong to the state before the step.
    mj.mj_forward(model, data)
    if (k % STEPS_PER_FRAME === 0) {
      const [ax, , az] = data.sensordata as Float64Array
      const one = tiltFromOneAxis(ax! / G)
      samples.push({
        time,
        push,
        /** Position and speed of the cart, m and m/s. */
        x: data.qpos[slide] as number,
        speed: data.qvel[speed] as number,
        /** The angle of the board in the simulation, radians. */
        tilt: data.qpos[hinge] as number,
        /** The readings along and across the board, m/s^2. */
        along: ax!,
        across: az!,
        /** The length of the measured vector in g. */
        size: Math.hypot(ax!, az!) / G,
        /** arcsin(a_x / g), or null when the reading is larger than 1 g. */
        oneAxis: one,
        /** atan2(a_x, a_z). */
        twoAxes: tiltFromTwoAxes(ax!, az!),
      })
    }
    if (k < steps) mj.mj_step(model, data)
  }
  return samples
}

export type TiltSample = ReturnType<typeof driveTilted>[number]

/** Time, tilt from two axes, tilt from one axis, length of the reading, acceleration of the cart. */
export const tiltRow = ({ time, twoAxes, oneAxis, size, push }: TiltSample) => [
  time,
  twoAxes / DEG,
  oneAxis === null ? Number.NaN : oneAxis / DEG,
  size,
  push,
]
