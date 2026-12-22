import { expect, it } from "vitest"

import { routes } from "../src/spatial-routes"

const values = Array.from({ length: 8 }, (_, k) => k)
const shots = values.map((k) => routes.at(k))
const distance = (a: readonly number[], b: readonly number[]) =>
  Math.hypot(...a.map((value, axis) => value - b[axis]!))

it("walks along the edges of a cube through all eight corners and back", () => {
  expect([routes.min, routes.max, routes.step]).toEqual([0, 7, 1])
  expect(new Set(shots.map(({ focus }) => focus.join())).size).toBe(8)
  shots.forEach(({ focus }, k) => {
    expect(distance(focus, shots[(k + 1) % 8]!.focus)).toBe(1)
    expect([0, 1]).toEqual(expect.arrayContaining([...new Set(focus)]))
  })
})

it("draws the walk so far and the step of plain binary", () => {
  shots.forEach(({ strokes }, k) => {
    const walked = strokes.filter(({ kind }) => kind === "link")
    expect(walked).toHaveLength(k)
    walked.forEach(({ points }, i) =>
      expect(points).toEqual([shots[i]!.focus, shots[i + 1]!.focus])
    )
    // The other edges of the twelve are grey, none is drawn twice.
    const edges = strokes.filter(({ kind }) => kind !== "arrow")
    expect(edges.filter(({ tone }) => tone === "slate")).toHaveLength(12 - k)
    expect(
      new Set(edges.map(({ points }) => points.map(String).sort().join(" ")))
        .size
    ).toBe(12)
    // Each changed bit moves the arrow along one axis of the cube.
    const { points } = strokes.find(({ kind }) => kind === "arrow")!
    const bits = [3, 1, 2, 1, 3, 1, 2, 1][k]!
    expect(distance(points[0]!, points[1]!)).toBeCloseTo(Math.sqrt(bits), 12)
  })
})

it("keeps the drawing inside its fixed sphere", () => {
  for (const { center, radius, strokes, dots } of shots)
    for (const point of [
      ...strokes.flatMap(({ points }) => points),
      ...dots.map(({ at }) => at),
    ])
      expect(distance(point, center)).toBeLessThan(radius)
})

it("says what the lesson quotes", () => {
  expect(routes.at(4).result).toBe(
    "그레이 코드 010 → 110, 1비트 · 이진수 011 → 100, 3비트"
  )
  expect(routes.at(0).result).toBe(
    "그레이 코드 100 → 000, 1비트 · 이진수 111 → 000, 3비트"
  )
  // The digits of the code are the east, north and up coordinates.
  expect(routes.at(4).focus).toEqual([1, 1, 0])
  expect(routes.at(7).focus).toEqual([1, 0, 0])
})
