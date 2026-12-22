import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { diskField, type FieldPoint } from "../src/potential-field"
import {
  endsInTrap,
  insideDisk,
  startContours,
  startField,
  traceStart,
  traceTrap,
  trapBasin,
  trapGoal,
  trapShapes,
  trapStart,
  type TrapShape,
} from "../src/potential-traps"

const reference: {
  walks: {
    shape: TrapShape
    pushSteps: number
    status: string
    steps: number
    last: FieldPoint
    starts: number[]
    headings: number[]
    farthest: number | null
  }[]
  stationary: {
    point: FieldPoint
    potential: number
    curvatures: [number, number]
  }[]
  basins: [number, number, 0 | 1][]
  edges: FieldPoint[]
} = JSON.parse(
  readFileSync(
    new URL("../fixtures/potential-traps.json", import.meta.url),
    "utf8"
  )
)

const goalDistance = (q: FieldPoint) =>
  Math.hypot(trapGoal[0] - q[0], trapGoal[1] - q[1])

describe("walls and the U of round posts", () => {
  it.each(reference.walks)(
    "walks like Octave: $shape, helper $pushSteps steps",
    ({ shape, pushSteps, ...expected }) => {
      const { points, pushes, status } = traceTrap(shape, pushSteps)
      expect(status).toBe(expected.status)
      expect(points).toHaveLength(expected.steps + 1)
      expect(points.at(-1)![0]).toBeCloseTo(expected.last[0], 8)
      expect(points.at(-1)![1]).toBeCloseTo(expected.last[1], 8)
      expect(pushes.map((p) => p.step)).toEqual(expected.starts)
      expect(pushes.map((p) => p.heading)).toEqual(expected.headings)
      if (expected.farthest !== null)
        expect(
          Math.max(...points.slice(pushes[0]!.step).map(goalDistance))
        ).toBeCloseTo(expected.farthest, 8)
    }
  )

  it("never steps over a post", () => {
    for (const { shape, pushSteps } of reference.walks) {
      const { points } = traceTrap(shape, pushSteps)
      points.slice(1).forEach((b, i) => {
        const a = points[i]!
        const middle: FieldPoint = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
        expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeLessThan(0.1 + 1e-12)
        for (const q of [middle, b])
          expect(
            diskField(q, trapGoal, trapShapes[shape]).clearance
          ).toBeGreaterThan(0.5)
      })
    }
  })
})

describe("three disks and two starts", () => {
  it("matches the stationary points that fsolve finds", () => {
    for (const { point, potential } of reference.stationary) {
      const here = startField(point)
      expect(Math.hypot(...here.force)).toBeLessThan(1e-9)
      expect(here.potential).toBeCloseTo(potential, 10)
    }
    const kinds = reference.stationary.map(
      ({ curvatures }) => curvatures.filter((c) => c > 0).length
    )
    expect(kinds).toEqual([2, 2, 1, 1, 1, 1])
  })

  it("ends in the same hollow as lsode from every start of a lattice", () => {
    for (const [x, y, trapped] of reference.basins)
      expect(endsInTrap([x, y]), `${x}, ${y}`).toBe(trapped === 1)
    expect(reference.basins.filter(([, , t]) => t).length).toBeGreaterThan(8)
  })

  it("follows both paths to the stationary points", () => {
    const [lowest, trap] = reference.stationary
    for (const [start, end] of [
      [[-4.5, 1], trap!.point],
      [[-4.5, 3], lowest!.point],
    ] as const) {
      const points = traceStart(start)
      expect(points.at(-1)![0]).toBeCloseTo(end[0], 5)
      expect(points.at(-1)![1]).toBeCloseTo(end[1], 5)
      const heights = points.map((q) => startField(q).potential)
      heights.slice(1).forEach((h, i) => expect(h).toBeLessThan(heights[i]!))
    }
  })

  it("draws the edge of the trap's region where lsode finds it", () => {
    const outline = trapBasin()
    for (const [x, y] of reference.edges) {
      const near = outline.find(
        (p) => Math.abs(p[0] - x) < 1e-9 && p[1] * y > 0
      )
      expect(near![1]).toBeCloseTo(y, 1)
      expect(Math.abs(near![1] - y)).toBeLessThan(0.01)
    }
  })

  it("draws contour lines close to their level", () => {
    const levels = [0.25, 0.5, 1, 1.75, 2, 3, 4]
    startContours(levels).forEach((lines, i) => {
      expect(lines.length).toBeGreaterThan(0)
      for (const point of lines.flat()) {
        expect(insideDisk(point)).toBe(false)
        // The true line passes between two points 0.05 apart, up and down the slope.
        const { force } = startField(point)
        const [up, down] = [-0.025, 0.025].map(
          (t) =>
            startField([
              point[0] + (t * force[0]) / Math.hypot(...force),
              point[1] + (t * force[1]) / Math.hypot(...force),
            ]).potential
        )
        expect(up!).toBeGreaterThan(levels[i]!)
        expect(down!).toBeLessThan(levels[i]!)
      }
    })
  })

  it("closes one small contour line around the trap", () => {
    const [lines] = startContours([1.75])
    const small = lines!.filter((line) =>
      line.every(([x, y]) => x < -2.6 && Math.abs(y) < 1.42)
    )
    expect(small).toHaveLength(1)
    expect(small[0]!.at(-1)).toEqual(small[0]![0])
  })
})

describe("numbers quoted in the lesson", () => {
  const text = readFileSync(
    new URL(
      "../../../content/lessons/virtual-potential-fields.mdx",
      import.meta.url
    ),
    "utf8"
  )
  const quoted = (snippet: string) => expect(text).toContain(snippet)
  const rounded = (value: number, digits: number) =>
    (Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits)
  const at = (q: FieldPoint) => `$(${rounded(q[0], 2)},${rounded(q[1], 2)})$`

  it("tells both starts apart", () => {
    const height = (q: FieldPoint) => startField(q).potential.toFixed(3)
    const trap = traceStart([-4.5, 1]).at(-1)!
    const lowest = traceStart([-4.5, 3]).at(-1)!
    quoted(`$${height([-4.5, 1])}$에서 $${height(trap)}$로 낮아졌지만`)
    quoted(`목표까지 $${Math.hypot(...trap).toFixed(3)}$이 남았습니다`)
    quoted(`높이가 $${height(lowest)}$인 곳까지`)
    quoted(`목표 $(0,0)$에서 $${Math.hypot(...lowest).toFixed(3)}$만큼`)
    expect([1.7, 1.8].map((y) => endsInTrap([-4.5, y]))).toEqual([true, false])
    quoted("**출발점 y**를 $1.7$과 $1.8$로")
  })

  it("names the lowest pass out of the trap", () => {
    const [, trap, ...passes] = reference.stationary
    const lowest = passes.reduce((a, b) => (a.potential < b.potential ? a : b))
    quoted(`그중 하나인 ${at(lowest.point)}`)
    quoted(`이곳의 높이는 $${lowest.potential.toFixed(3)}$`)
    quoted(`적어도 $${(lowest.potential - trap!.potential).toFixed(3)}$을`)
  })

  it("counts the steps of every wall", () => {
    const steps = (shape: TrapShape, pushSteps: number) =>
      traceTrap(shape, pushSteps).points.length - 1
    const stuck = traceTrap("cup", 0).points.at(-1)!
    quoted(`${steps("cup", 0)}걸음 뒤 ${at(stuck)}에서 멈춥니다`)
    quoted(`목표까지 $${goalDistance(stuck).toFixed(2)}$가 남았습니다`)
    expect(trapShapes.short).toHaveLength(3)
    expect(trapShapes.long).toHaveLength(9)
    quoted(`보조 힘 없이 ${steps("short", 0)}걸음 만에`)
    quoted(`긴 벽에서는 ${steps("long", 0)}걸음 뒤 멈춥니다`)
    expect(traceTrap("long", 20).status).toBe("limit")
    expect(traceTrap("long", 30).status).toBe("goal")
    expect(traceTrap("long", 30).pushes).toHaveLength(1)
    quoted(`보조 힘을 ${traceTrap("cup", 30).pushes.length}번 더해도`)
    quoted(`${steps("cup", 50)}걸음 만에 목표에 닿습니다`)
  })

  it("shows how far the robot must go back", () => {
    const { points, pushes } = traceTrap("cup", 50)
    const after = points.slice(pushes[0]!.step).map(goalDistance)
    const farthest = Math.max(...after)
    quoted(`$${after[0]!.toFixed(2)}$에서 $${farthest.toFixed(2)}$으로`)
    quoted(`출발점에서 잰 $${goalDistance(trapStart).toFixed(2)}$보다도`)
    const pushedTo = (pushSteps: number) => {
      const walk = traceTrap("cup", pushSteps)
      return at(walk.points[walk.pushes[0]!.step + pushSteps]!)
    }
    quoted(`30걸음 뒤 로봇은 ${pushedTo(30)}`)
    quoted(`50걸음 뒤에는 ${pushedTo(50)}`)
  })
})
