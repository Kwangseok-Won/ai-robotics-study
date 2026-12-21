import { expect, it } from "vitest"
import friction from "../../kinematics/fixtures/friction.json"
import plans from "../../kinematics/fixtures/lqr-horizon.json"
import mjpc from "../../kinematics/fixtures/mjpc.json"
import mujoco from "../../kinematics/fixtures/mujoco.json"
import routes from "../../kinematics/fixtures/non-euclidean.json"
import osqp from "../../kinematics/fixtures/osqp.json"
import riccati from "../../kinematics/fixtures/riccati.json"
import { control } from "../src/spatial-control"
import type { Point } from "../src/spatial-types"

const close = (x: number) => expect.closeTo(x, 11)
const degrees = ([x, y]: Point) => (Math.atan2(y, x) * 180) / Math.PI

it("scales the cost into height at every Python gradient step", () => {
  const { at } = control["determinant-gradient"]
  for (let i = 0; i <= 5; i++) {
    const x = 0.2 ** i,
      y = 0.8 ** i,
      cost = 4 * x * x + y * y
    const pose = at(i)
    expect(pose.focus).toEqual([x, y, cost / 5].map(close))
    expect(pose.result).toContain(cost.toFixed(4))
  }
})

it("moves the weighted point toward A when temperature drops", () => {
  const { at } = control["norm-softmax"]
  const pose = at(1)
  expect(pose.result).toContain("0.6590, 0.2424, 0.0986")
  expect(pose.focus).toEqual(
    [1.1208704969532994, 0.3863000510001096, 0].map(close)
  )
  const distance = (t: number) => {
    const [x, y] = at(t).focus
    return Math.hypot(x - 2, y)
  }
  expect(distance(0.5)).toBeLessThan(distance(1))
  expect(distance(1)).toBeLessThan(distance(10))
})

it("uses the Octave Coulomb force including the static limit", () => {
  const { at } = control["friction-cone"]
  for (const row of friction.coulomb.filter(
    (r) => r.normal === 10 && r.muS === 0.5 && r.muK === 0.4
  )) {
    const pose = at(row.demand)
    expect(pose.focus).toEqual([row.net / 2, 0, 0])
    expect(pose.result).toContain(row.sticks ? "정지" : "미끄러짐")
    expect(pose.result).toContain(`마찰력 크기 ${row.friction.toFixed(1)} N`)
    expect(pose.result).toContain(`알짜힘 ${row.net.toFixed(1)} N`)
  }
  expect(at(5.1).focus[0]).toBeCloseTo(0.55, 12)
  expect(at(10).focus[0]).toBe(3)
})

it("reaches opposite points halfway along the two arcs", () => {
  const { at } = control["non-euclidean"]
  const goal = routes.joints.find((j) => j.goal === -170)!
  expect(degrees(at(0).focus)).toBeCloseTo(170, 11)
  expect(degrees(at(100).focus)).toBeCloseTo(goal.goal, 11)
  expect(at(50).focus).toEqual([-1, 0, 0].map(close))
  expect(at(50).dots.find((dot) => dot.tone === "violet")?.at).toEqual([
    1, 0, 0,
  ])
  expect(at(50).result).toContain("2.0000 m")
  for (const percent of [0, 100])
    expect(at(percent).result).toContain("간격 0.0000 m")
})

it("uses the MuJoCo target and the signed initial actuator torque", () => {
  const { at, initial } = control["mujoco-wasm"]
  expect(at(initial).focus).toEqual([...mujoco.target.tip, 0].map(close))
  expect(at(initial).strokes[0]!.points[1]).toEqual(
    [...mujoco.samples[0]!.tip, 0].map(close)
  )
  for (const angle of [-30, 0, 30])
    expect(at(angle).result).toContain(
      `${((64 * angle * Math.PI) / 180).toFixed(2)} N·m`
    )
})

it("matches both Octave end weights and the direct two-move solution", () => {
  const { at } = control["lqr-mpc"]
  for (const row of plans.filter((r) => r.r === 2 && r.horizon === 2)) {
    const pose = at(row.matched ? 2 : 0)
    expect(degrees(pose.focus)).toBeCloseTo(row.states[1]!, 11)
    expect(pose.result).toContain(row.gains[0]!.toFixed(4))
    expect(pose.result).toContain(row.inputs[0]!.toFixed(4))
  }
  // Cramer's rule for the 2 x 2 system solved by the Python example.
  for (const p of [0.1, 1, 2, 3.5, 6]) {
    const gain = ((1 + p) * (2 + p) - p * p) / ((3 + p) * (2 + p) - p * p)
    expect(degrees(at(p).focus)).toBeCloseTo(4 * (1 - gain), 11)
  }
  const matched = at(2)
  expect(matched.result).toContain("LQR과의 각도 차이 0.0000°")
  expect(at(0).result).toContain("LQR과의 각도 차이 0.6667°")
  expect(matched.strokes.find((s) => s.tone === "red")?.points[0]).toEqual(
    matched.focus
  )
  expect(matched.dots.find((dot) => dot.tone === "red")?.at).toEqual(
    matched.focus
  )
})

it("plots the two particle plans at the same time and scales cumulative cost into height", () => {
  const { at } = control["mujoco-mpc"]
  const { plans } = mjpc.find(({ r }) => r === 0.1)!
  for (let i = 0; i <= 5; i++) {
    const pose = at(i / 5)
    const red = pose.dots.find((dot) => dot.tone === "red")!.at
    for (const [index, point] of [
      [1, red],
      [2, pose.focus],
    ] as const) {
      const plan = plans[index]!
      const x = i === 0 ? 0 : plan.x[i - 1]!
      const sum = plan.stage.slice(0, i).reduce((a, b) => a + b, 0)
      expect(point).toEqual([x, 0.04 * i, sum / 5].map(close))
      expect(pose.result).toContain(
        `${x.toFixed(2)} m, 누적 비용 ${sum.toFixed(4)}`
      )
    }
  }
  expect(at(1).strokes.find((s) => s.tone === "teal")?.points).toEqual([
    [0.25, 0, 0],
    [0.25, 0.2, 0],
  ])
  expect(at(1).focus[2]).toBeCloseTo(0.1245, 11)
  expect(at(1).dots[0]!.at[2]).toBeCloseTo(0.1517, 11)
})

it("compares the two OSQP lesson plans at the tip of a 1 m link", () => {
  const { at } = control.osqp
  const optimal = osqp.cases.find((row) => row.limit === 1.5 && !row.hard)!.x!
  for (let i = 0; i <= 40; i++) {
    const t = i / 20
    const pose = at(t)
    const clipped = pose.dots.find((dot) => dot.tone === "red")!.at
    const common = 4 + optimal[0]! * Math.min(t, 1)
    const remaining = Math.max(0, t - 1)
    expect(degrees(pose.focus)).toBeCloseTo(
      common + optimal[1]! * remaining,
      11
    )
    expect(degrees(clipped)).toBeCloseTo(common - remaining, 11)
    const chord = 2000 * Math.sin((0.125 * remaining * Math.PI) / 180)
    expect(pose.result).toContain(`끝점 간격 ${chord.toFixed(2)} mm`)
  }
  expect(at(2).result).toContain(
    "1.250° · 한도만 적용 1.500° · 끝점 간격 4.36 mm"
  )
})

it("matches the zero-terminal-weight Octave trajectory through t=2", () => {
  const { at } = control.riccati
  for (const { elapsed, gain, angle, command } of riccati.find(
    (r) => r.a === 0
  )!.joint) {
    const pose = at(elapsed)
    expect(degrees(pose.focus)).toBeCloseTo(angle, 9)
    expect(pose.result).toContain(gain.toFixed(4))
    expect(pose.result).toContain(command.toFixed(4))
    expect(pose.result).toContain(angle.toFixed(4))
  }
})
