import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  CORRIDOR_LENGTH,
  DOORS,
  DOOR_SIGNAL,
  doorCorridor,
  evenCandidates,
  likeliest,
  type Candidate,
} from "../src/door-corridor"

const { doors, cases } = JSON.parse(
  readFileSync(
    new URL("../fixtures/door-corridor.json", import.meta.url),
    "utf8"
  )
) as {
  doors: number[]
  cases: {
    distance: number
    /** Weights of the positions 0 to 10 m; 0 where no candidate stands. */
    first: number[]
    moved: number[]
    second: number[]
  }[]
}

/** The weights by position, with 0 where no candidate stands. */
const byPosition = (candidates: readonly Candidate[]) =>
  Array.from(
    { length: CORRIDOR_LENGTH + 1 },
    (_, x) => candidates.find((c) => c.x === x)?.weight ?? 0
  )

const percent = (weight: number) => (100 * weight).toFixed(1)
const at = (candidates: readonly Candidate[], x: number) =>
  candidates.find((c) => c.x === x)!.weight

describe("corridor with three doors", () => {
  it("matches the matrix products of GNU Octave at every distance", () => {
    expect(DOORS).toEqual(doors)
    expect(cases.map((c) => c.distance)).toEqual([0, 1, 2, 3, 4, 5, 6])
    for (const c of cases) {
      const result = doorCorridor(c.distance)
      for (const step of ["first", "moved", "second"] as const)
        byPosition(result[step]).forEach((weight, x) =>
          expect(weight).toBeCloseTo(c[step][x]!, 14)
        )
    }
  })

  it("leaves three equal candidates after the first signal", () => {
    expect(evenCandidates()).toHaveLength(11)
    const { first } = doorCorridor(2)
    expect(likeliest(first).map((c) => c.x)).toEqual([2, 4, 8])
    expect(at(first, 2)).toBeCloseTo(DOOR_SIGNAL.door / 3.5, 15)
    expect(3 * DOOR_SIGNAL.door + 8 * DOOR_SIGNAL.wall).toBeCloseTo(3.5, 14)
    expect(percent(at(first, 2))).toBe("25.7")
    expect(percent(at(first, 0))).toBe("2.9")
  })

  it("moves every candidate and keeps its weight", () => {
    const { first, moved } = doorCorridor(2)
    expect(moved.map((c) => c.x)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10])
    for (const { x, weight } of moved) expect(weight).toBe(at(first, x - 2))
    // Of the three likely candidates only one stands in front of a door.
    const likely = likeliest(moved).map((c) => c.x)
    expect(likely).toEqual([4, 6, 10])
    expect(likely.filter((x) => DOORS.includes(x))).toEqual([4])
  })

  it("gives the numbers that the lesson quotes after the second signal", () => {
    const { second } = doorCorridor(2)
    expect(likeliest(second).map((c) => c.x)).toEqual([4])
    // 0.9 * 0.9 at door 2; four candidates fit one signal, four fit none.
    expect(at(second, 4)).toBeCloseTo(0.81 / 1.21, 14)
    expect(0.81 + 4 * 0.09 + 4 * 0.01).toBeCloseTo(1.21, 14)
    expect(percent(at(second, 4))).toBe("66.9")
    const count = (weight: number) =>
      second.filter((c) => Math.abs(c.weight - weight / 1.21) < 1e-12).length
    expect([count(0.81), count(0.09), count(0.01)]).toEqual([1, 4, 4])
    expect(percent(at(second, 6))).toBe("7.4")
    expect(percent(at(second, 5))).toBe("0.8")
  })

  it("cannot tell the doors apart without moving", () => {
    const { second } = doorCorridor(0)
    expect(likeliest(second).map((c) => c.x)).toEqual([2, 4, 8])
    expect(percent(at(second, 2))).toBe("32.3")
  })

  it("singles out a door only when the distance fits a gap between doors", () => {
    const winners = [1, 2, 3, 4, 5, 6].map((distance) =>
      likeliest(doorCorridor(distance).second).map((c) => c.x)
    )
    expect(winners).toEqual([
      [2, 3, 4, 5, 8, 9],
      [4],
      [4, 5, 7, 8],
      [8],
      [7, 8, 9],
      [8],
    ])
    expect(percent(at(doorCorridor(4).second, 8))).toBe("78.6")
  })

  it("rejects a distance that is not whole metres in the corridor", () => {
    for (const distance of [-1, 0.5, 11, NaN])
      expect(() => doorCorridor(distance)).toThrow(RangeError)
  })
})
