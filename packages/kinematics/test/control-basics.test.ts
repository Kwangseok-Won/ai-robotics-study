import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import {
  cartResponse,
  forceCommand,
  velocityResponse,
} from "../src/control-basics"

function fixture(file: string) {
  return readFileSync(new URL("../fixtures/" + file, import.meta.url), "utf8")
    .trim()
    .split("\n")
    .map((row) => row.split(",").map(Number))
}

it("matches the Modern Robotics cart-frame displacement and ideal velocity samples", () => {
  const rows = fixture("control-basics-velocity.csv")
  expect(rows).toHaveLength(180)
  for (const [gain, period, k, rho, x, error, speed, next] of rows) {
    const { factor, samples } = velocityResponse(gain!, period)
    expect(factor).toBe(rho)
    expect(samples[k!]).toEqual({ time: k! * period!, x, error, speed, next })
  }
})

it("distinguishes convergence, alternating signs, a two-cycle and divergence", () => {
  for (const [gain, factor, first, second] of [
    [0, 1, 0, 0],
    [2, 0.5, 0.5, 0.75],
    [4, 0, 1, 1],
    [6, -0.5, 1.5, 0.75],
    [8, -1, 2, 0],
    [9, -1.25, 2.25, -0.5625],
  ] as const) {
    const response = velocityResponse(gain)
    expect(response.factor).toBe(factor)
    expect(response.samples[1]!.x).toBe(first)
    expect(response.samples[2]!.x).toBe(second)
  }
  expect(velocityResponse(8, 0.125).samples[1]!.x).toBe(1)
})

it("agrees with the Octave matrix exponential over all controller settings", () => {
  const rows = fixture("control-basics.csv")
  expect(rows).toHaveLength(8 * 41)
  for (const [mode, load, limit, k, ...reference] of rows) {
    const controller = (["P", "PD", "PID"] as const)[mode! - 1]!
    const guard = (["none", "clip", "conditional"] as const)[limit!]!
    const s = cartResponse(controller, load!, guard)[k!]!
    const values = [
      s.x,
      s.speed,
      s.integral,
      s.p,
      s.i,
      s.d,
      s.force,
      Number(s.hold),
    ]
    values.forEach((value, j) => expect(value).toBeCloseTo(reference[j]!, 11))
    expect(s.time).toBe(k! / 4)
    expect(s.error).toBeCloseTo(1 - reference[0]!, 11)
    expect(s.request).toBeCloseTo(
      reference[3]! + reference[4]! + reference[5]!,
      11
    )
    expect(s.netForce).toBeCloseTo(reference[6]! - load!, 11)
    expect(s.acceleration).toBeCloseTo(reference[6]! - load!, 11)
  }
})

it("relates the first two sampled states to braking and the static load", () => {
  const pd = cartResponse("PD", 0)
  expect(pd[1]).toMatchObject({ x: 0.125, speed: 1, p: 3.5, d: -3, force: 0.5 })
  expect(pd[2]).toMatchObject({ x: 0.390625, speed: 1.125, force: -0.9375 })
  expect(cartResponse("P", 0)[4]!.x).toBeCloseTo(1.613, 4)
  expect(pd[4]!.x).toBeCloseTo(0.8264, 4)
  expect(cartResponse("PD", 1)[16]!.x).toBeCloseTo(0.7496, 4)
  expect(cartResponse("PID", 1)[16]!.x).toBeCloseTo(1.0554, 4)
  expect(cartResponse("PD", 1)[40]!.x).toBeCloseTo(0.75, 6)
  expect(cartResponse("PID", 1)[40]!.x).toBeCloseTo(1, 4)
  expect(forceCommand("PD", 0.75, 0, 0).force).toBe(1)
  expect(forceCommand("PID", 1, 0, 0.5).force).toBe(1)
})

it("uses the preceding intervals only and can brake at zero error", () => {
  const pid = cartResponse("PID", 1)
  expect(pid[0]).toMatchObject({ request: 4, nextIntegral: 0.25 })
  expect(pid[1]!.i).toBe(0.5)
  expect(forceCommand("PID", 0, 0, pid[0]!.nextIntegral).force).toBe(4.5)
  expect(forceCommand("PD", 1, 1, 0).force).toBe(-3)
  expect(forceCommand("PD", 1, -1, 0).force).toBe(3)
})

it("blocks windup in both directions but allows unwinding", () => {
  const clipped = cartResponse("PID", 1, "clip")
  const guarded = cartResponse("PID", 1, "conditional")
  expect(clipped[0]).toMatchObject({
    request: 4,
    force: 1.5,
    acceleration: 0.5,
  })
  expect(clipped[4]).toMatchObject({ x: 0.25, speed: 0.5, integral: 0.9453125 })
  expect(guarded[4]).toMatchObject({ x: 0.25, speed: 0.5, integral: 0 })
  expect(clipped[12]!.x).toBeCloseTo(1.4598, 4)
  expect(guarded[12]!.x).toBeCloseTo(1.0388, 4)
  expect(forceCommand("PID", 2, 0, 0, "conditional")).toMatchObject({
    force: -1.5,
    hold: true,
  })
  expect(forceCommand("PID", 2, 0, 3, "conditional")).toMatchObject({
    force: 1.5,
    hold: false,
    nextIntegral: 2.75,
  })
})
