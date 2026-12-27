import { renderToStaticMarkup } from "react-dom/server"
import { it, expect } from "vitest"
import {
  halfSide,
  secantDistances,
  tangentPair,
  TrigGeometryLab,
} from "../src/trig-geometry"

it("draws the two tangent lengths and bisects the angle at each vertex", () => {
  const center = [110, 138]
  let sum = 0
  for (const [v, d, angle] of [
    ["A", 3, 36.87],
    ["B", 2, 53.13],
    ["C", 1, 90],
  ] as const) {
    const p = tangentPair(v)
    sum += p.angle
    expect(p.angle).toBeCloseTo(angle, 2)
    expect(p.cot).toBe(d)
    expect(p.segment).toBe(d)
    for (const [x, y] of p.feet) {
      const dx = p.at[0] - x,
        dy = p.at[1] - y
      expect(Math.hypot(dx, dy) / 55).toBeCloseTo(d, 10)
      const rx = center[0]! - x,
        ry = center[1]! - y
      expect(Math.hypot(rx, ry) / 55).toBeCloseTo(1, 10)
      expect(dx * rx + dy * ry).toBeCloseTo(0, 10)
    }
  }
  expect(sum).toBeCloseTo(180, 10)
})

it("intersects the circle twice and preserves the tangent square", () => {
  expect(secantDistances(0)).toEqual({ near: 2, far: 8 })
  expect(secantDistances(30).near).toBeCloseTo(2.67, 2)
  expect(secantDistances(30).far).toBeCloseTo(5.99, 2)
  for (let tilt = 0; tilt <= 30; tilt++) {
    const { near, far } = secantDistances(tilt)
    expect(near).toBeLessThan(far)
    expect(near * far).toBeCloseTo(16, 10)
    for (const d of [near, far]) {
      const angle = (tilt * Math.PI) / 180
      expect(
        Math.hypot(d * Math.cos(angle) - 5, d * Math.sin(angle))
      ).toBeCloseTo(3, 10)
    }
  }
})

it("recovers the equatorial arc and satisfies the spherical cosine rule for unequal angles", () => {
  const deg = Math.PI / 180
  for (let angle = 30; angle <= 120; angle += 15) {
    expect(halfSide(angle * deg, Math.PI / 2, Math.PI / 2)).toBeCloseTo(
      angle * deg,
      10
    )
  }
  const a = halfSide(Math.PI / 3, Math.PI / 2, Math.PI / 2)
  expect(Math.tan(a / 2)).toBeCloseTo(1 / Math.sqrt(3), 10)
  expect(3 * a).toBeCloseTo(3.14, 2)
  const A = 65 * deg,
    B = 70 * deg,
    C = 80 * deg
  expect(Math.cos(halfSide(A, B, C))).toBeCloseTo(
    (Math.cos(A) + Math.cos(B) * Math.cos(C)) / (Math.sin(B) * Math.sin(C)),
    10
  )
})

it("renders self-contained examples with the source revision and initial values", () => {
  for (const [mode, revision, label, value] of [
    ["incircle", "1364817618", "꼭짓점", "36.87°"],
    ["secant", "1273846552", "secant의 기울기 각", "16 m²"],
    ["sphere", "1363251009", "두 지점의 경도 차", "3.14 m"],
  ] as const) {
    const html = renderToStaticMarkup(<TrigGeometryLab mode={mode} />)
    expect(html).toContain('role="img"')
    expect(html).toContain("oldid=" + revision)
    expect(html).toContain(label)
    expect(html).toContain(value)
    expect(html).not.toMatch(/NaN|Infinity/)
  }
})
