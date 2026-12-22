import type { MainModule } from "@mujoco/mujoco"
import {
  buoyPlace,
  channelSpeed,
  channelVelocity,
  channelWidth,
  river,
} from "@workspace/kinematics/flow"
import type { Sim } from "./mj-shared"

const TIMESTEP = 0.002
/** Ten steps between two samples. */
export const FRAME = 0.02
export const RADIUS = 0.1
/** Place of the fixed meter. */
export const POST = 2
/** The ball starts beside the middle line. */
const SIDE = 0.3

/**
 * A ball in moving air, seen from above. MuJoCo knows one wind for the whole world; the
 * program sets it to the speed of the air at the ball before every step.
 */
export const ballXml = (grams: number) => `<mujoco model="ball in moving air">
  <option timestep="${TIMESTEP}" gravity="0 0 0" density="1.2" viscosity="0.00002" integrator="implicitfast"/>
  <worldbody>
    <body name="ball">
      <joint name="x" type="slide" axis="1 0 0"/>
      <joint name="y" type="slide" axis="0 1 0"/>
      <geom type="sphere" size="${RADIUS}" mass="${grams / 1000}"/>
    </body>
  </worldbody>
</mujoco>`

/** The meter on its post always reads this. */
export const postSpeed = channelSpeed(POST)

/** Where a piece of air is that started together with the ball. */
export function airPlace(t: number): [number, number] {
  const x = Math.min(river.length, buoyPlace(Math.min(6, t)))
  return [x, (SIDE * channelWidth(x)) / channelWidth(0)]
}

/** Lets the ball go until the end of the channel, at rest or as fast as the air. */
export function letGo(mj: MainModule, { model, data }: Sim, withAir: boolean) {
  mj.mj_resetData(model, data)
  data.qpos[1] = SIDE
  if (withAir) data.qvel.set(channelVelocity(0, SIDE))
  const samples = []
  let atPost: number | undefined
  for (let k = 0; ; k++) {
    const [x, y] = data.qpos as number[]
    const air = channelVelocity(Math.min(x!, river.length), y!)
    const speed: number = data.qvel[0]
    const done = x! >= river.length
    if (x! >= POST) atPost ??= speed
    if (done || k % Math.round(FRAME / TIMESTEP) === 0)
      samples.push({ t: k * TIMESTEP, x: x!, y: y!, speed, air: air[0] })
    if (done) return { samples, atPost: atPost! }
    model.opt.wind[0] = air[0]
    model.opt.wind[1] = air[1]
    mj.mj_step(model, data)
  }
}

export type BallSample = ReturnType<typeof letGo>["samples"][number]

export const ballRow = ({ t, x, speed, air }: BallSample) => [
  t,
  air - speed,
  speed,
  air,
  x,
  airPlace(t)[0],
]
