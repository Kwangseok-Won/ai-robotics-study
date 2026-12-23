import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  ARCH,
  ARCH_CONTACTS,
  STICK_START,
  archAcceleration,
  archFriction,
  carriedBlock,
  carryingRange,
  carryingWeights,
  cupOnTray,
  fingerLoads,
  linearProgram,
  moveRightFinger,
  stickPull,
  stoneForces,
  type FingerFriction,
} from "../src/manipulation"

const fixture = JSON.parse(
  readFileSync(
    new URL("../fixtures/manipulation.json", import.meta.url),
    "utf8"
  )
) as {
  sticks: { friction: [number, number, number]; changes: [number, number][] }[]
  blockWeights: number[][]
  blockRange: [number, number, number][]
  archNeeds: [number, number][]
  archLimits: [number, number][]
  archAtRest: number
}

const equal: FingerFriction = { left: 0.5, right: 0.5, ratio: 1 }

describe("a stick on two slow fingers", () => {
  it("changes the finger at the places of the simulation in small steps", () => {
    for (const { friction, changes } of fixture.sticks) {
      const [left, right, ratio] = friction
      const { path } = moveRightFinger(STICK_START, 0.14, {
        left,
        right,
        ratio,
      })
      expect(path).toHaveLength(changes.length + 1)
      changes.forEach(([finger, center], i) => {
        expect(path[i + 1]!.right).toBeCloseTo(finger, 4)
        expect(path[i + 1]!.center).toBeCloseTo(center, 4)
      })
    }
  })

  it("ends on the numbers of the first exercise", () => {
    let stick = STICK_START
    const start = fingerLoads(stick)
    expect(start.left).toBeCloseTo(0.2, 12)
    expect(start.right).toBeCloseTo(0.8, 12)
    const seen = [0.4, 0.3, 0.14, 0.6].map((to) => {
      stick = moveRightFinger(stick, to, equal).stick
      const { left, right } = fingerLoads(stick)
      expect(stick.onFingers).toBe(true)
      return [100 * stick.center, 100 * left, 100 * right].map((v) =>
        Math.round(v)
      )
    })
    expect(seen).toEqual([
      [30, 33, 67],
      [20, 50, 50],
      [12, 50, 50],
      [12, 96, 4],
    ])
  })

  it("keeps the centre between the fingers for every pair of coefficients", () => {
    for (const left of [0.1, 0.3, 0.5, 1])
      for (const right of [0.1, 0.3, 0.5, 1])
        for (const ratio of [1, 1.2, 2]) {
          const { stick } = moveRightFinger(STICK_START, 0.101, {
            left,
            right,
            ratio,
          })
          expect(stick.center).toBeGreaterThan(stick.left)
          expect(stick.center).toBeLessThan(stick.right)
        }
  })

  it("puts the centre nearer to the finger with less friction", () => {
    const { stick } = moveRightFinger(STICK_START, 0.3, {
      left: 1,
      right: 0.5,
      ratio: 1,
    })
    expect(stick.center - stick.left).toBeCloseTo(
      2 * (stick.right - stick.center),
      12
    )
    expect((100 * stick.center).toFixed(1)).toBe("23.3")
  })

  it("changes at 1 over the ratio of static and kinetic friction", () => {
    const { path } = moveRightFinger(STICK_START, 0.14, {
      ...equal,
      ratio: 1.5,
    })
    const [, first, second] = path
    expect((100 * first!.right).toFixed(1)).toBe("26.7")
    expect(
      (first!.center - first!.left) / (first!.right - first!.center)
    ).toBeCloseTo(1 / 1.5, 12)
    expect(
      (second!.right - second!.center) / (second!.center - second!.left)
    ).toBeCloseTo(1 / 1.5, 12)
  })

  it("lets friction pull with 2.94 m/s² at the start", () => {
    expect((9.81 * stickPull(STICK_START, equal)).toFixed(2)).toBe("2.94")
  })
})

describe("a block on two fingers that accelerate", () => {
  it("solves equation (12.33)", () => {
    fixture.blockWeights.forEach((weights, acceleration) => {
      carryingWeights(acceleration).forEach((k, i) =>
        expect(k).toBeCloseTo(weights[i]!, 12)
      )
      const { friction, holds } = carriedBlock(acceleration, 1)
      expect(friction).toBe(1.5 - acceleration / 2)
      expect(holds).toBe(weights.every((k) => k > -1e-12))
    })
    // The closed form on p. 498 with a_x = -2 g and the weight as unit.
    expect(carryingWeights(2)[0]).toBeCloseTo(1 / (2 * Math.SQRT2), 12)
    expect(carryingWeights(2)[1]).toBeCloseTo(3 / (2 * Math.SQRT2), 12)
    expect(carryingWeights(2)[2]).toBeCloseTo(5 / 2, 12)
  })

  it("holds between (3 - 2 mu) g and (3 + 2 mu) g", () => {
    for (const [mu, least, most] of fixture.blockRange) {
      expect(carryingRange(mu)[0]).toBeCloseTo(least, 6)
      expect(carryingRange(mu)[1]).toBeCloseTo(most, 6)
    }
    expect(carryingRange(1)).toEqual([1, 5])
    expect(carryingRange(0.5)).toEqual([2, 4])
    expect(carryingRange(0)).toEqual([3, 3])
  })
})

describe("linear program", () => {
  it("finds the cheapest corner", () => {
    // x + y + s = 4, x + 3 y + t = 6, smallest -x - 2 y.
    const x = linearProgram(
      [-1, -2, 0, 0],
      [
        [1, 1, 1, 0],
        [1, 3, 0, 1],
      ],
      [4, 6]
    )!
    expect(x[0]).toBeCloseTo(3, 12)
    expect(x[1]).toBeCloseTo(1, 12)
  })

  it("says when nothing fits", () => {
    expect(linearProgram([0, 0], [[1, 1]], [-1])).toBeNull()
  })
})

describe("the arch", () => {
  it("needs the friction that glpk finds", () => {
    for (const [acceleration, mu] of fixture.archNeeds)
      expect(archFriction(acceleration)).toBeCloseTo(mu, 5)
    for (const [mu, acceleration] of fixture.archLimits)
      expect(archAcceleration(mu)).toBeCloseTo(acceleration, 5)
  })

  it("needs (sqrt(13) - 2) / (3 sqrt(3)) at rest, and cannot stand with less", () => {
    expect(archFriction(0)).toBeCloseTo(fixture.archAtRest, 6)
    expect(archFriction(0).toFixed(2)).toBe("0.31")
    expect(archAcceleration(0.3)).toBe(0)
  })

  it("gives the numbers of the fourth exercise", () => {
    expect(archFriction(0.3).toFixed(2)).toBe("0.47")
    expect(archFriction(0.45).toFixed(2)).toBe("0.53")
    expect(archAcceleration(0.5).toFixed(2)).toBe("0.37")
  })

  it("returns forces inside all cones that carry each stone", () => {
    for (const [mu, acceleration] of [
      [0.5, 0],
      [0.5, 0.3],
      [0.8, 0.7],
    ] as const) {
      const forces = stoneForces(ARCH, ARCH_CONTACTS, mu, acceleration)!
      const sums = ARCH.map(({ center: [x, y], weight }) => [
        weight * acceleration,
        -weight,
        -x * weight - y * weight * acceleration,
      ])
      ARCH_CONTACTS.forEach(({ at, normal: [nx, ny], stone, other }, i) => {
        const { normal, tangent } = forces[i]!
        expect(Math.abs(tangent)).toBeLessThanOrEqual(mu * normal + 1e-9)
        const fx = normal * nx - tangent * ny
        const fy = normal * ny + tangent * nx
        const wrench = [fx, fy, at[0] * fy - at[1] * fx]
        wrench.forEach((v, k) => {
          sums[stone]![k] = sums[stone]![k]! + v
          if (other !== null) sums[other]![k] = sums[other]![k]! - v
        })
      })
      for (const sum of sums.flat()) expect(sum).toBeCloseTo(0, 9)
    }
  })

  it("stands by the sideways force between 0.11 and 0.25 of the weight at 0.5", () => {
    // The hand calculation of the lesson: the joints of the upper stone lean by 30 degrees.
    const least = (mu: number) =>
      1 / (6 * Math.tan(Math.PI / 6 + Math.atan(mu)))
    expect(least(0.5).toFixed(2)).toBe("0.11")
    expect((0.5 / 2).toFixed(2)).toBe("0.25")
    expect(least(0.3).toFixed(3)).toBe("0.157")
    expect((0.3 / 2).toFixed(3)).toBe("0.150")
    expect(least(fixture.archAtRest)).toBeCloseTo(fixture.archAtRest / 2, 12)
  })
})

describe("a cup on a tray", () => {
  const cup = { height: 0.1, radius: 0.035, mu: 0.5 }

  it("tips before it slides", () => {
    expect(cupOnTray(cup, 0.2)).toMatchObject({ slides: false, tips: false })
    expect(cupOnTray(cup, 0.35).tips).toBe(false)
    expect(cupOnTray(cup, 0.4)).toMatchObject({ slides: false, tips: true })
    expect(cupOnTray(cup, 0.6)).toMatchObject({ slides: true, tips: true })
    expect(cupOnTray(cup, 0.4).offset).toBeCloseTo(0.04, 12)
  })
})
