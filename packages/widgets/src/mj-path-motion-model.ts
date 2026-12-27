import type { MainModule } from "@mujoco/mujoco"
import {
  CSPACE_OBSTACLES,
  TWO_LINK_ARM,
  twoLinkPoints,
  type Vec2,
} from "@workspace/kinematics"
import { warehousePath } from "@workspace/kinematics/opennav"
import { warehouseXml } from "./mj-opennav-model"
import { edgeSamples, twoLinkXml } from "./mj-planning-model"
import type { Sim } from "./mj-shared"

export function pathMotionXml(lesson: string) {
  return lesson === "opennav" ? warehouseXml(true) : twoLinkXml
}

const rad = Math.PI / 180
export const pathSampleSeconds = 0.04
const settle = 1.6

// Command coordinates are radians on the arm and metres on the mobile base.
function waypoints(lesson: string, alternative: boolean) {
  if (lesson === "opennav") {
    return { route: warehousePath(alternative), interval: 1 }
  }
  if (lesson === "grid-search-heuristics") {
    const route = edgeSamples(alternative ? 4 : 8).map<Vec2>(([x, y]) => [
      x * rad,
      y * rad,
    ])
    return { route, interval: 0.12 }
  }
  // 370° and 10° are the same orientation. Give both paths the same speed.
  const goal = alternative ? 10 : 370
  const route: Vec2[] = [
    [350 * rad, 60 * rad],
    [goal * rad, 60 * rad],
  ]
  return { route, interval: Math.abs(goal - 350) / 25 }
}

function interpolate(route: Vec2[], segment: number): Vec2 {
  const i = Math.min(Math.floor(segment), route.length - 2)
  const u = Math.min(1, segment - i)
  const a = route[i]!,
    b = route[i + 1]!
  return [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]
}

export function trackPoint(base: boolean, q: Vec2) {
  return base ? q : twoLinkPoints(q[0], q[1], TWO_LINK_ARM).tip
}
export type PathFrame = {
  t: number
  target: Vec2
  actual: Vec2
  tip: Vec2
  elbow?: Vec2
  gap: number
  obstacle: string
  braking: boolean
}

export function pathMotion(
  mj: MainModule,
  { model, data }: Sim,
  lesson: string,
  alternative: boolean
) {
  const base = lesson === "opennav"
  const { route, interval } = waypoints(lesson, alternative)
  // Both source models declare the static obstacle geoms first.
  const obstacles = base
    ? ["선반", "카트"]
    : CSPACE_OBSTACLES.map((d) => d.name)
  const gap = (i: number) => {
    const first = obstacles.length
    const d = mj.mj_geomDistance(model, data, i, first, 15, null)
    return base
      ? d
      : Math.min(d, mj.mj_geomDistance(model, data, i, first + 1, 15, null))
  }
  const frames: PathFrame[] = []
  const dt = model.opt.timestep
  const stride = Math.round(pathSampleSeconds / dt)
  const mass: number = model.body_mass[1]
  const kp = base ? 64 * mass : 1750
  const kd = base ? 16 * mass : 365
  mj.mj_resetData(model, data)
  data.qpos.set(route[0]!)
  let target = route[0]!
  let last = Math.round(((route.length - 1) * interval + settle) / dt)
  let hit = -1
  for (let k = 0; k <= last; k++) {
    const t = k * dt
    mj.mj_forward(model, data)
    const contact = hit < 0 && data.ncon > 0
    if (contact) {
      hit = frames.length
      last = k + Math.round(settle / dt)
    }
    if (hit < 0) target = interpolate(route, t / interval)
    if (k % stride === 0 || contact || k === last) {
      const actual: Vec2 = [data.qpos[0], data.qpos[1]]
      const gaps = obstacles.map((_, i) => gap(i))
      const clearance = Math.min(...gaps)
      const sites = data.site_xpos
      frames.push({
        t,
        actual,
        target,
        tip: base ? actual : [sites[3], sites[4]],
        elbow: base ? undefined : [sites[0], sites[1]],
        gap: clearance,
        obstacle: obstacles[gaps.indexOf(clearance)]!,
        braking: hit >= 0,
      })
    }
    if (k === last) break
    // After first contact, remove the position term and retain viscous braking.
    for (let j = 0; j < 2; j++) {
      const error = hit < 0 ? target[j]! - data.qpos[j] : 0
      data.qfrc_applied[j] = kp * error - kd * data.qvel[j]
    }
    mj.mj_step(model, data)
  }
  const trail = base
    ? route
    : Array.from({ length: 121 }, (_, i) => {
        const p = interpolate(route, ((route.length - 1) * i) / 120)
        return trackPoint(false, p)
      })
  return { frames, hit, trail }
}
