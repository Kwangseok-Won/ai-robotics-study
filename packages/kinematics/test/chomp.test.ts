import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  clearance,
  costSlope,
  costs,
  covariantStep,
  firstFree,
  foldingArm,
  gradient,
  heightAt,
  improve,
  narrowGap,
  obstacleCost,
  paperGradient,
  plainStep,
  shareWithNeighbors,
  signedDistance,
  straightPath,
  threePoints,
  touchCost,
  twoPoles,
  updatesUntilFree,
  type Path,
  type Problem,
} from "../src/chomp"

type Rows = number[][]
/** Columns of `values`: total, obstacle, smooth, nearest point, length, clearance. */
const fixture = JSON.parse(
  readFileSync(new URL("../fixtures/chomp.json", import.meta.url), "utf8")
) as {
  "point 0.2": Rows
  "point 0.5": Rows
  pushes: Rows
  moves: Rows
  wave: number[]
  waveMoves: number[]
  twoPoles: { lambda: number; n: number; values: Rows; last: Rows }[]
  gradientPath: Rows
  gradient: Rows
  untilFree: Rows
  narrowGap: { bend: number; values: Rows }[]
  threePoints: { n: number; gradient: Rows; second: Rows; values: Rows }[]
  arm: { values: Rows; fifth: Rows }
}

const close = (
  actual: readonly number[],
  wanted: readonly number[],
  digits: number
) => {
  expect(actual).toHaveLength(wanted.length)
  actual.forEach((value, i) => expect(value).toBeCloseTo(wanted[i]!, digits))
}
const values = (problem: Problem, path: Path) => {
  const { total, obstacle, smooth, nearest, length } = costs(problem, path)
  return [total, obstacle, smooth, nearest, length, clearance(problem, path)]
}
const run = (problem: Problem, n: number, bend = 0, count = 20) =>
  improve(problem, straightPath(problem, n, [0, bend]), count)
const cm = (metres: number) => (100 * metres).toFixed(1)

describe("CHOMP against Octave", () => {
  it.each([0.2, 0.5] as const)(
    "prices a distance with epsilon %d",
    (epsilon) => {
      for (const [D, cost, slope] of fixture[`point ${epsilon}`]) {
        expect(obstacleCost(D!, epsilon)).toBeCloseTo(cost!, 14)
        expect(costSlope(D!, epsilon)).toBeCloseTo(slope!, 14)
      }
    }
  )

  it("shares a push between the points of a string", () => {
    fixture.pushes.forEach((push, i) =>
      close(shareWithNeighbors(push), fixture.moves[i]!, 13)
    )
    close(shareWithNeighbors(fixture.wave), fixture.waveMoves, 12)
  })

  it("has the gradient of the summed costs", () => {
    const path = fixture.gradientPath
    gradient(twoPoles, path).forEach((row, i) =>
      close(row, fixture.gradient[i]!, 9)
    )
  })

  it.each(fixture.twoPoles)(
    "pushes $n points past two poles with lambda $lambda",
    ({ lambda, n, values: wanted, last }) => {
      const problem = { ...twoPoles, lambda }
      const { paths } = run(problem, n)
      expect(paths).toHaveLength(wanted.length)
      paths.forEach((path, i) => close(values(problem, path), wanted[i]!, 9))
      paths.at(-1)!.forEach((point, i) => close(point, last[i]!, 8))
    }
  )

  it.each(fixture.narrowGap)(
    "starts in front of the gap with a bend of $bend m",
    ({ bend, values: wanted }) => {
      const { paths } = run(narrowGap, 30, bend)
      expect(paths).toHaveLength(wanted.length)
      paths.forEach((path, i) => close(values(narrowGap, path), wanted[i]!, 7))
    }
  )

  it("needs as many updates as the matrix version until the path is free", () => {
    for (const [n, alone, together] of fixture.untilFree) {
      expect(updatesUntilFree(twoPoles, n!, "alone")).toBe(alone)
      expect(updatesUntilFree(twoPoles, n!, "together")).toBe(together)
    }
  })

  it.each(fixture.threePoints)(
    "follows equations (11), (12) and (19) with $n points",
    ({ n, gradient: first, second, values: wanted }) => {
      let path = straightPath(threePoints, n)
      paperGradient(threePoints, path).forEach((row, i) =>
        close(row, first[i]!, 11)
      )
      for (const [
        k,
        [lowest, total, obstacle, smooth, free],
      ] of wanted.entries()) {
        if (k === 1) path.forEach((point, i) => close(point, second[i]!, 12))
        const now = costs(threePoints, path)
        close(
          [
            Math.min(...path.map(([, y]) => y!)),
            now.total,
            now.obstacle,
            now.smooth,
          ],
          [lowest!, total!, obstacle!, smooth!],
          10
        )
        expect(clearance(threePoints, path)).toBeCloseTo(free!, 10)
        path = covariantStep(path, paperGradient(threePoints, path))
      }
    }
  )

  it("moves the arm like the product of exponentials says", () => {
    const arm = foldingArm
    const { paths } = improve(arm, straightPath(arm, 30), 10)
    paths.forEach((path, i) =>
      close(values(arm, path), fixture.arm.values[i]!, 9)
    )
    paths[5]!.forEach((q, i) =>
      close(
        q.map((angle) => (angle * 180) / Math.PI),
        fixture.arm.fifth[i]!,
        7
      )
    )
  })
})

describe("numbers quoted in the CHOMP lesson", () => {
  const wide = run(twoPoles, 30)
  const freeBy = (paths: readonly Path[], problem: Problem) =>
    paths.map((path) => cm(clearance(problem, path)))

  it("frees the path past two poles at the sixth update", () => {
    const gaps = freeBy(wide.paths, twoPoles)
    expect([0, 1, 5, 6, 20].map((i) => gaps[i])).toEqual([
      "-80.0",
      "-66.5",
      "-8.7",
      "6.4",
      "42.1",
    ])
    expect(firstFree(twoPoles, wide.paths)).toBe(6)
  })

  it("lowers the cost long before the path is free", () => {
    const total = wide.costs.map((c) => c.total)
    expect([0, 1, 5, 6, 20].map((i) => total[i]!.toFixed(2))).toEqual([
      "3.96",
      "3.60",
      "1.87",
      "1.42",
      "0.85",
    ])
    for (let i = 1; i < total.length; i++)
      expect(total[i]).toBeLessThan(total[i - 1]!)
    const parts = [0, 6, 20].map((i) => [
      wide.costs[i]!.obstacle.toFixed(2),
      (twoPoles.lambda * wide.costs[i]!.smooth).toFixed(2),
      wide.costs[i]!.length.toFixed(2),
    ])
    expect(parts).toEqual([
      ["3.46", "0.50", "7.10"],
      ["0.77", "0.66", "8.09"],
      ["0.02", "0.83", "9.09"],
    ])
  })

  it("leaves a tight string inside the poles", () => {
    const after = (lambda: number) => {
      const problem = { ...twoPoles, lambda }
      const { paths } = run(problem, 30)
      return [cm(clearance(problem, paths[20]!)), firstFree(problem, paths)]
    }
    expect(after(0.1)).toEqual(["21.7", 7])
    expect(after(0.2)).toEqual(["0.4", 17])
    expect(after(0.21)).toEqual(["-1.8", -1])
    expect(after(0.25)).toEqual(["-13.6", -1])
    // More updates do not help: the limit lies at 0.203.
    for (const [lambda, free] of [
      [0.202, true],
      [0.204, false],
    ] as const) {
      const problem = { ...twoPoles, lambda }
      const { paths } = run(problem, 30, 0, 400)
      expect(clearance(problem, paths.at(-1)!) > 0).toBe(free)
    }
  })

  it("prices the free path higher than the one inside when the string is tight", () => {
    const tight = { ...twoPoles, lambda: 0.25 }
    const stuck = run(tight, 30).costs[20]!
    expect(stuck.total.toFixed(2)).toBe("8.83")
    expect(costs(tight, wide.paths[20]!).total.toFixed(2)).toBe("10.38")
    // The straight path takes the time 1 for 7.1 m: half of the squared speed.
    const straight = costs(twoPoles, straightPath(twoPoles, 30)).smooth
    expect(straight).toBeCloseTo(7.1 ** 2 / 2, 12)
    expect(straight.toFixed(1)).toBe("25.2")
  })

  it("cuts a pole between three points that are all free", () => {
    const { paths, costs: list } = run(twoPoles, 3)
    expect(cm(list[20]!.nearest)).toBe("44.5")
    expect(cm(clearance(twoPoles, paths[20]!))).toBe("-5.8")
  })

  it("ends a run when no update lowers the cost any more", () => {
    const { paths, costs: list } = run({ ...twoPoles, lambda: 0.23 }, 3)
    expect([paths.length, list.length]).toEqual([20, 20])
    expect(run(twoPoles, 30).paths).toHaveLength(21)
  })

  it("turns distances into costs and pushes", () => {
    const rows = [-0.3, 0, 0.1, 0.2, 0.25, 0.5].map((D) => [
      obstacleCost(D, 0.5).toFixed(2),
      Math.abs(costSlope(D, 0.5)).toFixed(2),
    ])
    expect(rows).toEqual([
      ["0.55", "1.00"],
      ["0.25", "1.00"],
      ["0.16", "0.80"],
      ["0.09", "0.60"],
      ["0.06", "0.50"],
      ["0.00", "0.00"],
    ])
    expect(obstacleCost(0.25, 0.2)).toBe(0)
    expect([-0.3, -0.05, 0, 0.3].map(touchCost)).toEqual([1, 1, 0, 0])
  })

  it("moves all seven points when one is pushed", () => {
    const at = (...pushed: number[]) =>
      shareWithNeighbors(
        [1, 2, 3, 4, 5, 6, 7].map((i) => Number(pushed.includes(i)))
      ).map((x) => Number(x.toFixed(3)))
    expect(at(4)).toEqual([0.5, 1, 1.5, 2, 1.5, 1, 0.5])
    expect(at(2)).toEqual([0.75, 1.5, 1.25, 1, 0.75, 0.5, 0.25])
    expect(at(2, 6)).toEqual([1, 2, 2, 2, 2, 2, 1])
    expect(at(1)[0]).toBe(0.875)
    expect(at(1, 2, 3, 4, 5, 6, 7)).toEqual([3.5, 6, 7.5, 8, 7.5, 6, 3.5])
  })

  it("needs six updates for every number of points when they move together", () => {
    const table = [10, 20, 30, 80].map((n) => [
      n,
      updatesUntilFree(twoPoles, n, "alone"),
      updatesUntilFree(twoPoles, n, "together"),
    ])
    expect(table).toEqual([
      [10, 2, 6],
      [20, 5, 6],
      [30, 11, 6],
      [80, 70, 6],
    ])
  })

  it("falls back into the gap from 1.2 m and goes around from 1.3 m", () => {
    expect(run(narrowGap, 30).paths).toHaveLength(1)
    const after = (bend: number) => {
      const { paths, costs: list } = run(narrowGap, 30, bend)
      return [
        cm(clearance(narrowGap, paths[20]!)),
        firstFree(narrowGap, paths),
        list[0]!.total.toFixed(2),
        list[20]!.total.toFixed(2),
      ]
    }
    expect(cm(clearance(narrowGap, straightPath(narrowGap, 30)))).toBe("-10.0")
    expect(costs(narrowGap, straightPath(narrowGap, 30)).total.toFixed(2)).toBe(
      "0.98"
    )
    expect(after(1.2)).toEqual(["-10.2", -1, "2.99", "1.00"])
    expect(after(1.3)).toEqual(["43.1", 8, "3.02", "0.92"])
    expect(after(1.4)).toEqual(["43.2", 5, "2.99", "0.92"])
  })

  it("splits the two endings at the centre of the pole", () => {
    const height = (bend: number) =>
      heightAt(narrowGap, straightPath(narrowGap, 30, [0, bend]), 4)
    expect(height(1.2)).toBeLessThan(1.2)
    expect(height(1.3)).toBeGreaterThan(1.2)
    let low = 1.2
    let high = 1.3
    while (high - low > 1e-4) {
      const bend = (low + high) / 2
      const { paths } = run(narrowGap, 30, bend, 200)
      if (clearance(narrowGap, paths.at(-1)!) > 0) high = bend
      else low = bend
    }
    expect(low.toFixed(3)).toBe("1.284")
    // That path passes the pole 5 cm outside of its centre at y = 1.2 m.
    expect(cm(height(low) - 1.2)).toBe("4.6")
    const hill = Array.from({ length: 41 }, (_, i) => i / 20).map(
      (bend) => costs(narrowGap, straightPath(narrowGap, 30, [0, bend])).total
    )
    expect(Math.max(...hill).toFixed(2)).toBe("3.02")
    // The hill between the two valleys is 2.0 high, seen from the gap.
    expect((Math.max(...hill) - hill[0]!).toFixed(1)).toBe("2.0")
  })

  it("works out the example with three points", () => {
    let path = straightPath(threePoints, 3)
    const { obstacles, epsilon } = threePoints
    const point = path.map(([x, y]) => {
      const { D } = signedDistance(x!, y!, obstacles, 0)
      return [D.toFixed(4), obstacleCost(D, epsilon).toFixed(4)]
    })
    expect(point).toEqual([
      ["0.1180", "0.1459"],
      ["-0.5000", "0.7500"],
      ["0.1180", "0.1459"],
    ])
    expect((-costSlope(0.1180339887, 0.5)).toFixed(4)).toBe("0.7639")
    const g = paperGradient(threePoints, path)
    expect(g.map(([, y]) => y!.toFixed(4))).toEqual([
      "1.3666",
      "4.0000",
      "1.3666",
    ])
    g.forEach(([x]) => expect(x).toBeCloseTo(0, 12))

    const first = costs(threePoints, path)
    expect(first.obstacle.toFixed(4)).toBe("1.0418")
    expect(first.smooth).toBeCloseTo(8, 12)
    expect(first.total.toFixed(4)).toBe("1.8418")
    const moved = plainStep(path, g, 1 / 16).map(([, y]) => y!.toFixed(4))
    expect(moved).toEqual(["-0.0854", "-0.2500", "-0.0854"])

    const seen = []
    for (let k = 0; k <= 3; k++) {
      seen.push([
        path[1]![1]!.toFixed(4),
        costs(threePoints, path).total.toFixed(4),
        clearance(threePoints, path).toFixed(4),
      ])
      if (k === 1)
        expect(path.map(([, y]) => y!.toFixed(4))).toEqual([
          "-0.2104",
          "-0.3354",
          "-0.2104",
        ])
      path = covariantStep(path, paperGradient(threePoints, path))
    }
    expect(seen).toEqual([
      ["0.0000", "1.8418", "-0.5000"],
      ["-0.3354", "1.3901", "-0.1710"],
      ["-0.6209", "1.0757", "0.0941"],
      ["-0.7977", "0.9886", "0.2481"],
    ])
  })

  it("moves a path of 31 points as far as one of three", () => {
    const heights = (n: number) => {
      let path = straightPath(threePoints, n)
      const list = []
      for (let k = 0; k < 3; k++) {
        path = covariantStep(path, paperGradient(threePoints, path))
        list.push(path[(n - 1) / 2]![1]!.toFixed(4))
      }
      return list
    }
    expect(heights(3)).toEqual(["-0.3354", "-0.6209", "-0.7977"])
    expect(heights(31)).toEqual(["-0.2963", "-0.5791", "-0.7691"])
    expect([3, 7, 15, 31].map((n) => Number(heights(n)[0]).toFixed(3))).toEqual(
      ["-0.335", "-0.300", "-0.297", "-0.296"]
    )
    // The same points moved alone, with half of their largest stable step.
    const alone = (n: number) => {
      const path = straightPath(threePoints, n)
      const step = 1 / ((n + 1) * (n + 1) * 4 * threePoints.lambda)
      return plainStep(path, paperGradient(threePoints, path), step)[
        (n - 1) / 2
      ]![1]!
    }
    expect([3, 7, 15, 31].map((n) => alone(n).toFixed(3))).toEqual([
      "-0.625",
      "-0.156",
      "-0.039",
      "-0.010",
    ])
    expect([3, 31].map((n) => alone(n).toFixed(4))).toEqual([
      "-0.6250",
      "-0.0098",
    ])
  })

  it("prints the same table as the two programs", () => {
    const table = (n: number) => {
      let path = straightPath(threePoints, n)
      const rows = []
      for (let k = 0; k <= 3; k++) {
        const { total, nearest } = costs(threePoints, path)
        const middle = path[(n - 1) / 2]![1]!
        rows.push([middle, total, nearest].map((value) => value.toFixed(4)))
        path = covariantStep(path, paperGradient(threePoints, path))
      }
      return rows
    }
    expect(table(3)).toEqual([
      ["0.0000", "1.8418", "-0.5000"],
      ["-0.3354", "1.3901", "-0.1646"],
      ["-0.6209", "1.0757", "0.1209"],
      ["-0.7977", "0.9886", "0.2977"],
    ])
    expect(table(31)).toEqual([
      ["0.0000", "1.8630", "-0.5000"],
      ["-0.2963", "1.4616", "-0.2037"],
      ["-0.5791", "1.1258", "0.0791"],
      ["-0.7691", "1.0125", "0.2691"],
    ])
  })

  it("turns a push at the hand into a push on both joints", () => {
    const arm = foldingArm
    const hand = arm.body([Math.PI / 2, Math.PI / 2])[9]!
    expect(hand.x).toBeCloseTo(-1, 12)
    expect(hand.y).toBeCloseTo(1, 12)
    // J^T (0, -1)
    close(
      hand.columns.map(([, y]) => -y),
      [1, 1],
      12
    )
  })

  it("frees the arm at the fifth update by swinging the first joint", () => {
    const arm = foldingArm
    const { paths } = improve(arm, straightPath(arm, 30), 20)
    expect(firstFree(arm, paths)).toBe(5)
    expect([0, 5, 10].map((i) => cm(clearance(arm, paths[i]!)))).toEqual([
      "-25.0",
      "1.4",
      "13.9",
    ])
  })
})
