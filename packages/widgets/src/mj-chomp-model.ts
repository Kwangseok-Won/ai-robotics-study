import type { MainModule } from "@mujoco/mujoco"
import {
  LINK_RADIUS,
  clearance,
  foldingArm,
  improve,
  straightPath,
  whole,
  type Config,
} from "@workspace/kinematics/chomp"
import type { Sim } from "./mj-shared"

const DEG = Math.PI / 180
const TIMESTEP = 0.002
const STEPS_PER_FRAME = 10
/** Seconds between two frames of the drawing. */
export const FRAME = STEPS_PER_FRAME * TIMESTEP
/** Seconds that the servos get after the last command to settle. */
const HOLD = 0.5

/** The only one of the poles that the folding arm comes near. */
export const pole = foldingArm.obstacles[1]!
const { paths } = improve(foldingArm, straightPath(foldingArm, 30), 10)

/** The joint angles of the path after so many updates, and its clearance in metres. */
export const plan = (updates: number) => ({
  path: whole(foldingArm, paths[updates]!),
  planned: clearance(foldingArm, paths[updates]!),
})

const servo = `kp="200" kv="40" forcerange="-60 60"`
const link = (name: string, mass: number) =>
  `<geom name="${name}" type="capsule" fromto="0 0 0 1 0 0" size="${LINK_RADIUS}" mass="${mass}"/>`

// Both joints turn about vertical axes, so gravity does not load the servos.
export const armXml = `<mujoco model="arm folding past a pole">
  <option timestep="${TIMESTEP}" integrator="implicitfast"/>
  <default><geom friction="0.2"/></default>
  <worldbody>
    <geom name="pole" type="cylinder" pos="${pole.x} ${pole.y} 0" size="${pole.r} 0.1"/>
    <body>
      <joint name="shoulder" axis="0 0 1"/>
      ${link("upper arm", 2)}
      <body pos="1 0 0">
        <joint name="elbow" axis="0 0 1"/>
        ${link("forearm", 1)}
      </body>
    </body>
  </worldbody>
  <actuator>
    <position joint="shoulder" ${servo}/>
    <position joint="elbow" ${servo}/>
  </actuator>
</mujoco>`

/** The joint angles after this part of the path, 0 at its start and 1 at its end. */
function along(path: readonly Config[], part: number) {
  const place = Math.min(1, part) * (path.length - 1)
  const i = Math.min(path.length - 2, Math.floor(place))
  return path[i]!.map((q, k) => q + (place - i) * (path[i + 1]![k]! - q))
}

/** Position servos follow the path in this many seconds. MuJoCo measures the distance. */
export function foldArm(
  mj: MainModule,
  { model, data }: Sim,
  path: readonly Config[],
  seconds: number
) {
  mj.mj_resetData(model, data)
  data.qpos.set(path[0]!)
  const [post, ...links] = ["pole", "upper arm", "forearm"].map((name) =>
    mj.mj_name2id(model, mj.mjtObj.mjOBJ_GEOM.value, name)
  )
  const samples = []
  // A frame keeps the smallest distance of its physics steps, so that no touch is lost.
  let distance = Infinity
  const steps = Math.round((seconds + HOLD) / TIMESTEP)
  for (let k = 0; k <= steps; k++) {
    const command = along(path, (k * TIMESTEP) / seconds)
    // The first half of a physics step places the links, the second half moves them.
    mj.mj_step1(model, data)
    for (const geom of links)
      distance = Math.min(
        distance,
        mj.mj_geomDistance(model, data, geom, post!, 5, null)
      )
    if (k % STEPS_PER_FRAME === 0) {
      const q = Array.from(data.qpos as ArrayLike<number>)
      const late = q.map((angle, i) => command[i]! - angle)
      samples.push({ t: k * TIMESTEP, q, command, late, distance })
      distance = Infinity
    }
    data.ctrl.set(command)
    mj.mj_step2(model, data)
  }
  const last = samples.at(-1)!
  return {
    samples,
    /** Smallest distance between arm and pole in metres, negative while they touch. */
    least: Math.min(...samples.map((sample) => sample.distance)),
    /** When the arm first touches the pole, in seconds. */
    touch: samples.find((sample) => sample.distance < 0)?.t,
    /** Largest angle between the command and a joint. */
    lag: Math.max(...samples.flatMap(({ late }) => late.map(Math.abs))),
    arrived: last.late.every((angle) => Math.abs(angle) < 3 * DEG),
  }
}

export const armRow = ({
  t,
  q,
  late,
  distance,
}: ReturnType<typeof foldArm>["samples"][number]) => [
  t,
  100 * distance,
  ...[...late, ...q].map((angle) => angle / DEG),
]
