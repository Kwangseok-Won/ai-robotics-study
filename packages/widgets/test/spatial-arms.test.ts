import { expect, it } from "vitest"
import disks from "../../kinematics/fixtures/cspace.json"
import cylindrical from "../../kinematics/fixtures/cylindrical.json"
import matrix from "../../kinematics/fixtures/matrix_exp.json"
import polar from "../../kinematics/fixtures/polar.json"
import spherical from "../../kinematics/fixtures/spherical.json"
import { arms } from "../src/spatial-arms"

const close = (v: number) => expect.closeTo(v, 11)

it("moves the last two links together about joint 2 of the 3R arm", () => {
  const { at } = arms["forward-kinematics-3r"]
  const pose = at(45)
  expect(pose.focus).toEqual(
    [1.459450970382083, 1.376268279072263, 0].map(close)
  )
  expect(pose.result).toContain("15°")
  expect(at(120).focus).toEqual([Math.sqrt(3) / 10, 1.3, 0].map(close))
  for (const angle of [-30, 45, 120]) {
    const [x, y] = at(angle).focus
    expect(Math.hypot(x - Math.sqrt(3) / 2, y - 0.5)).toBeCloseTo(
      Math.sqrt(1.12),
      12
    )
  }
})

it("distinguishes the elbow radius from the distance to the home tip", () => {
  const { at, presets } = arms["body-poe"]
  const home = at(0).focus
  expect(home).toEqual([2.2, 0, 0].map(close))
  const offset = 1.2 / Math.sqrt(2)
  expect(at(45).focus).toEqual([1 + offset, offset, 0].map(close))
  for (const angle of presets) {
    const { strokes, dots, focus, radius, result } = at(angle)
    const links = strokes.find((s) => s.kind === "link")!.points
    expect(links[1]).toEqual([1, 0, 0])
    expect(links.at(-1)).toEqual(focus)
    const lengths = links
      .slice(1)
      .map(([x, y], i) => Math.hypot(x - links[i]![0], y - links[i]![1]))
    expect(lengths).toEqual([1, 0.8, 0.4].map(close))
    expect(dots.find((d) => d.tone === "violet")!.at).toEqual(home.map(close))
    expect(strokes.find((s) => s.tone === "teal")!.points).toContainEqual(
      focus.map(close)
    )
    expect(result).toContain("둘째 joint에서 1.2000 m")
    expect(radius / 4).toBeCloseTo(0.35, 12)
    if (Math.abs(angle) === 90) {
      const [x, y] = focus
      expect(x).toBeCloseTo(1, 12)
      expect(y).toBeCloseTo(Math.sign(angle) * 1.2, 12)
      expect(Math.hypot(x - home[0], y - home[1]).toFixed(4)).toBe("1.6971")
    }
  }
})

it("matches the first column of Octave MatrixExp3 in both directions", () => {
  const { at } = arms["matrix-exponential"]
  for (const angle of [-30, 0, 30]) {
    const { R } = matrix.rotations.find(
      ({ omegaHat, thetaDeg }) =>
        thetaDeg === angle &&
        Math.abs(omegaHat[1]! - Math.sqrt(3) / 2) < 1e-10 &&
        Math.abs(omegaHat[2]! - 0.5) < 1e-10
    )!
    expect(at(angle).focus).toEqual(R.map((row) => close(row[0]!)))
  }
})

it("identifies the nearest obstacle and repeats the same posture after one turn", () => {
  const { at } = arms["configuration-space-topology"]
  expect(at(0).result).toContain("원판 A · 최소 간격 -0.3112 m")
  expect(at(60).result).toContain("원판 C · 최소 간격 0.1971 m")
  expect(at(360).focus).toEqual(at(0).focus.map(close))
  expect(at(360).result).toBe(at(0).result)
  for (let i = 0; i < disks.k; i++) {
    const colliding = disks.grid[23 * disks.k + i] !== 0
    expect(at(i * 10).result.endsWith("충돌")).toBe(colliding)
  }
})

it("draws the shorter arc from the starting tip across 0° to the 60° goal", () => {
  const { at } = arms["grid-search-heuristics"]
  const goal = at(60)
  expect(goal.result).toContain("정사각형 0칸 · 토러스 0칸")
  for (const [start, direct, shortest] of [
    [300, 24, 12],
    [350, 29, 7],
  ] as const) {
    const pose = at(start)
    expect(pose.result).toContain(`정사각형 ${direct}칸 · 토러스 ${shortest}칸`)
    const { points } = pose.strokes.find((s) => s.tone === "teal")!
    expect(points[0]).toEqual(pose.focus.map(close))
    expect(points.at(-1)).toEqual(goal.focus.map(close))
    expect(points).toContainEqual(at(0).focus.map(close))
    const detour = pose.strokes.find((s) => s.tone === "slate")!
    expect(detour.points).toContainEqual(at(180).focus.map(close))
    expect(detour.points.at(-1)).toEqual(goal.focus.map(close))
  }
})

it("rotates the fixed 2 m observation about the sensor at (1, -1)", () => {
  const { at, presets } = arms["polar-coordinates"]
  for (const heading of presets) {
    const { world } = polar.points.find(
      ({ r, theta, yaw }) => r === 2 && theta === 60 && yaw === heading
    )!
    expect(at(heading).focus).toEqual([...world, 0].map(close))
  }
})

it("matches the Octave cylindrical positions and tangent vectors on and off the axis", () => {
  const { at, presets } = arms["cylindrical-coordinates"]
  for (const radius of presets) {
    const { point, velocity } = cylindrical.find(
      ({ r, deg, z }) => r === radius && deg === 60 && z === 1.5
    )!
    const pose = at(radius)
    expect(pose.focus).toEqual(point.map(close))
    expect(pose.result).toContain(`${Math.hypot(...velocity).toFixed(4)} m/s`)
    const arrow = pose.strokes.find((s) => s.kind === "arrow")
    if (radius === 0) expect(arrow).toBeUndefined()
    else
      expect(arrow?.points[1]).toEqual(
        point.map((p, i) => close(p + velocity[i]!))
      )
  }
})

it("matches the Octave spherical motion on both sides of the equator and at the poles", () => {
  const { at } = arms["spherical-coordinates"]
  for (const angle of [0, 30, 90, 150, 180]) {
    const { point, velocity } = spherical.find(
      ({ rho, thetaDeg, phiDeg }) =>
        rho === 4 && thetaDeg === 60 && phiDeg === angle
    )!
    const pose = at(angle)
    expect(pose.focus).toEqual(point.map(close))
    expect(pose.result).toContain(`${Math.hypot(...velocity).toFixed(4)} m/s`)
  }
})

it("draws the 2R pen velocity tangent to the elbow circle at half scale", () => {
  const lab = arms["twist-jacobians"]
  for (const a of lab.presets) {
    const {
      focus: [x, y],
      strokes,
    } = lab.at(a)
    const [ex, ey] = strokes.find((s) => s.kind === "arrow")!.points[1]!
    expect(Math.hypot(x - 1, y)).toBeCloseTo(0.8, 11)
    expect([ex - x, ey - y]).toEqual([close(-y * 0.5), close((x - 1) * 0.5)])
  }
  expect(lab.at(90).result).toContain("(-0.8000, 0.0000)")
})

it("changes the sign of the holding torque across the shoulder height", () => {
  const { at } = arms["arm-statics"]
  for (const [a, value] of [
    [-90, "1.6000"],
    [0, "0.0000"],
    [90, "-1.6000"],
  ] as const) {
    const pose = at(a)
    expect(pose.result).toContain("J1 " + value + " N·m · J2 " + value + " N·m")
    const [x, y] = pose.focus
    expect(pose.strokes.find((s) => s.kind === "arrow")!.points[1]).toEqual([
      x + 0.5,
      y,
      0,
    ])
  }
})

it("collapses the velocity ellipse to a vertical segment at both singular postures", () => {
  const { at } = arms.manipulability
  for (const b of [0, 180]) {
    const { focus, strokes } = at(b)
    const segment = strokes[1]!.points
    expect(segment).toHaveLength(2)
    expect(segment.map((p) => p[0])).toEqual([focus[0], focus[0]])
    expect(segment[0]![1]).toBeCloseTo(-0.4 * Math.hypot(focus[0], 0.8), 11)
  }
  const ellipse = at(90).strokes[1]!.points
  expect(ellipse[0]).toEqual([close(0.68), close(1.2), 0])
  expect(ellipse[18]).toEqual([close(0.68), close(0.8), 0])
})
