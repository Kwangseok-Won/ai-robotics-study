import { readFileSync } from "node:fs"

import { expect, it } from "vitest"

import { brakingCart } from "../src/physics-basics"

it("checks every slider position against Octave and Modern Robotics ForwardDynamics", () => {
  const rows = readFileSync(
    new URL("../fixtures/physics-basics.csv", import.meta.url),
    "utf8"
  )
    .trim()
    .split(/\r?\n/)
    .slice(1)
  expect(rows).toHaveLength(2 * 2 * 2 * 21)
  for (const row of rows) {
    const [initial, brake, fraction, ...reference] = row.split(",").map(Number)
    const cart = brakingCart(initial!, brake!, fraction!)
    ;[
      cart.time,
      cart.x,
      cart.v,
      cart.force,
      cart.a,
      cart.energy,
      cart.work,
      cart.stopTime,
      cart.distance,
    ].forEach((value, i) => expect(value).toBeCloseTo(reference[i]!, 11))
  }
})

it("travels three quarters of the distance in half the time", () => {
  expect(brakingCart(2, 2, 0)).toMatchObject({
    v: 2,
    x: 0,
    a: -1,
    energy: 4,
    work: 0,
  })
  expect(brakingCart(2, 2, 0.5)).toMatchObject({
    time: 1,
    x: 1.5,
    v: 1,
    a: -1,
    force: -2,
    energy: 1,
    work: -3,
  })
  expect(brakingCart(2, 2, 1)).toMatchObject({
    time: 2,
    x: 2,
    v: 0,
    a: 0,
    force: 0,
    energy: 0,
    work: -4,
  })
})

it("reverses velocity and acceleration together, preserving work and distance", () => {
  expect(brakingCart(-2, 2, 0.5)).toMatchObject({
    x: -1.5,
    v: -1,
    a: 1,
    force: 2,
    energy: 1,
    work: -3,
  })
  expect(brakingCart(-2, 2, 1)).toMatchObject({ x: -2, distance: 2, work: -4 })
})

it("quadruples distance at twice the speed and halves distance at twice the force", () => {
  expect(brakingCart(4, 2, 0)).toMatchObject({
    energy: 16,
    stopTime: 4,
    distance: 8,
  })
  expect(brakingCart(4, 2, 0.5)).toMatchObject({ x: 6, energy: 4, work: -12 })
  expect(brakingCart(2, 4, 1)).toMatchObject({ time: 1, x: 1, work: -4 })
  expect(brakingCart(4, 4, 1)).toMatchObject({ time: 2, x: 4, work: -16 })
})

it("keeps a stationary cart at rest and rejects invalid controls", () => {
  expect(brakingCart(0, 2, 0.5)).toMatchObject({
    v: 0,
    x: 0,
    a: 0,
    distance: 0,
  })
  expect(() => brakingCart(2, 0, 1)).toThrow(RangeError)
  expect(() => brakingCart(2, 2, 1.1)).toThrow(RangeError)
})
