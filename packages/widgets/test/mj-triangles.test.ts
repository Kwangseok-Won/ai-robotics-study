import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { forward, gap, twoPostures } from "@workspace/kinematics/arm-triangles"
import { beforeAll, describe, expect, it } from "vitest"
import {
  KP,
  LAST,
  POST_RADIUS,
  UPPER_RADIUS,
  cup,
  l1,
  l2,
  postAt,
  reachCup,
  target,
  trianglesRow,
  trianglesXml,
  type Side,
} from "../src/mj-triangles-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

const DEG = Math.PI / 180

function run(side: Side, blocked: Side) {
  const model = mj.MjModel.from_xml_string(trianglesXml)
  const data = new mj.MjData(model)
  try {
    const result = reachCup(mj, { model, data }, side, blocked)
    return { ...result, end: result.samples[LAST]! }
  } finally {
    data.delete()
    model.delete()
  }
}

describe("two postures of an arm and a post in MuJoCo", () => {
  it("aims the servos at the angles of the triangle", () => {
    const both = twoPostures(l1, l2, cup)!
    expect(target("righty").theta1).toBeCloseTo(both.righty.theta1, 12)
    expect(target("lefty").theta2).toBeCloseTo(both.lefty.theta2, 12)
    for (const side of ["righty", "lefty"] as const)
      expect(gap(forward(l1, l2, target(side)).hand, cup)).toBeLessThan(1e-12)
  })

  it.each([
    ["righty", "lefty"],
    ["lefty", "righty"],
  ] as const)(
    "reaches the cup with the %s posture past a post on the %s side",
    (side, blocked) => {
      const { end, samples } = run(side, blocked)
      expect(end.miss).toBeLessThan(1e-4)
      expect(Math.max(...samples.map((sample) => sample.force))).toBe(0)
      expect(end.theta1).toBeCloseTo(target(side).theta1, 4)
      expect(end.theta2).toBeCloseTo(target(side).theta2, 4)
    }
  )

  it.each(["righty", "lefty"] as const)(
    "stops short when the post stands on the %s side of that posture",
    (side) => {
      const { end, post } = run(side, side)
      // The upper arm lies against the post: a right triangle with the hypotenuse 0.20 m.
      const postDirection = Math.atan2(post[1], post[0])
      const lean = Math.asin((POST_RADIUS + UPPER_RADIUS) / Math.hypot(...post))
      const sign = side === "lefty" ? 1 : -1
      // The contact is soft: the arm sinks a little into the post.
      expect(end.theta1 / DEG).toBeCloseTo(
        (postDirection - sign * lean) / DEG,
        0
      )
      // The servo torque of the shoulder is KP times the angle that is missing, and the post
      // holds it with its force times the distance of the contact from the shoulder.
      expect(Math.abs(end.torque)).toBeCloseTo(
        KP * Math.abs(target(side).theta1 - end.theta1),
        2
      )
      const lever = Math.sqrt(
        Math.hypot(...post) ** 2 - (POST_RADIUS + UPPER_RADIUS) ** 2
      )
      expect(end.force * lever).toBeCloseTo(Math.abs(end.torque), 1)
      expect(end.theta2).toBeCloseTo(target(side).theta2, 3)
    }
  )

  it("gives the numbers that the lesson quotes", () => {
    const free = run("righty", "lefty")
    expect((100 * free.end.miss).toFixed(1)).toBe("0.0")
    expect((free.end.theta1 / DEG).toFixed(1)).toBe("-8.6")
    expect((free.end.theta2 / DEG).toFixed(1)).toBe("87.1")
    const stuck = run("lefty", "lefty")
    expect((target("lefty").theta1 / DEG).toFixed(1)).toBe("68.6")
    expect((stuck.end.theta1 / DEG).toFixed(1)).toBe("48.2")
    expect((stuck.end.theta2 / DEG).toFixed(1)).toBe("-87.1")
    expect((100 * stuck.end.miss).toFixed(1)).toBe("14.2")
    expect(stuck.end.force.toFixed(1)).toBe("35.9")
    expect(stuck.end.torque.toFixed(1)).toBe("7.1")
    expect(
      stuck.samples.find((sample) => sample.force > 0)!.time.toFixed(2)
    ).toBe("0.58")
    const missing = target("lefty").theta1 - stuck.end.theta1
    expect((missing / DEG).toFixed(1)).toBe("20.4")
    expect((KP * missing).toFixed(1)).toBe("7.1")
    const lever = Math.sqrt(0.2 ** 2 - (POST_RADIUS + UPPER_RADIUS) ** 2)
    expect(lever.toFixed(3)).toBe("0.198")
    expect(((KP * missing) / lever).toFixed(1)).toBe("35.9")
    const other = run("righty", "righty")
    expect((other.end.theta1 / DEG).toFixed(1)).toBe("11.8")
    expect((100 * other.end.miss).toFixed(1)).toBe("14.2")
    expect(other.end.force.toFixed(1)).toBe("35.9")
    expect(run("lefty", "righty").end.force).toBe(0)
    expect(postAt("lefty").map((v) => v.toFixed(3))).toEqual(["0.112", "0.166"])
    expect(trianglesRow(stuck.end)).toHaveLength(5)
  })
})
