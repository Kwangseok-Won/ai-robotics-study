import { expect, it } from "vitest"

import {
  DEG,
  bodyFrame,
  restReading,
  rollAndPitch,
} from "@workspace/kinematics/sensor-angles"
import { FIRST, ONE_G, ROLL, SECOND, tilt } from "../src/spatial-tilt"
import type { Point } from "../src/spatial-types"

const values = () => Array.from({ length: 90 }, (_, i) => i)
const distance = (a: Point, b: Point) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const minus = (a: Point, b: Point): Point => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
]
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const stroke = (value: number, tone: string, kind: string, nth = 0) =>
  tilt.at(value).strokes.filter((s) => s.tone === tone && s.kind === kind)[nth]!
    .points as [Point, Point]

it("shows the numbers of the lesson at the four buttons", () => {
  expect(tilt.presets.map((v) => tilt.at(v).result)).toEqual([
    "읽은 값 (0.000, 0.342, 0.940) g · roll을 정하는 화살표 1.000 g · 0.01 g 틀리면 roll ±0.57°, pitch ±0.57°",
    "읽은 값 (0.866, 0.171, 0.470) g · roll을 정하는 화살표 0.500 g · 0.01 g 틀리면 roll ±1.15°, pitch ±0.57°",
    "읽은 값 (0.985, 0.059, 0.163) g · roll을 정하는 화살표 0.174 g · 0.01 g 틀리면 roll ±3.30°, pitch ±0.57°",
    "읽은 값 (1.000, 0.006, 0.016) g · roll을 정하는 화살표 0.017 g · 0.01 g 틀리면 roll ±34.96°, pitch ±0.57°",
  ])
  expect(tilt.presets).toContain(tilt.initial)
  expect([tilt.min, tilt.max, tilt.step]).toEqual([0, 89, 1])
})

it("draws the measured arrow straight up and splits it at a right angle", () => {
  for (const value of values()) {
    const { focus } = tilt.at(value)
    const [from, up] = stroke(value, "teal", "arrow")
    expect(from).toEqual(FIRST)
    expect(up).toEqual([FIRST[0], FIRST[1], FIRST[2] + ONE_G])
    const [, across] = stroke(value, "violet", "arrow")
    expect(focus).toEqual(across)
    const [, nose] = stroke(value, "red", "arrow")
    const [ax, ay, az] = restReading(ROLL * DEG, value * DEG)
    // The part across the nose is (a_y, a_z) long and at a right angle to the nose.
    expect(distance(across, FIRST)).toBeCloseTo(ONE_G * Math.hypot(ay, az), 12)
    expect(dot(minus(across, FIRST), minus(nose, FIRST))).toBeCloseTo(0, 12)
    // The rest of the measured arrow lies along the nose and is a_x long.
    const [start, end] = stroke(value, "slate", "line")
    expect(start).toEqual(across)
    expect(end).toEqual(up)
    expect(distance(up, across)).toBeCloseTo(ONE_G * ax, 12)
    // The two formulas give back the angles of the box.
    const found = rollAndPitch([ax, ay, az])
    expect(found.pitch / DEG).toBeCloseTo(value, 9)
    expect(found.roll / DEG).toBeCloseTo(ROLL, 9)
  }
})

it("turns the second box by 90 degrees without changing its reading", () => {
  for (const value of values()) {
    const [, nose] = stroke(value, "red", "arrow")
    const [from, other] = stroke(value, "slate", "arrow")
    expect(from).toEqual(SECOND)
    const a = minus(nose, FIRST)
    const b = minus(other, SECOND)
    expect(b[0]).toBeCloseTo(-a[1], 12)
    expect(b[1]).toBeCloseTo(a[0], 12)
    expect(b[2]).toBeCloseTo(a[2], 12)
    const turned = bodyFrame(ROLL * DEG, value * DEG, 90 * DEG)[2]
    const reading = restReading(ROLL * DEG, value * DEG)
    for (let axis = 0; axis < 3; axis++)
      expect(turned[axis]).toBeCloseTo(reading[axis]!, 12)
  }
})

it("keeps the drawing inside its fixed sphere", () => {
  for (const value of values()) {
    const { center, radius, strokes, dots, focus } = tilt.at(value)
    const points = [
      ...strokes.flatMap(({ points }) => points),
      ...dots.map(({ at }) => at),
      focus,
    ]
    for (const point of points)
      expect(distance(point, center)).toBeLessThan(radius)
  }
})
