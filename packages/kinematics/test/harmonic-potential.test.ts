import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  MARCH_GROWTH,
  cellIndex,
  cellValues,
  corridor,
  corridorFactor,
  descend,
  dropRange,
  eikonal,
  freeCells,
  freshField,
  marchRows,
  pits,
  pullPush,
  settle,
  stepCount,
  straightDistance,
  sweep,
  uRoom,
  walkClearance,
  walkLength,
  wallDistance,
  withCells,
  type Cell,
} from "../src/harmonic-potential"

interface CorridorCase {
  length: number
  single: { reach: number; gap: number[] }
  double: { reach: number; gap: number[] }
}

const fixture = JSON.parse(
  readFileSync(
    new URL("../fixtures/harmonic-potential.json", import.meta.url),
    "utf8"
  )
) as {
  free: number
  meanRow20: number[]
  meanRow30: number[]
  meanColumn11: number[]
  meanPits: number
  movedGoal: { cells: number; unchanged: number; least: number; most: number }
  pullPushRow20: (number | null)[]
  pullPushPits: [number, number][]
  wallDistanceRow30: number[]
  stepsRow20: (number | null)[]
  stepsRow38: (number | null)[]
  distanceRow20: (number | null)[]
  distanceRow38: (number | null)[]
  corridors: CorridorCase[]
  corridorSolved: number[]
  corridorFactor: number
}

const map = uRoom()
const at = (cell: Cell) => cellIndex(map, cell)
const row = (field: Float64Array, y: number) =>
  Array.from({ length: map.size }, (_, x) => field[at([x, y])]!)
/** Infinity is written as null in the JSON file. */
const finite = (values: (number | null)[]) => values.map((v) => v ?? Infinity)

const pull = pullPush(map)
const settled = settle(map)
const mean = settled.field
const steps = stepCount(map)
const distance = eikonal(map)
const toWall = wallDistance(map)

describe("Octave reference", () => {
  it("counts the free cells", () => {
    expect(freeCells(map)).toBe(fixture.free)
  })

  it("settles on the solution of the linear system", () => {
    // The sweeps stop at a change of 1e-12, and the error is larger by the factor
    // 1 / (1 - spectral radius), which is about 1e3 here.
    row(mean, 20).forEach((value, x) =>
      expect(value).toBeCloseTo(fixture.meanRow20[x]!, 8)
    )
    row(mean, 30).forEach((value, x) =>
      expect(value).toBeCloseTo(fixture.meanRow30[x]!, 8)
    )
    fixture.meanColumn11.forEach((value, y) =>
      expect(mean[at([11, y])]).toBeCloseTo(value, 8)
    )
    expect(pits(map, mean).length).toBe(fixture.meanPits)
  })

  it("builds the pull and push map and finds its pit", () => {
    row(pull, 20).forEach((value, x) => {
      const expected = finite(fixture.pullPushRow20)[x]!
      if (expected === Infinity) expect(value).toBe(Infinity)
      else expect(value).toBeCloseTo(expected, 12)
    })
    expect(
      pits(map, pull).map((i) => [i % map.size, Math.floor(i / 40)])
    ).toEqual(fixture.pullPushPits)
    row(toWall, 30).forEach((value, x) =>
      expect(value).toBeCloseTo(fixture.wallDistanceRow30[x]!, 12)
    )
  })

  it("counts the steps of the wavefront", () => {
    expect(row(steps, 20)).toEqual(finite(fixture.stepsRow20))
    expect(row(steps, 38)).toEqual(finite(fixture.stepsRow38))
  })

  it("finds the same distance map as sweeps in one direction", () => {
    for (const [y, values] of [
      [20, fixture.distanceRow20],
      [38, fixture.distanceRow38],
    ] as const)
      row(distance, y).forEach((value, x) => {
        const expected = finite([...values])[x]!
        if (expected === Infinity) expect(value).toBe(Infinity)
        else expect(value).toBeCloseTo(expected, 10)
      })
  })

  it.each(fixture.corridors)(
    "keeps the bits of real single and double precision in a corridor of $length cells",
    ({ length, single, double }) => {
      const s = corridor(length, "single")
      const d = corridor(length, "double")
      expect(s.reach).toBe(single.reach)
      expect(d.reach).toBe(double.reach)
      // The same sums in the same order give the same bits.
      expect(s.gap).toEqual(single.gap)
      expect(d.gap).toEqual(double.gap)
    }
  )

  it("agrees with the corridor solved as a linear system", () => {
    const d = corridor(60, "double")
    const v = corridor(60, "log")
    fixture.corridorSolved.slice(0, 20).forEach((gap, i) => {
      // In the twentieth cell 1 - u = 3e-7 still keeps nine digits of a double.
      expect(d.gap[i]! / gap).toBeCloseTo(1, 8)
      // The logarithm stops at a change of 1e-13 a sweep. Its last sweeps are slow,
      // so the far cells are still about 1e-6 away.
      expect(v.gap[i]! / gap).toBeCloseTo(1, 5)
    })
    // Ten cells from the goal the other modes have faded but not vanished.
    expect(corridorFactor()).toBeCloseTo(fixture.corridorFactor, 4)
  })

  it("changes every cell when the goal moves by one cell", () => {
    const moved = withCells(map, { goal: [35, 20] })
    const other = settle(moved).field
    let least = Infinity
    let most = 0
    let cells = 0
    for (let i = 0; i < mean.length; i++) {
      if (map.wall[i] || i === at(map.goal) || i === at(moved.goal)) continue
      const change = Math.abs(other[i]! - mean[i]!)
      cells++
      least = Math.min(least, change)
      most = Math.max(most, change)
    }
    expect(cells).toBe(fixture.movedGoal.cells)
    expect(fixture.movedGoal.unchanged).toBe(0)
    expect(least).toBeCloseTo(fixture.movedGoal.least, 9)
    expect(most).toBeCloseTo(fixture.movedGoal.most, 9)
    // The lesson: all 1406 cells change, by 0.00000014 at least and 0.187 at most.
    expect(least.toExponential(1)).toBe("1.4e-7")
    expect(most.toFixed(3)).toBe("0.187")
  })
})

describe("properties", () => {
  it("leaves each free cell equal to the mean of its four neighbours", () => {
    for (let y = 1; y < 39; y++)
      for (let x = 1; x < 39; x++) {
        if (map.wall[at([x, y])] || (x === 34 && y === 20)) continue
        const { value, mean: around } = cellValues(map, mean, [x, y])
        expect(Math.abs(value - around)).toBeLessThan(1e-12)
      }
  })

  it("satisfies |grad T| = 1 with upwind differences in every cell of the distance map", () => {
    for (let y = 1; y < 39; y++)
      for (let x = 1; x < 39; x++) {
        const i = at([x, y])
        if (map.wall[i] || (x === 34 && y === 20)) continue
        const T = distance[i]!
        const a = Math.max(0, T - Math.min(distance[i - 1]!, distance[i + 1]!))
        const b = Math.max(
          0,
          T - Math.min(distance[i - 40]!, distance[i + 40]!)
        )
        expect(a * a + b * b).toBeCloseTo(1, 9)
      }
  })

  it("never writes a distance below the straight line or above the step count", () => {
    for (let i = 0; i < distance.length; i++) {
      if (map.wall[i]) continue
      const line = Math.sqrt(
        ((i % 40) - 34) ** 2 + (Math.floor(i / 40) - 20) ** 2
      )
      expect(distance[i]!).toBeGreaterThan(line - 1e-9)
      expect(distance[i]!).toBeLessThan(steps[i]! + 1e-9)
    }
  })

  it("lets the roughest ripple grow by 3 + 2 sqrt 2 from row to row", () => {
    const { error } = marchRows()
    expect(MARCH_GROWTH + 1 / MARCH_GROWTH).toBeCloseTo(6, 12)
    expect(error[40]! / error[39]!).toBeGreaterThan(5)
    expect(error[40]! / error[39]!).toBeLessThan(6.5)
  })
})

describe("numbers quoted in the harmonic potential lesson", () => {
  const walkOn = (field: Float64Array, diagonal = false) => {
    const walk = descend(map, field, map.start, diagonal)
    return {
      ...walk,
      steps: walk.path.length - 1,
      length: walkLength(map, walk.path),
      clearance: walkClearance(toWall, walk.path),
    }
  }

  it("stops after 3 steps in the only pit of the pull and push map", () => {
    const walk = walkOn(pull)
    expect(walk.arrived).toBe(false)
    expect(walk.steps).toBe(3)
    expect(walk.path.at(-1)).toBe(at([21, 20]))
    expect(pits(map, pull)).toEqual([at([21, 20])])
    expect(freeCells(map)).toBe(1407)
  })

  it("shows 0.75 next to the goal after one sweep", () => {
    const once = sweep(map, freshField(map), 1).field
    expect(cellValues(map, once, [33, 20])).toMatchObject({
      value: 0.75,
      around: [0, 1, 1, 1],
    })
    expect(pits(map, freshField(map)).length).toBe(1403)
  })

  it("does not move after 11 sweeps, moves first at sweep 47 and arrives in 44 steps after 111", () => {
    let field = freshField(map)
    let firstMove = 0
    let noPit = 0
    for (let n = 1; n <= 111; n++) {
      field = sweep(map, field, 1).field
      const walk = walkOn(field)
      if (n === 11) {
        expect(walk.steps).toBe(0)
        expect(pits(map, field).length).toBe(1168)
      }
      if (!firstMove && walk.steps > 0) {
        firstMove = n
        expect(walk.arrived).toBe(true)
        expect(walk.steps).toBe(42)
      }
      if (!noPit && pits(map, field).length === 0) noPit = n
    }
    expect(firstMove).toBe(47)
    expect(noPit).toBe(58)
    expect(walkOn(field)).toMatchObject({ arrived: true, steps: 44 })
  })

  it("settles after 1922 sweeps and arrives in 50 steps where the shortest way has 42", () => {
    expect(settled.sweeps).toBe(1922)
    const walk = walkOn(mean)
    expect(walk).toMatchObject({ arrived: true, steps: 50 })
    expect(steps[at(map.start)]).toBe(42)
    expect(pits(map, mean)).toEqual([])
    const drops = walk.path
      .slice(1)
      .map((j, k) => mean[walk.path[k]!]! - mean[j]!)
    expect(Math.min(...drops).toExponential(1)).toBe("4.5e-6")
    expect(Math.max(...drops).toFixed(3)).toBe("0.406")
    expect(Math.round(Math.max(...drops) / Math.min(...drops) / 1000)).toBe(90)
  })

  it("shows the mean of four numbers in the cell next to the goal and in the start cell", () => {
    const near = cellValues(map, mean, [33, 20])
    expect(near.value.toFixed(4)).toBe("0.4060")
    expect(near.around.map((v) => v.toFixed(4))).toEqual([
      "0.0000",
      "0.5846",
      "0.5197",
      "0.5198",
    ])
    // The reader adds the four rounded numbers by hand.
    expect(((0.5846 + 0.5197 + 0.5198) / 4).toFixed(4)).toBe("0.4060")
    const first = cellValues(map, mean, map.start)
    expect(first.value.toFixed(7)).toBe("0.9999633")
    expect(first.around.map((v) => v.toFixed(7))).toEqual([
      "0.9999711",
      "0.9999545",
      "0.9999640",
      "0.9999636",
    ])
    expect((1 - first.value).toExponential(1)).toBe("3.7e-5")
    // One random walker in about 27 000 reaches the goal from the start cell.
    expect(Math.round(1 / (1 - first.value) / 1000)).toBe(27)
  })

  it("loses the slope after 22 cells in single and 49 cells in double precision", () => {
    expect(corridorFactor().toFixed(2)).toBe("0.47")
    expect(corridorFactor().toFixed(4)).toBe("0.4734")
    expect(corridor(22, "single")).toMatchObject({ arrived: true, steps: 22 })
    expect(corridor(23, "single")).toMatchObject({ arrived: false, steps: 0 })
    expect(corridor(49, "double")).toMatchObject({ arrived: true, steps: 49 })
    expect(corridor(50, "double")).toMatchObject({ arrived: false, steps: 0 })
    expect(corridor(60, "log")).toMatchObject({ arrived: true, steps: 60 })
    const single = corridor(30, "single")
    expect(single.gap[0]!.toFixed(2)).toBe("0.53")
    expect(single.gap[19]!.toExponential(2)).toBe("2.98e-7")
    expect(single.gap[20]!.toExponential(2)).toBe("5.96e-8")
    expect(single.gap[20]).toBe(2 ** -24)
    expect(single.gap[21]).toBe(0)
    // In exact arithmetic cell 21 still holds about three spacings of float32.
    const exact = corridor(30, "double")
    expect(exact.gap[20]!.toExponential(1)).toBe("1.8e-7")
    expect(Math.round(exact.gap[20]! / 2 ** -24)).toBe(3)
    const double = corridor(60, "double")
    expect(double.gap[47]).toBe(2 ** -53)
    expect(double.gap[48]).toBe(0)
    const stored = corridor(60, "log")
    expect((stored.exponent[59]! * Math.LN10).toFixed(1)).toBe("-44.9")
    expect(stored.exponent[59]!.toFixed(1)).toBe("-19.5")
  })

  it("compares the three maps without pits on a walk with diagonal steps", () => {
    const byStep = walkOn(steps, true)
    const byDistance = walkOn(distance, true)
    const byMean = walkOn(mean, true)
    expect(byStep.length.toFixed(1)).toBe("34.4")
    expect(byDistance.length.toFixed(1)).toBe("34.4")
    expect(byMean.length.toFixed(1)).toBe("44.6")
    expect(byStep.clearance.toFixed(1)).toBe("1.0")
    expect(byDistance.clearance.toFixed(1)).toBe("1.0")
    expect(byMean.clearance.toFixed(1)).toBe("2.8")
    expect(distance[at(map.start)]!.toFixed(1)).toBe("35.3")
    expect(dropRange(map, steps)).toEqual({ least: 1, most: 1 })
    expect(dropRange(map, distance).least.toFixed(2)).toBe("0.71")
    expect(dropRange(map, mean).least.toExponential(1)).toBe("1.2e-6")
  })

  it("writes 36 steps and a distance of 26.6 into the cell that is 25.5 away on a diagonal", () => {
    const i = at([16, 38])
    expect(steps[i]).toBe(36)
    expect(distance[i]!.toFixed(1)).toBe("26.6")
    expect(Math.sqrt(2 * 18 * 18).toFixed(1)).toBe("25.5")
    expect(straightDistance(map, [16, 38])).toBeCloseTo(Math.sqrt(648), 12)
    expect(straightDistance(map, map.start)).toBe(16)
    expect(Math.round((36 / Math.sqrt(648) - 1) * 100)).toBe(41)
    expect(Math.round((distance[i]! / Math.sqrt(648) - 1) * 100)).toBe(4)
  })

  it("blows up to about 1e13 when the rows are solved one after the other", () => {
    const { error, largest } = marchRows()
    expect(largest.toFixed(1)).toBe("11.6")
    // Rounding errors decide the exact value, so only the size is checked.
    expect(error[40]).toBeGreaterThan(1e12)
    expect(error[40]).toBeLessThan(1e14)
    expect(error[20]).toBeLessThan(0.1)
    expect(MARCH_GROWTH.toFixed(2)).toBe("5.83")
  })
})

describe("more numbers quoted in the harmonic potential lesson", () => {
  it("shows the pit of the pull and push map as 1.1229 below four higher neighbours", () => {
    const {
      value,
      around,
      mean: middle,
    } = cellValues(map, pullPush(map), [21, 20])
    expect(value.toFixed(4)).toBe("1.1229")
    // East, west, north, south.
    expect(around.map((v) => v.toFixed(4))).toEqual([
      "1.1667",
      "1.2417",
      "1.1292",
      "1.1292",
    ])
    expect(middle.toFixed(4)).toBe("1.1667")
  })

  it("moves the goal to (5, 5): changes from 0.0000052 to 0.594", () => {
    const moved = withCells(map, { goal: [5, 5] })
    const other = settle(moved).field
    let least = Infinity
    let most = 0
    for (let i = 0; i < mean.length; i++) {
      if (map.wall[i] || i === at(map.goal) || i === at(moved.goal)) continue
      const change = Math.abs(other[i]! - mean[i]!)
      least = Math.min(least, change)
      most = Math.max(most, change)
    }
    expect(least.toExponential(1)).toBe("5.2e-6")
    expect(most.toFixed(3)).toBe("0.594")
  })

  it("lets ln(1 - u) fall by 0.75 per cell of the corridor: 4 - sqrt 2 = r + 1 / r", () => {
    const r = corridorFactor()
    expect(r + 1 / r).toBeCloseTo(4 - Math.SQRT2, 12)
    expect((-Math.log(r)).toFixed(4)).toBe("0.7478")
    const { exponent } = corridor(60, "log")
    // exponent holds log10(1 - u) of the middle row.
    const fall = (exponent[19]! - exponent[39]!) * Math.LN10
    expect((fall / 20).toFixed(2)).toBe("0.75")
  })

  it("holds 3.7e-5 at the start, far above the spacing 6.0e-8 of float32 below 1", () => {
    expect(1 - mean[at(map.start)]!).toBeGreaterThan(500 * 2 ** -24)
    expect((2 ** -24).toExponential(1)).toBe("6.0e-8")
    expect((2 ** -53).toExponential(1)).toBe("1.1e-16")
  })
})

it("keeps more of 1 - u per cell in a wider corridor", () => {
  expect(corridorFactor(7)).toBeGreaterThan(corridorFactor(3))
  expect(corridorFactor(7)).toBeLessThan(1)
})
