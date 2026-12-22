import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import {
  boxCenter,
  degToRad,
  intersectPlaneZ,
  intrinsicInverse,
  pixelRay,
  radToDeg,
  rrrpFK,
  rrrpIK,
  type Box,
  type Mat4,
  type RrrpArm,
  type RrrpJoints,
} from "../src/index"
import {
  NEWTON_GUESSES,
  NEWTON_STOP,
  errorTwist,
  millimetres,
  newtonIterates,
  newtonStep,
  type NewtonGuess,
  type ToolPose,
} from "../src/newton-ik"

type Row4 = [number, number, number, number]

interface Fixture {
  lengths: [number, number, number]
  toolHeight: number
  target: Row4
  stop: number
  runs: {
    guess: NewtonGuess
    iterates: {
      joints: RrrpJoints
      tool: [number, number, number]
      distance: number
      height: number
      turn: number
    }[]
  }[]
  steps: { joints: RrrpJoints; target: Row4; twist: Row4; step: RrrpJoints }[]
}

const here = dirname(fileURLToPath(import.meta.url))
const read = (...path: string[]) =>
  JSON.parse(readFileSync(join(here, "..", ...path), "utf8")) as unknown
const fixture = read("fixtures", "newton-ik.json") as Fixture
const scene = read("..", "widgets", "src", "yolo-arm", "scene.json") as {
  camera: { f: number; cx: number; cy: number; Tsc: Mat4 }
  arm: RrrpArm
  detections: { name: string; box: Box; height: number | null }[]
}

const pose = ([x, y, z, phi]: Row4): ToolPose => ({ x, y, z, phi })
const arm: RrrpArm = {
  lengths: fixture.lengths,
  toolHeight: fixture.toolHeight,
}
const target = pose(fixture.target)
const run = (guess: NewtonGuess) =>
  newtonIterates(arm, target, [0, degToRad(guess), 0, 0])

/** The joint values as the lesson's tables write them: degrees and metres. */
const shown = (joints: RrrpJoints) => [
  ...joints.slice(0, 3).map((angle) => radToDeg(angle).toFixed(2)),
  joints[3].toFixed(2),
]
const distances = (guess: NewtonGuess) =>
  run(guess).map(({ distance }) => millimetres(distance))

describe("Newton-Raphson inverse kinematics of the lesson's arm", () => {
  it("aims at the apple that the lesson computes from its box", () => {
    const { f, cx, cy, Tsc } = scene.camera
    const kInverse = intrinsicInverse([
      [f, 0, cx],
      [0, f, cy],
      [0, 0, 1],
    ])
    const apple = scene.detections.find(({ name }) => name === "apple")!
    const hit = intersectPlaneZ(
      pixelRay(kInverse, Tsc, boxCenter(apple.box)),
      apple.height!
    )!
    expect(hit.point[0]).toBeCloseTo(target.x, 12)
    expect(hit.point[1]).toBeCloseTo(target.y, 12)
    expect(hit.point[2]).toBeCloseTo(target.z, 12)
    expect(Math.atan2(hit.point[1], hit.point[0])).toBeCloseTo(target.phi, 12)
    expect([target.x, target.y].map((v) => v.toFixed(4))).toEqual([
      "0.3121",
      "0.1729",
    ])
    expect(target.z.toFixed(2)).toBe("0.04")
    expect(radToDeg(target.phi).toFixed(2)).toBe("28.99")
    expect(scene.arm.lengths).toEqual(arm.lengths)
    expect(scene.arm.toolHeight).toBe(arm.toolHeight)
  })

  it("solves one step like MatrixLog6, JacobianSpace and pinv", () => {
    expect(fixture.steps).toHaveLength(36)
    for (const { joints, target: goal, twist, step } of fixture.steps) {
      const t = rrrpFK(arm, joints)
      const tool: ToolPose = {
        x: t[0][3],
        y: t[1][3],
        z: t[2][3],
        phi: Math.atan2(t[1][0], t[0][0]),
      }
      const mine = errorTwist(tool, pose(goal))
      const values = [mine.wz, mine.vx, mine.vy, mine.vz]
      values.forEach((v, k) => expect(v).toBeCloseTo(twist[k]!, 12))
      newtonStep(arm, joints, mine).forEach((v, k) =>
        expect(v).toBeCloseTo(step[k]!, 10)
      )
    }
  })

  it("repeats the library's loop from each guess", () => {
    expect(fixture.stop).toBe(NEWTON_STOP)
    expect(fixture.runs.map(({ guess }) => guess)).toEqual([...NEWTON_GUESSES])
    for (const { guess, iterates } of fixture.runs) {
      const mine = run(guess)
      expect(mine).toHaveLength(iterates.length)
      iterates.forEach((expected, i) => {
        const { joints, points, distance, height, turn } = mine[i]!
        joints.forEach((v, k) => expect(v).toBeCloseTo(expected.joints[k]!, 9))
        expect(points[3][0]).toBeCloseTo(expected.tool[0], 10)
        expect(points[3][1]).toBeCloseTo(expected.tool[1], 10)
        expect(distance).toBeCloseTo(expected.distance, 10)
        expect(height).toBeCloseTo(expected.height, 12)
        expect(turn).toBeCloseTo(expected.turn, 9)
      })
    }
  })

  it("gets the height and the direction right in the first iteration", () => {
    for (const guess of NEWTON_GUESSES) {
      const [start, ...rest] = run(guess)
      expect((Math.abs(start!.height) * 1000).toFixed(1)).toBe("130.0")
      for (const { height, turn } of rest) {
        expect(Math.abs(height)).toBeLessThan(1e-12)
        expect(Math.abs(turn)).toBeLessThan(1e-9)
      }
    }
    expect(Math.abs(radToDeg(run(90)[0]!.turn)).toFixed(2)).toBe("61.01")
  })

  it("ends in the solution that the lesson names", () => {
    const solutions = rrrpIK(
      arm,
      [target.x, target.y, target.z],
      target.phi
    ).solutions
    const expected = { 90: "righty", [-90]: "lefty", 30: "righty" } as const
    for (const guess of NEWTON_GUESSES) {
      const end = run(guess).at(-1)!
      const solution = solutions.find(({ elbow }) => elbow === expected[guess])!
      end.joints.forEach((v, k) =>
        expect(v).toBeCloseTo(solution.joints[k]!, 6)
      )
    }
    expect(shown(run(90).at(-1)!.joints)).toEqual([
      "-22.49",
      "129.47",
      "-77.98",
      "0.13",
    ])
    expect(shown(run(-90).at(-1)!.joints)).toEqual([
      "80.48",
      "-129.47",
      "77.98",
      "0.13",
    ])
  })

  it("shows the distances that the lesson quotes", () => {
    expect(distances(90)).toEqual([
      "187.5",
      "44.4",
      "4.80",
      "0.0445",
      "< 0.00001",
    ])
    // Five iterations from -90 degrees and seven from 30 degrees.
    expect(distances(-90)).toHaveLength(6)
    expect(distances(30)).toHaveLength(8)
    expect(distances(-90).at(-1)).toBe("< 0.00001")
    expect(distances(30).at(-1)).toBe("< 0.00001")
    expect(distances(30).slice(0, 2)).toEqual(["299.8", "631.6"])
    expect(shown(run(30)[0]!.joints)[1]).toBe("30.00")
    expect(shown(run(30)[1]!.joints)[1]).toBe("274.54")
  })
})
