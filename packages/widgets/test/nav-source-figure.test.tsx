import { readFileSync } from "node:fs"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { NavSourceFigure, navFigureIds } from "../src/nav-source-figure"
import {
  contour,
  costProjection,
  cube,
  exitProbabilities,
  navHeight,
  pursuitTriangle,
  routesToC,
  sampleDepth,
  secondLook,
  steeringAngle,
  warpRadius,
} from "../src/nav-source-geometry"

import { fits, visits, covarianceFrames } from "../src/nav-comparisons"

const examples = {
  "reward-design": ["quarterTurn"],
  "ml-basics": ["capacity"],
  "probability-basics": ["normal"],
  autoware: ["planning", "pursuit", "bicycle"],
  chomp: ["signed", "projection"],
  "eulerian-path": ["tiles", "bridges", "cells", "encoder", "cube"],
  "grid-search-heuristics": ["lowerBound", "route"],
  "harmonic-potential": ["circuit", "world", "walk"],
  "kalman-filter": ["chain", "slope"],
  opennav: ["voxels"],
  "orb-slam": [
    "adjustment",
    "parallax",
    "closeLoop",
    "depth",
    "threads",
    "essential",
  ],
  "particle-filter": ["wheel", "corridor"],
  "ros2-names": ["endpoints"],
  slam: ["matrix", "again"],
  "virtual-potential-fields": ["escape", "balance"],
}

it("keeps each navigation example next to its lesson and server-renders the source", () => {
  expect(Object.values(examples).flat().sort()).toEqual(
    [...navFigureIds, "encoder", "bridges"].sort()
  )
  for (const [slug, ids] of Object.entries(examples)) {
    const lesson = readFileSync(
      new URL(`../../../content/lessons/${slug}.mdx`, import.meta.url),
      "utf8"
    )
    for (const id of ids)
      expect(lesson).toContain(`<NavSourceFigure id="${id}" />`)
  }
  for (const id of navFigureIds) {
    const html = renderToStaticMarkup(<NavSourceFigure id={id} />)
    expect(html).toMatch(/<svg role="img" aria-label="[^"]*[가-힣]/)
    expect(html).toMatch(
      /<figcaption>.*수업용으로 다시 그린 그림.*href="https:.*#.+<\/figcaption>/s
    )
    expect(html).not.toMatch(/NaN|Infinity|undefined/)
  }
})

it("keeps the source and rights with the two local originals", () => {
  for (const [id, license] of [
    ["encoder", "Public domain"],
    ["bridges", "CC BY-SA 4.0"],
  ] as const) {
    const html = renderToStaticMarkup(<NavSourceFigure id={id} />)
    expect(html).toMatch(/<img[^>]*alt="[^"]*[가-힣]/)
    expect(html).not.toContain('src="https://')
    expect(html).toContain("commons.wikimedia.org/wiki/File:")
    expect(html).toContain(license)
  }
})

it("computes the radius and the normal component of the CHOMP cost gradient", () => {
  const { radius, distance } = pursuitTriangle(4, 2)
  expect(distance.toFixed(2)).toBe("4.47")
  expect(radius).toBe(5)
  expect(steeringAngle(2.79, radius).toFixed(1)).toBe("29.2")
  expect(Math.hypot(4, radius - 2)).toBe(radius)
  const { normal, along } = costProjection()
  expect(normal.toFixed(3)).toBe("0.342")
  expect(along).toBe(2 * normal)
  expect((normal * 4).toFixed(3)).toBe("1.367")
})

it("closes the Gray code tour and uses the Illinois edge costs before rounding", () => {
  expect(cube.map((p) => p.code)).toEqual([
    "000",
    "001",
    "011",
    "010",
    "110",
    "111",
    "101",
    "100",
  ])
  cube.forEach((p, i) => {
    const q = cube[(i + 1) % 8]!
    expect([...p.code].filter((bit, j) => bit !== q.code[j])).toHaveLength(1)
  })
  const { viaA, viaB, toGoal } = routesToC
  expect(viaA.toFixed(1)).toBe("8.8")
  expect((viaA + toGoal).toFixed(1)).toBe("20.0")
  expect(viaB).toBe(5)
  expect((viaB + toGoal).toFixed(2)).toBe("16.18")
})

it("recomputes the corrected fifth update and the five nine-pass results on p. 20", () => {
  const first = exitProbabilities(1)
  expect(first[1]!.slice(2, 4)).toEqual([0.546875, 0.6484375])
  expect(first[2]!.slice(1, 4)).toEqual([0.75, 0.1875, 0.046875])
  const nine = exitProbabilities(9)
  expect(nine[1]!.slice(2, 4).map((v) => v?.toFixed(3))).toEqual([
    "0.823",
    "0.787",
  ])
  expect(nine[2]!.slice(1, 4).map((v) => v?.toFixed(3))).toEqual([
    "0.876",
    "0.506",
    "0.323",
  ])
})

it("preserves radii ordering and the saddle when deforming the annulus", () => {
  for (let i = 0; i < 48; i++) {
    const t = (i * Math.PI) / 24
    expect(navHeight(1, t)).toBe(1)
    expect(navHeight(3, t)).toBe(1)
    expect(warpRadius(1, t, true)).toBeLessThan(warpRadius(2, t, true))
    expect(warpRadius(2, t, true)).toBeLessThan(warpRadius(3, t, true))
    expect(warpRadius(3, t, true)).toBe(3)
  }
  expect(navHeight(2, 0)).toBe(0)
  const saddle = navHeight(2, Math.PI)
  expect(saddle).toBe(0.8)
  expect(navHeight(2, Math.PI + 0.01)).toBeLessThan(saddle)
  expect(navHeight(2.01, Math.PI)).toBeGreaterThan(saddle)
  for (const level of [0.1, 0.28, 0.5, 0.7, 0.8, 0.9, 1]) {
    for (const star of [false, true]) {
      for (const coord of contour(level, star)
        .flat()
        .filter((_, j) => j % 9 === 0)) {
        const [x, y] = coord.split(",").map(Number)
        const t = Math.atan2(126 - y!, x! - 160)
        const rho = Math.hypot(x! - 160, y! - 126) / 40
        const k = star ? 0.2 * Math.sin(3 * t) : 0
        const r = (rho - 3 * k) / (1 - k)
        expect(navHeight(r, t)).toBeCloseTo(level, 3)
      }
    }
  }
})

it("retains the strict stereo threshold and propagates uncertainty to both hidden landmarks", () => {
  expect([2, 4, 4.8, 8].map(sampleDepth)).toEqual([
    { shift: 24, right: 336, near: true },
    { shift: 12, right: 348, near: true },
    { shift: 10, right: 350, near: false },
    { shift: 6, right: 354, near: false },
  ])
  expect(secondLook(0.25).map((r) => r.after)).toEqual([
    0.25, 0.1875, 0.4375, 0.4375,
  ])
})

it("checks how much each interpolant misses between identical training samples", () => {
  expect(fits[0]!.training).toBeCloseTo(2 / 9)
  expect(fits.slice(1).map((m) => m.training)).toEqual([0, 0])
  expect(fits[0]!.check).toBeCloseTo((2 / 3 - 0.25) ** 2)
  expect(fits[1]!.check).toBe(0)
  expect(fits[2]!.check).toBe(0.375 ** 2)
  expect(fits[2]!.predict(0.5)).toBe(0.625)
})

it("walks only between adjacent subcells after excluding the entire corner tile", () => {
  expect(new Set(visits.map(String)).size).toBe(12)
  visits.forEach(([x, y], i) => {
    const [u, v] = visits[(i + 1) % visits.length]!
    expect(Math.abs(x - u) + Math.abs(y - v)).toBe(1)
    expect(x < 2 || y >= 2).toBe(true)
  })
})

it("propagates one observation into both unobserved covariance entries", () => {
  const [before, after] = covarianceFrames
  expect(before![2]).toEqual([0.25, 0, 0.5])
  expect(after).toEqual([
    [0.25, 0.125, 0.125],
    [0.125, 0.1875, 0.0625],
    [0.125, 0.0625, 0.4375],
  ])
})
