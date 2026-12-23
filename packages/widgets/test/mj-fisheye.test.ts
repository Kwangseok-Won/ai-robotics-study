/** A hand that finds a cup with a pinhole and with a fisheye camera, in MuJoCo. */
import loadMujoco from "@mujoco/mujoco"
import { place } from "@workspace/kinematics/fisheye"
import { afterAll, expect, it } from "vitest"

import {
  ABOVE,
  FOCAL,
  PICTURE,
  fromHand,
  handXml,
  openHand,
  wayTo,
  type Reading,
} from "../src/mj-fisheye-model"

const mj = await loadMujoco()
const hand = openHand(mj)
afterAll(() => hand.dispose())

const CUP: [number, number, number] = [0, 0, 0.04]

/** The distance that is left after one move from x. */
const after = (reading: Reading, x: number) => {
  const eye = reading === "pinhole" ? "pinhole" : "fisheye"
  const way = wayTo(reading, hand.look(eye, x)[0])
  return way === null ? null : hand.move(x, x + way).at(-1)!
}

it("agrees with the pixels of MuJoCo's own camera sensor", () => {
  for (const x of [-0.9, -0.45, -0.1, 0, 0.2, 0.7]) {
    const [u, v] = hand.look("pinhole", x)
    const [mine, down] = place("pinhole", FOCAL.pinhole, fromHand(x, CUP))!
    // The sensor computes in single precision.
    expect(Math.abs(u - mine)).toBeLessThan(1e-3)
    expect(Math.abs(v - down)).toBeLessThan(1e-3)
    const seen = hand.look("fisheye", x)
    const own = place("equidistant", FOCAL.fisheye, fromHand(x, CUP))!
    expect(seen[0]).toBeCloseTo(own[0], 6)
    expect(seen[1]).toBeCloseTo(own[1], 6)
  }
})

it("keeps an ideal fisheye lens in the model, which the camera sensor refuses", () => {
  const { fisheye, coefficients } = hand.lenses()
  expect(fisheye).toEqual([false, true])
  expect(coefficients.every((k) => k === 0)).toBe(true)
  const asked = handXml.replace(
    '<camprojection site="cup" camera="pinhole"/>',
    '<camprojection site="cup" camera="fisheye"/>'
  )
  expect(() => mj.MjModel.from_xml_string(asked)).toThrow(
    /camera projection sensor is not supported for fisheye cameras/
  )
})

it("reaches the cup only with a camera that sees it and the right formula", () => {
  // 45 cm away: outside of the pinhole picture, 174 pixels from the middle of the fisheye one.
  expect(after("pinhole", -0.45)).toBeNull()
  expect(hand.look("fisheye", -0.45)[0]).toBeCloseTo(174.4, 1)
  expect(after("fisheye", -0.45)).toBeCloseTo(0, 3)
  expect(after("mistaken", -0.45)).toBeCloseTo(-0.155, 3)
  expect(after("pinhole", -0.2)).toBeCloseTo(0, 3)
  expect(after("pinhole", -0.25)).toBeNull()
  // The farthest places on the slider.
  expect(after("fisheye", 0.9)).toBeCloseTo(0, 3)
  expect(ABOVE * Math.tan((69 / 2) * (Math.PI / 180))).toBeCloseTo(0.206, 3)
  expect(Math.abs(hand.look("fisheye", 0.9)[0])).toBeLessThan(PICTURE / 2)
})
