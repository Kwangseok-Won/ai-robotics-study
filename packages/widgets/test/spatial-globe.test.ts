import { expect, it } from "vitest"

import {
  DEG,
  EARTH_RADIUS_KM,
  angleBetween,
  distanceKm,
  initialCourse,
  unitVector,
} from "@workspace/kinematics/great-circle"
import {
  CENTRE,
  FLIGHT_KM,
  GOAL,
  START,
  flight,
  globe,
  onModel,
} from "../src/spatial-globe"

const courses = Array.from({ length: 181 }, (_, i) => i)

it("shows the places that the lesson quotes", () => {
  expect(FLIGHT_KM.toFixed(2)).toBe("9627.22")
  expect(globe.presets.map((course) => globe.at(course).result)).toEqual([
    "도착한 곳 북위 33.78° 서경 118.57° · 로스앤젤레스까지 23.7 km",
    "도착한 곳 북위 2.08° 서경 146.26° · 로스앤젤레스까지 4574.2 km",
    "도착한 곳 북위 0.50° 서경 147.48° · 로스앤젤레스까지 4796.2 km",
  ])
  expect(globe.presets).toContain(globe.initial)
  expect(globe.at(48).result).toContain("로스앤젤레스까지 87.3 km")
  expect(globe.at(50).result).toContain("로스앤젤레스까지 134.7 km")
  expect(globe.at(0).result).toContain("북위 55.95° 서경 53.55°")
  expect(globe.at(180).result).toContain("남위 49.11° 동경 126.45°")
  // The course of the shortest way lies between 48 and 49 degrees.
  expect(initialCourse(START, GOAL).course.toFixed(2)).toBe("48.79")
})

it("flies the same distance on a great circle for every course", () => {
  for (const course of courses) {
    const way = flight(course)
    expect(way[0]!.lat).toBeCloseTo(START.lat, 9)
    expect(distanceKm(START, way[way.length - 1]!)).toBeCloseTo(FLIGHT_KM, 6)
    expect(initialCourse(START, way[1]!).course).toBeCloseTo(course, 6)
    // Every point lies in the plane of the first two: one great circle.
    const [u, v] = [unitVector(way[0]!), unitVector(way[1]!)]
    const normal = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ]
    for (const place of way) {
      const w = unitVector(place)
      expect(
        Math.abs(w[0] * normal[0]! + w[1] * normal[1]! + w[2] * normal[2]!)
      ).toBeLessThan(1e-12)
    }
  }
})

it("draws the model globe with the pole up and keeps angles between places", () => {
  expect(onModel({ lat: 90, lon: 0 })[2]).toBeCloseTo(CENTRE[2] + 1, 12)
  // Seen from above, Incheon is on the left and Los Angeles on the right, both to the south.
  expect(onModel(START)[0]).toBeLessThan(0)
  expect(onModel(GOAL)[0]).toBeGreaterThan(0)
  expect(onModel(START)[1]).toBeLessThan(0)
  expect(onModel(GOAL)[1]).toBeLessThan(0)
  const from = (p: readonly number[]) =>
    [p[0]! - CENTRE[0], p[1]! - CENTRE[1], p[2]! - CENTRE[2]] as [
      number,
      number,
      number,
    ]
  expect(
    angleBetween(from(onModel(START)), from(onModel(GOAL))) * EARTH_RADIUS_KM
  ).toBeCloseTo(FLIGHT_KM, 6)
  for (const course of courses) {
    const { center, radius, focus, strokes, dots } = globe.at(course)
    expect(strokes.length).toBeLessThan(40)
    for (const point of [
      ...strokes.flatMap(({ points }) => points),
      ...dots.map(({ at }) => at),
      focus,
    ]) {
      expect(
        Math.hypot(...point.map((value, axis) => value - center[axis]!))
      ).toBeLessThan(radius)
      expect(point[2]).toBeGreaterThan(0)
    }
    const way = strokes[strokes.length - 1]!
    expect(way.points[way.points.length - 1]).toEqual(focus)
  }
})

it("gives the real globe a point at least every five degrees of arc", () => {
  for (const course of [0, 49, 90, 180]) {
    const { earth } = globe.at(course)
    expect(earth!.places.map(({ name }) => name)).toEqual([
      "인천",
      "로스앤젤레스",
      "도착한 곳",
    ])
    for (const { path } of earth!.lines)
      path.slice(1).forEach(([lon, lat], i) => {
        const [lon0, lat0] = path[i]!
        const apart = angleBetween(
          unitVector({ lat, lon }),
          unitVector({ lat: lat0, lon: lon0 })
        )
        expect(apart / DEG).toBeLessThan(5)
        expect(Math.abs(lon)).toBeLessThanOrEqual(180)
      })
  }
})
