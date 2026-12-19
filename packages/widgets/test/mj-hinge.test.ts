import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { beforeAll, expect, it } from "vitest"
import rotations from "../../kinematics/fixtures/matrix_exp.json"
import routes from "../../kinematics/fixtures/non-euclidean.json"
import plans from "../../kinematics/fixtures/lqr-mpc.json"
import {
  arcSpeeds,
  controlSpeeds,
  firstColumn,
  hingeRun,
  rotationSamples,
  hingeXml,
  last,
} from "../src/mj-hinge-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

function run(lesson: string, speed: number) {
  const model = mj.MjModel.from_xml_string(hingeXml(lesson))
  const data = new mj.MjData(model)
  try {
    return hingeRun(mj, { model, data }, lesson, speed)
  } finally {
    data.delete()
    model.delete()
  }
}

it("reaches the same point via two arcs, with different unwrapped angles", () => {
  expect(arcSpeeds).toEqual(
    routes.joints
      .find((r) => r.goal === -170)!
      .arcs.slice()
      .reverse()
  )
  const [short, long] = arcSpeeds.map((speed) => run("non-euclidean", speed))
  expect(short![last / 2]!.angle).toBeCloseTo(180, 10)
  expect(long![last / 2]!.angle).toBeCloseTo(0, 10)
  expect(short![last]!.angle).toBeCloseTo(190, 10)
  expect(long![last]!.angle).toBeCloseTo(-170, 10)
  expect(long![last]!.point).toEqual(
    short![last]!.point.map((v) => expect.closeTo(v, 10))
  )
})

it("matches the Octave MatrixExp3 results for the axis of Example 3.12", () => {
  const cases = rotations.rotations.filter(
    (r) => Math.abs(r.omegaHat[1]! - Math.sqrt(3) / 2) < 1e-10
  )
  expect(cases.some((r) => r.thetaDeg === 30)).toBe(true)
  for (const { thetaDeg, R } of cases) {
    const expected = R.map((row) => expect.closeTo(row[0]!, 10))
    expect(run("matrix-exponential", thetaDeg)[last]!.point).toEqual(expected)
    expect(firstColumn(thetaDeg)).toEqual(expected)
  }
})

it("applies the first one-second commands to a finite-gain velocity servo", () => {
  const first = (mode: string) =>
    plans.find((p) => p.mode === mode && p.step === 0 && p.x === 4)!.first
  expect(controlSpeeds).toEqual(
    ["matched", "matched", "short"].map((mode) =>
      expect.closeTo(first(mode), 10)
    )
  )
  for (const speed of controlSpeeds) {
    const frames = run("lqr-mpc", speed)
    expect(frames[last]!.time).toBeCloseTo(1, 10)
    for (const f of frames) {
      // Unit inertia, dv/dt = 4 (command - v), initially at rest.
      const v = speed * (1 - Math.exp(-4 * f.time))
      expect(f.speed).toBeCloseTo(v, 7)
      expect(f.angle).toBeCloseTo(4 + speed * f.time - v / 4, 7)
    }
  }
})

it("shows the hidden z component of the first rotation matrix column", () => {
  for (const speed of [0, 30, -30, 360]) {
    const rows = rotationSamples(run("matrix-exponential", speed), true)
    expect(rows).toHaveLength(101)
    for (const [i, [t, z, angle, x, y]] of rows.entries()) {
      const theta = (speed * i) / 100
      expect(t).toBeCloseTo(i / 100, 11)
      expect(angle).toBeCloseTo(theta, 10)
      expect([x, y, z]).toEqual(
        firstColumn(theta).map((v) => expect.closeTo(v, 10))
      )
    }
  }
})
it("separates opposite midpoints while keeping the same endpoint for both arcs", () => {
  for (const [i, speed] of arcSpeeds.entries()) {
    const rows = rotationSamples(run("non-euclidean", speed), false)
    expect(rows[50]![1]).toBeCloseTo(i === 0 ? -1 : 1, 10)
    expect(rows[100]![1]).toBeCloseTo(Math.cos((170 * Math.PI) / 180), 10)
    expect(rows[100]![2]).toBeCloseTo(i === 0 ? 190 : -170, 10)
    expect(rows[100]![3]).toBeCloseTo(Math.sin((-170 * Math.PI) / 180), 10)
  }
})
