import { readFileSync, readdirSync } from "node:fs"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import {
  probabilityCurves,
  correlation,
  gravityTorque,
  landmarkSigma,
} from "@workspace/kinematics/math-source-models"
import {
  MathSourceFigure,
  mathDrawings,
  type MathFigureId,
} from "../src/math-source-figure"
import { mathImages } from "../src/math-source-images"

const render = (id: MathFigureId) =>
  renderToStaticMarkup(<MathSourceFigure id={id} />)
it("renders every math figure used in a lesson and leaves no unused assets", () => {
  const lessons = new URL("../../../content/lessons/", import.meta.url)
  const ids = new Set(
    readdirSync(lessons)
      .filter((n) => n.endsWith(".mdx"))
      .flatMap((n) =>
        [
          ...readFileSync(new URL(n, lessons), "utf8").matchAll(
            /<MathSourceFigure\s+id="([^"]+)"/g
          ),
        ].map((m) => m[1])
      )
  )
  expect([...ids].sort()).toEqual(
    [...Object.keys(mathImages), ...Object.keys(mathDrawings)].sort()
  )
  const assets = new URL("../src/math-source-assets/", import.meta.url)
  const sources = readFileSync(
    new URL("../src/math-source-images.ts", import.meta.url),
    "utf8"
  )
  const files = [...sources.matchAll(/\.\/math-source-assets\/([^"]+)"/g)].map(
    (m) => m[1]
  )
  expect(files.sort()).toEqual(readdirSync(assets).sort())
})

it("includes full credit, license, useful alt text, size and a link to the local illustration", () => {
  for (const id of Object.keys(mathImages) as (keyof typeof mathImages)[]) {
    const html = render(id)
    const entry = mathImages[id]
    expect(html).toContain(entry.author)
    expect(html).toContain(entry.href)
    expect(html).toContain(entry.license.href)
    expect(html).toContain(entry.license.name)
    expect(html).toContain(entry.guide)
    expect(html).toContain('alt="' + entry.alt + '"')
    expect(html).toContain('width="' + entry.width + '"')
    expect(html).toContain('height="' + entry.height + '"')
    expect(html).toContain("원본 그림 확대")
    expect(html.includes("SVG를 PNG로")).toBe(entry.converted)
  }
})

it("renders accessible diagrams with local data and links to specific source pages", () => {
  for (const id of Object.keys(mathDrawings) as (keyof typeof mathDrawings)[]) {
    const html = render(id)
    expect(html).toContain('role="img"')
    expect(html).toContain("aria-label=")
    expect(html).toContain("수업용으로 다시 그린 그림")
    expect(html).toMatch(/href="https:\/\/[^"]+#(?:page=|pf|two-dimensions)/)
    expect(html).not.toMatch(/NaN|Infinity|undefined/)
  }
})

it("applies the four kernel entries in order at all six positions without padding", () => {
  expect(Array.from({ length: 6 }, (_, i) => correlation(i).sum)).toEqual([
    "aw + bx + ey + fz",
    "bw + cx + fy + gz",
    "cw + dx + gy + hz",
    "ew + fx + iy + jz",
    "fw + gx + jy + kz",
    "gw + hx + ky + lz",
  ])
  const html = render("correlation")
  expect(html.match(/<button[^>]*aria-pressed=/g)).toHaveLength(6)
  expect(html).toContain("aw + bx + ey + fz")
})

it("checks the normal peak and inflections and the logistic midpoint and symmetry", () => {
  const { gaussian, sigmoid } = probabilityCurves
  expect(gaussian(0)).toBeCloseTo(0.39894228, 8)
  for (const x of [-1, 1]) expect(gaussian(x)).toBeCloseTo(0.24197072, 8)
  expect(sigmoid(2)).toBeCloseTo(0.880797, 6)
  expect(sigmoid(2) + sigmoid(-2)).toBeCloseTo(1)
  expect(sigmoid(0)).toBe(0.5)
})

it("keeps the weight fixed as the signed moment arm reverses", () => {
  expect(gravityTorque(60).x).toBeCloseTo(0.25)
  expect(gravityTorque(60).torque).toBeCloseTo(7.35)
  expect(gravityTorque(90).torque).toBeCloseTo(0)
  expect(gravityTorque(120).torque).toBeCloseTo(-7.35)
  expect(render("elbow")).toContain("-7.35")
  expect(Math.hypot(4, -7, -4)).toBeCloseTo(9)
  expect(render("cable")).toContain("√65")
})

it("matches sequential updates to the joint covariance of robot and landmark", () => {
  let rr = 0.5,
    ra = 0,
    aa = 0.25
  for (let n = 0; n <= 10; n++) {
    expect(landmarkSigma(n)).toBeCloseTo(Math.sqrt(aa), 10)
    const r = ra - rr,
      a = aa - ra,
      s = a - r + 0.25
    rr -= (r * r) / s
    aa -= (a * a) / s
    ra -= (a * r) / s
  }
  expect(landmarkSigma(10)).toBeCloseTo(0.411527, 6)
})

it("sums the signed area of the illustrated parallelogram and the six exterior pieces", () => {
  const html = render("area")
  const match = html.match(/points="([0-9, ]+)"/)
  const points = match![1]!.split(" ").map((p) => p.split(",").map(Number))
  const a = points[1]!,
    b = points[3]!
  const area = (a[0]! * b[1]! - a[1]! * b[0]!) / 64 ** 2
  expect(area).toBe(5)
  expect(area + 2 * (1.5 + 1 + 1)).toBe(12)
})
