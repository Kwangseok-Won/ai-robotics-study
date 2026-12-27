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
    const link = html.match(/href="([^"]+)"/)![1]!
    const source = new URL(link.replaceAll("&amp;", "&"))
    expect(source.protocol).toBe("https:")
    expect(source.hash || source.searchParams.get("oldid")).toBeTruthy()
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

function curves(id: MathFigureId) {
  return [...render(id).matchAll(/<polyline points="([^"]+)"/g)].map((m) =>
    m[1]!.split(" ").map((p) => p.split(",").map(Number) as [number, number])
  )
}

it("shows the reachable circular path even when the straight shortcut is blocked", () => {
  const [arc, jointAngles] = curves("joint-path")
  const radius = (x: number, y: number) => Math.hypot(x - 194, y - 159) / 112
  for (const point of arc!) expect(radius(...point)).toBeCloseTo(1, 5)
  const [x0, y0] = arc![0]!,
    [x1, y1] = arc!.at(-1)!
  const midpoint = radius((x0 + x1) / 2, (y0 + y1) / 2)
  expect(midpoint).toBeCloseTo(0.5, 5)
  const limit = Math.sqrt(2 + 2 * Math.cos((150 * Math.PI) / 180))
  const disk = Number(
    render("joint-path").match(/<circle [^>]* r="([^"]+)"/)![1]
  )
  expect(disk / 112).toBeCloseTo(limit, 5)
  expect(midpoint).toBeLessThan(limit)
  const degrees = Math.PI / 180
  const second = (v: number) => 120 + (427 - v) / 3
  expect(second(jointAngles![60]![1])).toBeCloseTo(151.04, 2)
  // Project every inverse solution back to the straight segment.
  jointAngles!.forEach(([u, v], i) => {
    const q1 = (degrees * (u - 24)) / 1.6
    const q2 = degrees * second(v)
    const s = i / (jointAngles!.length - 1)
    expect(Math.cos(q1) + Math.cos(q1 + q2)).toBeCloseTo(
      ((1 - s) * x0 + s * x1 - 194) / 112,
      5
    )
    expect(Math.sin(q1) + Math.sin(q1 + q2)).toBeCloseTo(
      (159 - (1 - s) * y0 - s * y1) / 112,
      5
    )
  })
})

it("maps each sine sample to its reflection and reads back all three inverse values", () => {
  const [original, inverse] = curves("inverse-mirror")
  expect(inverse).toHaveLength(original!.length)
  original!.forEach(([x, y], index) => {
    const [u, v] = inverse![index]!
    expect((138 - y) / 50).toBeCloseTo(Math.sin((x - 150) / 50), 5)
    expect(u - 150).toBeCloseTo(138 - y, 4)
    expect(138 - v).toBeCloseTo(x - 150, 4)
  })
  const ranges = render("inverse-ranges")
  for (const t of [Math.asin(0.5), Math.acos(0.5), Math.atan(1)]) {
    expect(ranges).toContain(">" + Math.round((180 * t) / Math.PI) + "°<")
  }
  expect(render("tree-height")).toContain((10 / Math.sqrt(3)).toFixed(2) + " m")
})

it("keeps all signed projection angles and the two equivalent azimuths", () => {
  for (const x of [-3, 3]) {
    expect(render("direction-cosines")).toContain(
      ((Math.atan2(4, x) * 180) / Math.PI).toFixed(2) + "°"
    )
  }
  const angle = Math.atan2(-3, 1)
  expect(render("cylinder-angles")).toContain("−" + (-angle).toFixed(4))
  expect(render("cylinder-angles")).toContain(
    "+" + (angle + 2 * Math.PI).toFixed(4)
  )
  for (const z of [Math.sqrt(6), -Math.SQRT2]) {
    expect(render("sphere-heights")).toContain(
      Math.round((Math.atan2(Math.SQRT2, z) * 180) / Math.PI) + "°"
    )
  }
})

it("computes the projection distance and three moments from the worked examples", () => {
  const x = 87 / 83,
    y = -56 / 83
  const residual = Math.hypot(3 * x - y - 4, x + 2 * y, 2 * x + y - 1)
  expect(render("orthogonal-residual")).toContain(residual.toFixed(3))
  let torque = 0
  for (const [cm, kg] of [
    [10, 4],
    [30, 3],
    [42, 1],
  ] as const) {
    const force = kg * 9.8
    expect(render("shoulder-load")).toContain(cm + " cm")
    expect(render("shoulder-load")).toContain(force.toFixed(1) + " N")
    torque += (force * cm) / 100
  }
  expect(torque).toBeCloseTo(16.856, 5)
})

it("turns the last three links of the five-link arm one full revolution and 60 degrees", () => {
  const [initial, final] = curves("joint-sweep").slice(-2)
  expect(initial).toHaveLength(6)
  expect(initial!.slice(0, 3)).toEqual(final!.slice(0, 3))
  const turn = (420 * Math.PI) / 180
  const [x0, y0] = initial![2]!
  for (const i of [3, 4, 5]) {
    const [x, y] = initial![i]!,
      [u, v] = final![i]!
    expect(u - x0).toBeCloseTo(
      (x - x0) * Math.cos(turn) + (y - y0) * Math.sin(turn),
      3
    )
    expect(v - y0).toBeCloseTo(
      (y - y0) * Math.cos(turn) - (x - x0) * Math.sin(turn),
      3
    )
  }
})
