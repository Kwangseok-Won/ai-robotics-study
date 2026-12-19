import type { MainModule } from "@mujoco/mujoco"
import type { Sim } from "./mj-shared"
import {
  corridorDefault,
  corridorUpdate,
} from "@workspace/kinematics/particle-filter"
import {
  kalmanDefault,
  kalmanUpdate,
} from "@workspace/kinematics/kalman-filter"
import { slamDefault, slamUpdate } from "@workspace/kinematics/slam"

// The wall face is at x=0. Sites mark points, so they do not obstruct the ray.
// The cart coasts freely along x. A binary timestep keeps the 1 s endpoint exact.
export const corridorXml = `<mujoco model="corridor">
  <option timestep="0.015625" gravity="0 0 0"/>
  <worldbody>
    <geom type="box" size="0.125 1 1" pos="-0.125 0 0"/>
    <site name="beacon" pos="5 0 0"/>
    <site name="A" pos="6 0 0"/>
    <body name="robot">
      <joint type="slide" axis="1 0 0"/>
      <geom type="box" size="0.1 0.1 0.1" mass="1" contype="0" conaffinity="0"/>
      <site name="left" zaxis="-1 0 0"/>
    </body>
  </worldbody>
  <sensor>
    <rangefinder site="left"/>
    <framepos objtype="site" objname="beacon" reftype="body" refname="robot"/>
    <framepos objtype="site" objname="A" reftype="body" refname="robot"/>
  </sensor>
</mujoco>`

export const initial = {
  start: 2,
  speed: 1,
  reverse: 2,
  wall: false,
  ignoreCorrelation: false,
  rStd: 0.5,
  offset: 0,
}

function measure(
  mj: MainModule,
  { model, data }: Sim,
  lesson: string,
  input: typeof initial
) {
  const slam = lesson === "slam"
  const particles = lesson === "particle-filter"
  mj.mj_resetData(model, data)
  data.qpos[0] = slam ? 5 : particles ? input.start : initial.start
  data.qvel[0] = slam
    ? -input.reverse
    : particles
      ? corridorDefault.u
      : input.speed
  for (let i = 0; i < 64; i++) mj.mj_step(model, data)
  mj.mj_forward(model, data)
  const x = data.qpos[0]
  // rangefinder is scalar. Each framepos is (x,y,z) relative to the robot.
  const [wall, beaconX, , , markerX] = data.sensordata
  return { x, wall, beaconX, markerX }
}

function estimate(
  { x, wall, beaconX, markerX }: ReturnType<typeof measure>,
  lesson: string,
  input: typeof initial
) {
  if (lesson === "particle-filter") {
    const z = Math.abs(beaconX)
    const result = corridorUpdate({
      ...corridorDefault,
      z,
      wall: input.wall,
      wallRange: wall,
    })
    const peak = Math.max(...result.weights)
    return {
      kind: "particles",
      peak,
      best: result.x.filter((_, i) => result.weights[i] === peak),
      useWall: input.wall,
      x,
      z,
      wall,
      result,
      estimate: result.mean,
    } as const
  }
  if (lesson === "slam") {
    const { mean } = slamUpdate({
      ...slamDefault,
      z: markerX,
      ignoreCorrelation: input.ignoreCorrelation,
    })
    return {
      kind: "slam",
      x,
      z: markerX,
      estimate: mean[0]!,
      a: mean[1]!,
      b: mean[2]!,
    } as const
  }
  const z = wall + (lesson === "mahalanobis" ? input.offset : 0)
  const { kf } = kalmanUpdate({
    ...kalmanDefault,
    z,
    rStd: lesson === "kalman-filter" ? input.rStd : kalmanDefault.rStd,
  })
  const nis = (z - kf.predicted) ** 2 / kf.S
  const nees = (kf.mean - x) ** 2 / kf.variance
  return { kind: "wall", x, z, estimate: kf.mean, kf, nis, nees } as const
}

export function observe(
  mj: MainModule,
  sim: Sim,
  lesson: string,
  input: typeof initial
) {
  return estimate(measure(mj, sim, lesson, input), lesson, input)
}

export const observationControls = {
  start: { min: 1, max: 7, step: 1 },
  reverse: { min: 1, max: 4, step: 0.25 },
  speed: { min: 0, max: 2, step: 0.25 },
  rStd: { min: 0.25, max: 1.5, step: 0.25 },
  offset: { min: -1, max: 1, step: 0.25 },
}

export function observationSweep(
  mj: MainModule,
  sim: Sim,
  lesson: string,
  fixed: Pick<typeof initial, "speed" | "wall" | "ignoreCorrelation">
) {
  const axis =
    lesson === "particle-filter"
      ? "start"
      : lesson === "slam"
        ? "reverse"
        : lesson === "mahalanobis"
          ? "offset"
          : "rStd"
  const { min, max, step } = observationControls[axis]
  const settings = { ...initial, ...fixed }
  // Changing the assumed noise or a measurement bias leaves the motion
  // unchanged. Reuse the same sensor reading across those comparisons.
  const shared =
    axis === "offset" || axis === "rStd"
      ? measure(mj, sim, lesson, settings)
      : null
  const values = Array.from(
    { length: (max - min) / step + 1 },
    (_, i) => min + i * step
  )
  const readings = values.map((value) => {
    const input = { ...settings, [axis]: value }
    return shared
      ? estimate(shared, lesson, input)
      : observe(mj, sim, lesson, input)
  })
  const rows = readings.map((r, i) => {
    const value = values[i]!
    const error = Math.abs(r.x - r.estimate)
    if (r.kind === "particles")
      return [value, error, r.x, r.estimate, r.z, r.peak * 100]
    if (r.kind === "slam") return [value, r.b, r.a, r.x, r.estimate, r.z]
    if (axis === "offset") return [value, r.nis, r.nees, r.z, r.estimate, r.x]
    return [value, r.kf.gain, r.estimate, r.x, error]
  })
  return { axis, readings, rows } as const
}
