import { readFileSync } from "node:fs"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import loadMujoco from "@mujoco/mujoco"
import {
  truckLoad,
  elbowLoads,
} from "@workspace/kinematics/engineering-dynamics"
import { TruckLab, ElbowLab } from "../src/dynamics-lab"
import { truckExperiment, elbowExperiment } from "../src/spatial-dynamics"
import { truckXml, elbowXml, dynamicsSweep } from "../src/mj-dynamics"

function rows(name: string) {
  return readFileSync(
    new URL("../../kinematics/fixtures/" + name + ".csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split("\n")
    .map((line) => line.split(",").map(Number))
}

it("detects loss of contact before slipping only on the tall table", () => {
  const ref = rows("truck-loads")
  expect(ref).toHaveLength(26)
  for (const r of ref) {
    const [h, a, A, B] = r as [number, number, number, number]
    const t = truckLoad(a, h)
    expect(t.left).toBeCloseTo(A, 9)
    expect(t.right).toBeCloseTo(B, 9)
    expect(t.limit).toBe(h === 0.6 ? 2.5 : 3)
    expect(t.slip).toBe(3)
    if (h === 0.6 && a <= 2.5)
      expect(truckExperiment.at(a).focus[0]).toBeCloseTo(
        ((B - A) * 0.15) / 1000,
        10
      )
  }
  expect(renderToStaticMarkup(<TruckLab />)).toContain("A 100 N · B 900 N")
})
it("agrees with Newton-Euler torques computed by Modern Robotics in Octave", () => {
  const ref = rows("elbow-torques")
  expect(ref).toHaveLength(57)
  for (const r of ref) {
    const [angle, alpha, t1, t2] = r as [number, number, number, number]
    const t = elbowLoads(angle, alpha)
    expect(t.t1).toBeCloseTo(t1, 9)
    expect(t.t2).toBeCloseTo(t2, 9)
  }
  expect([elbowLoads(0, 0).t1, elbowLoads(0, 0).t2]).toEqual([8, 2.5])
  expect([elbowLoads(0, 1, 0).t1, elbowLoads(0, 1, 0).t2]).toEqual([2.5, 1])
  expect(elbowExperiment.at(90).focus).toEqual([1, 1, 0])
  expect(renderToStaticMarkup(<ElbowLab />)).toContain("τ₁ 13.00 · τ₂ 4.50 N·m")
})
it("checks the truck reactions and the two joint accelerations with MuJoCo", async () => {
  const mj = await loadMujoco()
  for (const arm of [false, true]) {
    const model = mj.MjModel.from_xml_string(arm ? elbowXml : truckXml)
    const data = new mj.MjData(model)
    try {
      const frames = dynamicsSweep(mj, { model, data }, arm)
      const ref = arm
        ? rows("elbow-torques").filter((r) => r[1] === 2)
        : rows("truck-loads").filter((r) => r[0] === 0.6 && r[1]! <= 2.5)
      expect(frames).toHaveLength(ref.length)
      frames.forEach((frame, i) => {
        const r = ref[i]!
        expect(frame).toEqual(
          (arm ? [r[0]!, r[2]!, r[3]!, 1, 2] : r.slice(1)).map((n) =>
            expect.closeTo(n, 8)
          )
        )
      })
    } finally {
      data.delete()
      model.delete()
    }
  }
})
