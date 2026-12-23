/**
 * A robot hand that learns where to grip a block from the score of a picture, in the MuJoCo
 * WebAssembly module. With one camera every point on the line of sight gets the full score.
 *
 * The hand tries places and keeps those that score higher. The pixels come from MuJoCo's
 * camera sensors. Afterwards the hand closes and lifts, and the physics decides whether the
 * block comes along.
 */

import type { MainModule, MjData, MjModel } from "@mujoco/mujoco"
import { uniform } from "@workspace/kinematics/reward-design"
import type { Vec3 } from "@workspace/kinematics/se3"

/** Pixels of both pictures. */
export const PICTURE = [320, 240] as const
const FOVY = 45
/** Focal length in pixels. */
export const FOCAL = PICTURE[1] / 2 / Math.tan((FOVY / 2) * (Math.PI / 180))

export const EYES = ["front", "side"] as const
export type Eye = (typeof EYES)[number]
/** The cameras in m, and the point that both look at. */
export const LENS: Record<Eye, Vec3> = {
  front: [0.8, 0, 0.35],
  side: [0, -0.8, 0.35],
}
const AIM: Vec3 = [0, 0, 0.08]

/** Half the edge of the block, and the middle of the block on the table. */
export const HALF = 0.025
export const BLOCK: Vec3 = [0, 0, HALF]
/** Where the hand starts, and how far it lifts. */
export const START: Vec3 = [0.3, 0.15, 0.25]
export const LIFT = 0.15

/** Boxes of the hand around the point between its fingertips: middle and half sizes. */
const OPEN = 0.045
export const HAND = {
  palm: { at: [0, 0, 0.09], half: [0.02, 0.06, 0.012] },
  left: { at: [0, OPEN, 0.03], half: [0.012, 0.006, 0.045] },
  right: { at: [0, -OPEN, 0.03], half: [0.012, 0.006, 0.045] },
} as const satisfies Record<string, { at: Vec3; half: Vec3 }>

type Axes = { right: Vec3; up: Vec3; ahead: Vec3 }

function axesOf(eye: Eye): Axes {
  const from = LENS[eye]
  const way = AIM.map((value, i) => value - from[i]!) as Vec3
  const length = Math.hypot(...way)
  const [x, y, z] = way.map((value) => value / length) as Vec3
  const flat = Math.hypot(x, y)
  const right: Vec3 = [y / flat, -x / flat, 0]
  return {
    right,
    up: [right[1] * z, -right[0] * z, right[0] * y - right[1] * x],
    ahead: [x, y, z],
  }
}
const AXES: Record<Eye, Axes> = { front: axesOf("front"), side: axesOf("side") }

/** A point as the camera sees it: pixels from the top left corner, and the depth in m. */
export function seen(eye: Eye, p: Vec3): readonly [number, number, number] {
  const { right, up, ahead } = AXES[eye]
  const from = LENS[eye]
  const along = (axis: Vec3) =>
    axis.reduce((sum, value, i) => sum + value * (p[i]! - from[i]!), 0)
  const depth = along(ahead)
  return [
    PICTURE[0] / 2 + (FOCAL * along(right)) / depth,
    PICTURE[1] / 2 - (FOCAL * along(up)) / depth,
    depth,
  ]
}

export const STEP = 0.002
const box = ({ at, half }: { at: Vec3; half: Vec3 }) =>
  `type="box" pos="${at.join(" ")}" size="${half.join(" ")}"`
const camera = (eye: Eye) =>
  `<camera name="${eye}" pos="${LENS[eye].join(" ")}" xyaxes="${[...AXES[eye].right, ...AXES[eye].up].join(" ")}" fovy="${FOVY}" resolution="${PICTURE.join(" ")}"/>`
const pixels = (site: string, eye: Eye) =>
  `<camprojection site="${site}" camera="${eye}"/>`

export const gripXml = `<mujoco model="hand that learns from pictures">
  <option timestep="${STEP}" cone="elliptic" impratio="10"/>
  <worldbody>
    <geom type="plane" size="1 1 0.1"/>
    ${EYES.map(camera).join("\n    ")}
    <body name="block" pos="${BLOCK.join(" ")}">
      <freejoint/>
      <geom type="box" size="${HALF} ${HALF} ${HALF}" mass="0.05" condim="4" friction="1 0.01 0.001"/>
      <site name="block"/>
    </body>
    <body name="hand" gravcomp="1">
      <joint name="x" type="slide" axis="1 0 0"/>
      <joint name="y" type="slide" axis="0 1 0"/>
      <joint name="z" type="slide" axis="0 0 1"/>
      <geom ${box(HAND.palm)} mass="0.6"/>
      <site name="grip"/>
      <body name="left" gravcomp="1">
        <joint name="left" type="slide" axis="0 -1 0" range="0 0.04"/>
        <geom ${box(HAND.left)} mass="0.05" condim="4" friction="1 0.01 0.001"/>
      </body>
      <body name="right" gravcomp="1">
        <joint name="right" type="slide" axis="0 1 0" range="0 0.04"/>
        <geom ${box(HAND.right)} mass="0.05" condim="4" friction="1 0.01 0.001"/>
      </body>
    </body>
  </worldbody>
  <actuator>
    <position joint="x" kp="900" dampratio="1"/>
    <position joint="y" kp="900" dampratio="1"/>
    <position joint="z" kp="900" dampratio="1"/>
    <position joint="left" kp="200" dampratio="1"/>
    <position joint="right" kp="200" dampratio="1"/>
  </actuator>
  <sensor>
    ${EYES.flatMap((eye) => [pixels("grip", eye), pixels("block", eye)]).join("\n    ")}
  </sensor>
</mujoco>`

/** The free joint of the block comes first: three numbers for the place, four for the turn. */
const HAND_AT = 7
const TRIES = 200

/** Everything that is needed to draw the scene. */
export interface Moment {
  phase: "learn" | "grip"
  /** Point between the fingertips. */
  hand: Vec3
  /** How far each finger has moved inwards. */
  closed: number
  block: { at: Vec3; turn: readonly [number, number, number, number] }
  score: number
}

export interface Lesson {
  frames: Moment[]
  /** Tries until the last better place, and how many places were better. */
  tries: number
  kept: number
}

export type Gripper = {
  /** Pixels between the hand and the block in one picture, for a hand at p. */
  gap: (eye: Eye, p: Vec3) => number
  learn: (cameras: 1 | 2, seed: number) => Lesson
  dispose: () => void
}

export function openGripper(mj: MainModule): Gripper {
  const model: MjModel = mj.MjModel.from_xml_string(gripXml)
  let data: MjData
  try {
    data = new mj.MjData(model)
  } catch (error) {
    model.delete()
    throw error
  }
  const put = (p: Vec3) => {
    mj.mj_resetData(model, data)
    p.forEach((value, i) => {
      data.qpos[HAND_AT + i] = value
      data.ctrl[i] = value
    })
    mj.mj_forward(model, data)
  }
  const pixelsApart = (eye: Eye) => {
    const all = data.sensordata as Float64Array
    const [u, v, a, b] = all.slice(
      4 * EYES.indexOf(eye),
      4 * EYES.indexOf(eye) + 4
    )
    return Math.hypot(u! - a!, v! - b!)
  }
  const scoreWith = (cameras: 1 | 2) => {
    const front = pixelsApart("front")
    return 100 - (cameras === 1 ? front : (front + pixelsApart("side")) / 2)
  }
  const now = (phase: Moment["phase"], cameras: 1 | 2): Moment => {
    const q = Array.from(data.qpos as Float64Array)
    return {
      phase,
      hand: q.slice(HAND_AT, HAND_AT + 3) as Vec3,
      closed: (q[HAND_AT + 3]! + q[HAND_AT + 4]!) / 2,
      block: {
        at: q.slice(0, 3) as Vec3,
        turn: q.slice(3, 7) as [number, number, number, number],
      },
      score: Math.max(0, scoreWith(cameras)),
    }
  }
  return {
    gap(eye, p) {
      put(p)
      return pixelsApart(eye)
    },
    learn(cameras, seed) {
      const random = uniform(seed)
      const normal = () =>
        Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random())
      let place = START
      put(place)
      let best = scoreWith(cameras)
      const frames = [now("learn", cameras)]
      let reach = 0.03
      let tries = 0
      for (let i = 1; i <= TRIES; i++) {
        const next = place.map((value) => value + reach * normal()) as Vec3
        // The fingers stay above the table.
        next[2] = Math.max(HALF, next[2])
        put(next)
        const score = scoreWith(cameras)
        if (score > best) {
          place = next
          best = score
          tries = i
          reach *= 1.5
          frames.push(now("learn", cameras))
        } else reach *= 0.88
      }
      const kept = frames.length - 1
      // Down from above, close the fingers, lift.
      const [x, y, z] = place
      put([x, y, z + 0.1])
      const [down, close, lift] = [0.5, 0.4, 0.9]
      const ease = (t: number) => {
        const s = Math.max(0, Math.min(1, t))
        return s * s * (3 - 2 * s)
      }
      for (let i = 0; i * STEP < down + close + lift + 0.2; i++) {
        const t = i * STEP
        data.ctrl[2] =
          z +
          0.1 * (1 - ease(t / down)) +
          LIFT * ease((t - down - close) / lift)
        data.ctrl[3] = data.ctrl[4] = 0.032 * ease((t - down) / close)
        mj.mj_step(model, data)
        if (i % 20 === 19) {
          // Positions and pictures of the same moment.
          mj.mj_forward(model, data)
          frames.push(now("grip", cameras))
        }
      }
      return { frames, tries, kept }
    },
    dispose() {
      data.delete()
      model.delete()
    },
  }
}
