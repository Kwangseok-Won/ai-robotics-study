import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import {
  poseAngle,
  twoTurns,
  vectorSumQuaternion,
} from "@workspace/kinematics/great-circle"
import { beforeAll, describe, expect, it } from "vitest"
import {
  ANGLES,
  LAST,
  singleTurn,
  turnBoth,
  turnRow,
  twoTurnsXml,
  type Rule,
} from "../src/mj-two-turns-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

function run(alpha: number, beta: number, rule: Rule) {
  const { axis, angle } = singleTurn(alpha, beta, rule)
  const model = mj.MjModel.from_xml_string(twoTurnsXml(axis))
  const data = new mj.MjData(model)
  try {
    const samples = turnBoth(mj, { model, data }, alpha, beta, angle)
    return { samples, angle, end: samples[LAST]!, rows: samples.map(turnRow) }
  } finally {
    data.delete()
    model.delete()
  }
}

describe("two grippers in MuJoCo: two turns and one turn", () => {
  it("reaches the pose of the quaternion product with the two hinges", () => {
    for (const [alpha, beta] of ANGLES) {
      const { samples, end } = run(alpha, beta, "computed")
      expect(samples).toHaveLength(LAST + 1)
      expect(samples[0]!.apart).toBeCloseTo(0, 6)
      expect(
        poseAngle(end.two, twoTurns(alpha, beta, true).quaternion)
      ).toBeLessThan(1e-5)
      expect(end.turned).toEqual([
        alpha,
        beta,
        twoTurns(alpha, beta, true).gamma,
      ])
    }
  })

  it("turns about x alone during the first half", () => {
    const { samples } = run(90, 90, "computed")
    const half = samples[LAST / 2]!
    expect(half.turned.slice(0, 2)).toEqual([90, 0])
    expect(half.two[0]).toBeCloseTo(Math.SQRT1_2, 12)
    expect(half.two[1]).toBeCloseTo(Math.SQRT1_2, 12)
    // The single turn is on its way to the same pose by another road.
    expect(half.turned[2]).toBeCloseTo(60, 9)
    expect(half.apart).toBeCloseTo(70.5288, 3)
  })

  it("ends in the same pose with the computed axis", () => {
    for (const [alpha, beta] of ANGLES) {
      const { end, rows } = run(alpha, beta, "computed")
      expect(end.apart).toBeLessThan(1e-5)
      expect(rows[LAST]![4]).toBe(0)
    }
  })

  it("misses with the two angles added like a vector: the numbers of the lesson", () => {
    const apart = ANGLES.map(([alpha, beta]) => {
      const { end, angle } = run(alpha, beta, "sum")
      expect(angle).toBeCloseTo(Math.hypot(alpha, beta), 12)
      expect(poseAngle(end.one, vectorSumQuaternion(alpha, beta))).toBeLessThan(
        1e-5
      )
      return end.apart.toFixed(2)
    })
    expect(apart).toEqual(["62.35", "10.26", "0.10"])
    expect(run(90, 90, "sum").angle.toFixed(2)).toBe("127.28")
    expect(run(30, 40, "sum").angle.toFixed(2)).toBe("50.00")
    expect(run(30, 40, "computed").angle.toFixed(2)).toBe("49.63")
    expect(run(3, 4, "computed").angle.toFixed(4)).toBe("4.9996")
  })
})
