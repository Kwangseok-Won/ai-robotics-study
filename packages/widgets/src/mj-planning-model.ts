import type { MainModule } from "@mujoco/mujoco"
import {
  aStar,
  CSPACE_K,
  CSPACE_OBSTACLES,
  freeMask,
  gridCoords,
  gridIndex,
  obstacleGrid,
  potentialAt,
  TWO_LINK_ARM,
  type Connectivity,
  type Vec2,
} from "@workspace/kinematics"
import type { Sim } from "./mj-shared"

const { L1, L2, linkRadius } = TWO_LINK_ARM

// In the z=0 plane the signed distance from a sphere to a capsule is
// exactly the lesson's disk-to-link clearance. The world geoms come first.
export const twoLinkXml = `<mujoco>
  <option gravity="0 0 0"/>
  <worldbody>
    ${CSPACE_OBSTACLES.map(
      ({ name, x, y, r }) =>
        `<geom type="sphere" name="${name}" pos="${x} ${y} 0" size="${r}"/>`
    ).join("\n    ")}
    <body>
      <joint type="hinge" axis="0 0 1"/>
      <geom type="capsule" size="${linkRadius}" fromto="0 0 0 ${L1} 0 0"/>
      <site pos="${L1} 0 0"/>
      <body pos="${L1} 0 0">
        <joint type="hinge" axis="0 0 1"/>
        <geom type="capsule" size="${linkRadius}" fromto="0 0 0 ${L2} 0 0"/>
        <site pos="${L2} 0 0"/>
      </body>
    </body>
  </worldbody>
</mujoco>`

export function inspectPose(
  mj: MainModule,
  { model, data }: Sim,
  angles: Vec2
) {
  mj.mj_resetData(model, data)
  data.qpos.set(angles.map((a) => (a * Math.PI) / 180))
  mj.mj_forward(model, data)
  // The 10 m cutoff exceeds the arm span plus the farthest obstacle.
  const distances = CSPACE_OBSTACLES.map((_, i) => {
    const first = CSPACE_OBSTACLES.length
    return Math.min(
      mj.mj_geomDistance(model, data, i, first, 10, null),
      mj.mj_geomDistance(model, data, i, first + 1, 10, null)
    )
  })
  const site = data.site_xpos
  const elbow: Vec2 = [site[0], site[1]]
  const tip: Vec2 = [site[3], site[4]]
  return {
    angles,
    elbow,
    tip,
    distances,
    collision: distances.some((d) => d <= 0),
  }
}

export const angleStep = 360 / CSPACE_K

// Include the repeated endpoint so the chart shows the seam of the torus.
export function jointSweep(mj: MainModule, sim: Sim, first: number) {
  return Array.from({ length: CSPACE_K + 1 }, (_, i) => {
    const second = i * angleStep
    const { distances } = inspectPose(mj, sim, [first, second])
    return [second, Math.min(...distances), ...distances]
  })
}

export function edgeRow(
  { angles, distances }: ReturnType<typeof inspectPose>,
  index: number
) {
  return [index, Math.min(...distances), ...angles, ...distances]
}

// A* tests the grid nodes. Sample each edge at one-degree increments in
// the moving joints for a second, independent check between these nodes.
export function edgeSamples(connectivity: Connectivity): Vec2[] {
  const free = freeMask(obstacleGrid(CSPACE_K, TWO_LINK_ARM, CSPACE_OBSTACLES))
  const { path } = aStar(free, CSPACE_K, gridIndex(19, 6), gridIndex(20, 7), {
    connectivity,
    wrap: true,
    heuristic: connectivity === 8 ? "octile" : "manhattan",
  })
  const stride = angleStep
  if (!path.length) return []
  const [a, b] = gridCoords(path[0]!)
  const samples: Vec2[] = [[a * stride, b * stride]]
  for (let i = 1; i < path.length; i++) {
    const [x, y] = gridCoords(path[i]!)
    const [u, v] = gridCoords(path[i - 1]!)
    for (let j = 1; j <= stride; j++) {
      samples.push([u * stride + (x - u) * j, v * stride + (y - v) * j])
    }
  }
  return samples
}

// The two obstacles are symmetric about y=0. Constrain motion to that
// line and apply the field's x force and viscous drag at every step.
export const sliderXml = `<mujoco>
  <option timestep="0.01" gravity="0 0 0" integrator="Euler"/>
  <worldbody>
    <body>
      <joint type="slide" axis="1 0 0"/>
      <geom type="sphere" size="0.05" mass="1" contype="0" conaffinity="0"/>
    </body>
  </worldbody>
</mujoco>`

export function fieldMotion(
  mj: MainModule,
  { model, data }: Sim,
  damping: number
) {
  mj.mj_resetData(model, data)
  data.qpos[0] = 1
  const frames = []
  for (let i = 0; i <= 1200; i++) {
    const x: number = data.qpos[0]
    const velocity: number = data.qvel[0]
    const force = potentialAt([x, 0], 0.6, 0).force[0]
    if (i % 10 === 0) frames.push({ time: data.time, x, velocity, force })
    if (i === 1200) break
    data.qfrc_applied[0] = force - damping * velocity
    mj.mj_step(model, data)
  }
  return frames
}

export function fieldRow({
  time,
  velocity,
  x,
  force,
}: ReturnType<typeof fieldMotion>[number]) {
  return [time, velocity, x, force]
}
