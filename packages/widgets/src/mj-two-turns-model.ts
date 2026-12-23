import type { MainModule } from "@mujoco/mujoco"
import {
  poseAngle,
  twoTurns,
  type Quat,
  type Vec3,
} from "@workspace/kinematics/great-circle"
import type { Sim } from "./mj-shared"

export const ANGLES = [
  [90, 90],
  [30, 40],
  [3, 4],
] as const
/** How the single turn of the second gripper is chosen. */
export type Rule = "computed" | "sum"
/** Samples of the motion, and the seconds between two of them. */
export const LAST = 80
export const SAMPLE_SECONDS = 0.05
const DEG = Math.PI / 180

/**
 * The single turn that the second gripper makes: the axis and angle computed with the
 * quaternion product, or the two angles added like the components of a vector.
 */
export function singleTurn(alpha: number, beta: number, rule: Rule) {
  if (rule === "sum") {
    const angle = Math.hypot(alpha, beta)
    return { axis: [alpha / angle, beta / angle, 0] as Vec3, angle }
  }
  const { axis, gamma } = twoTurns(alpha, beta, true)
  return { axis: axis!, angle: gamma }
}

/**
 * Two grippers at the same place. The first hangs on two hinges: the outer one along the
 * world y axis and the inner one along the x axis, so that turning the inner hinge by alpha
 * and the outer one by beta gives Rot(y, beta) Rot(x, alpha), the turn about x followed by
 * the turn about the fixed y axis. The second gripper has one hinge along `axis`. Each
 * framequat sensor reports the pose of its gripper as a unit quaternion (w, x, y, z).
 */
export const twoTurnsXml = (axis: Vec3) => `<mujoco>
  <option gravity="0 0 0"/>
  <worldbody>
    <body name="outer">
      <joint name="about-y" type="hinge" axis="0 1 0"/>
      <geom type="sphere" size="0.02" mass="0.1"/>
      <body name="two">
        <joint name="about-x" type="hinge" axis="1 0 0"/>
        <geom type="box" size="0.06 0.02 0.1" pos="0 0 0.1" mass="0.3"/>
      </body>
    </body>
    <body name="one">
      <joint name="single" type="hinge" axis="${axis.map((value) => value.toFixed(15)).join(" ")}"/>
      <geom type="box" size="0.06 0.02 0.1" pos="0 0 0.1" mass="0.3"/>
    </body>
  </worldbody>
  <sensor>
    <framequat objtype="body" objname="two"/>
    <framequat objtype="body" objname="one"/>
  </sensor>
</mujoco>`

/**
 * Moves both grippers without forces: the joint angles are set and MuJoCo computes the poses
 * (mj_forward). The first gripper turns about x during the first half and about y during the
 * second half; the second gripper turns about its one axis the whole time.
 */
export function turnBoth(
  mj: MainModule,
  { model, data }: Sim,
  alpha: number,
  beta: number,
  angle: number
) {
  const address = (name: string) =>
    model.jnt_qposadr[
      mj.mj_name2id(model, mj.mjtObj.mjOBJ_JOINT.value, name)
    ] as number
  const [aboutY, aboutX, single] = [
    address("about-y"),
    address("about-x"),
    address("single"),
  ]
  mj.mj_resetData(model, data)
  return Array.from({ length: LAST + 1 }, (_, i) => {
    const part = i / LAST
    const turned = [
      alpha * Math.min(1, 2 * part),
      beta * Math.max(0, 2 * part - 1),
      angle * part,
    ] as const
    data.qpos[aboutX] = turned[0] * DEG
    data.qpos[aboutY] = turned[1] * DEG
    data.qpos[single] = turned[2] * DEG
    mj.mj_forward(model, data)
    const read = data.sensordata as ArrayLike<number>
    const two: Quat = [read[0]!, read[1]!, read[2]!, read[3]!]
    const one: Quat = [read[4]!, read[5]!, read[6]!, read[7]!]
    return {
      time: i * SAMPLE_SECONDS,
      turned,
      two,
      one,
      /** Angle of the turn that would take one gripper to the pose of the other, degrees. */
      apart: poseAngle(two, one),
    }
  })
}

export type TurnSample = ReturnType<typeof turnBoth>[number]

/** Time, the three joint angles and the angle between the two poses. */
export const turnRow = ({ time, turned, apart }: TurnSample) => [
  time,
  turned[0],
  turned[1],
  turned[2],
  // Six decimals: equal poses leave 1e-7 degrees of rounding in the arccos.
  Math.round(apart * 1e6) / 1e6,
]
