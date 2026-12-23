/**
 * A hand with a camera above a cup, in the MuJoCo WebAssembly module. The hand looks at one
 * picture, works out where the cup is and moves there.
 *
 * MuJoCo keeps the fisheye camera in the model (all distortion coefficients zero: an ideal
 * equidistant lens), but its camprojection sensor refuses that camera. The pinhole pixel
 * therefore comes from MuJoCo, the fisheye pixel from the place of the cup in camera axes.
 */

import type { MainModule, MjData, MjModel } from "@mujoco/mujoco"
import { angle, place, type Mapping } from "@workspace/kinematics/fisheye"
import type { Vec3 } from "@workspace/kinematics/se3"

/** Pixels across both square pictures. */
export const PICTURE = 480
/** Fields of view in degrees, as in the experiment of arXiv:2402.10329. */
export const VIEW = { pinhole: 69, fisheye: 155 } as const
/** The camera above the table and above the middle of the cup, in m. */
export const LENS = 0.34
export const ABOVE = 0.3
export const CUP = { radius: 0.04, height: 0.08 } as const
export const TABLE = [1.2, 0.5] as const

export type Camera = keyof typeof VIEW
/** The camera, and the formula with which the hand reads the picture. */
export const READINGS = {
  pinhole: { camera: "pinhole", formula: "pinhole" },
  fisheye: { camera: "fisheye", formula: "equidistant" },
  mistaken: { camera: "fisheye", formula: "pinhole" },
} as const satisfies Record<string, { camera: Camera; formula: Mapping }>
export type Reading = keyof typeof READINGS

export const LENS_OF = {
  pinhole: "pinhole",
  fisheye: "equidistant",
} as const satisfies Record<Camera, Mapping>
const half = (camera: Camera) => (VIEW[camera] / 2) * (Math.PI / 180)
/** Focal length in pixels, so that the field of view fills the picture. */
export const FOCAL = {
  pinhole: PICTURE / 2 / Math.tan(half("pinhole")),
  fisheye: PICTURE / 2 / half("fisheye"),
} as const

export const STEP = 0.004
export const SECONDS = 1.6

const camera = (name: Camera, projection: string) =>
  `<camera name="${name}" projection="${projection}" resolution="${PICTURE} ${PICTURE}" sensorsize="0.0048 0.0048" focalpixel="${FOCAL[name]} ${FOCAL[name]}"/>`

export const handXml = `<mujoco model="hand with a camera">
  <option timestep="${STEP}"/>
  <worldbody>
    <geom type="box" pos="0 0 -0.02" size="${TABLE[0]} ${TABLE[1]} 0.02"/>
    <body name="cup" pos="0 0 ${CUP.height / 2}">
      <geom type="cylinder" size="${CUP.radius} ${CUP.height / 2}"/>
      <site name="cup"/>
    </body>
    <body name="hand" pos="0 0 ${LENS}">
      <joint name="slide" type="slide" axis="1 0 0"/>
      <geom type="box" size="0.05 0.03 0.015" mass="1"/>
      ${camera("pinhole", "perspective")}
      ${camera("fisheye", "fisheye")}
    </body>
  </worldbody>
  <actuator>
    <position name="hand" joint="slide" kp="60" dampratio="1"/>
  </actuator>
  <sensor>
    <camprojection site="cup" camera="pinhole"/>
    <framepos objtype="site" objname="cup" reftype="camera" refname="fisheye"/>
  </sensor>
</mujoco>`

/** Camera axes (x right, y down, z ahead) of a point above the table, for a hand at x. */
export const fromHand = (x: number, [px, py, pz]: Vec3): Vec3 => [
  px - x,
  -py,
  LENS - pz,
]

/** How far the hand has to move for a cup that appears `u` pixels right of the middle. */
export function wayTo(reading: Reading, u: number): number | null {
  const { camera: eye, formula } = READINGS[reading]
  if (Math.abs(u) > PICTURE / 2) return null
  const theta = angle(formula, Math.abs(u) / FOCAL[eye])!
  return Math.sign(u) * ABOVE * Math.tan(theta)
}

export type Hand = {
  /** Pixels of the cup from the middle of the picture (right, down), for a hand at x. */
  look: (eye: Camera, x: number) => readonly [number, number]
  /** Positions of the hand on its way from x to a target. */
  move: (x: number, target: number) => number[]
  /** Projection types and distortion coefficients that MuJoCo keeps for both cameras. */
  lenses: () => { fisheye: boolean[]; coefficients: number[] }
  dispose: () => void
}

export function openHand(mj: MainModule): Hand {
  const model: MjModel = mj.MjModel.from_xml_string(handXml)
  let data: MjData
  try {
    data = new mj.MjData(model)
  } catch (error) {
    model.delete()
    throw error
  }
  const put = (x: number) => {
    data.qpos[0] = x
    data.qvel[0] = 0
    data.ctrl[0] = x
    mj.mj_forward(model, data)
  }
  return {
    look(eye, x) {
      put(x)
      const [u, v, right, up, back] = data.sensordata as Float64Array
      if (eye === "pinhole") return [u! - PICTURE / 2, v! - PICTURE / 2]
      // MuJoCo's cameras look along -z with y up.
      return place(LENS_OF.fisheye, FOCAL.fisheye, [right!, -up!, -back!])!
    },
    move(x, target) {
      put(x)
      data.ctrl[0] = target
      return Array.from({ length: SECONDS / STEP }, () => {
        mj.mj_step(model, data)
        return data.qpos[0] as number
      })
    },
    lenses: () => ({
      fisheye: Array.from(
        model.cam_projection as ArrayLike<number>,
        (type) => type === mj.mjtProjection.mjPROJ_FISHEYE.value
      ),
      coefficients: Array.from(model.cam_distortion as ArrayLike<number>),
    }),
    dispose() {
      data.delete()
      model.delete()
    },
  }
}
