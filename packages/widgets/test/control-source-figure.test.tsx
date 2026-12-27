import { readFileSync, readdirSync } from "node:fs"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import {
  ControlSourceFigure,
  type ControlFigureId,
} from "../src/control-source-figure"
import { controlExcerpts } from "../src/control-source-excerpts"
import {
  barProfile,
  lapSpeed,
  pendulumTrace,
  waterTemperature,
} from "../src/control-lesson-plots"
import { controlDrawings, gibbsAngle } from "../src/control-source-drawings"

const render = (id: ControlFigureId) =>
  renderToStaticMarkup(<ControlSourceFigure id={id} />)

it("keeps MDX figure references and the local inventory in sync", () => {
  const lessons = new URL("../../../content/lessons/", import.meta.url)
  const ids = readdirSync(lessons)
    .filter((name) => name.endsWith(".mdx"))
    .flatMap((name) =>
      [
        ...readFileSync(new URL(name, lessons), "utf8").matchAll(
          /<ControlSourceFigure\s+id="([^"]+)"/g
        ),
      ].map((m) => m[1])
    )
  expect([...new Set(ids)].sort()).toEqual(
    [...Object.keys(controlExcerpts), ...Object.keys(controlDrawings)].sort()
  )
})

it("renders the original PNGs with alt text, sizes, source pages and permissions", () => {
  const dir = new URL("../src/control-source-assets/", import.meta.url)
  const ids = Object.keys(controlExcerpts) as (keyof typeof controlExcerpts)[]
  expect(readdirSync(dir).sort()).toEqual(
    ids.map((id) => "control-source-" + id + ".png").sort()
  )
  for (const id of ids) {
    const { width, height, page, label, alt, source } = controlExcerpts[id]
    const bytes = readFileSync(new URL("control-source-" + id + ".png", dir))
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], id).toEqual([
      width,
      height,
    ])
    const html = render(id)
    expect(html).toContain('alt="' + alt + '"')
    expect(html).toContain(source.pdf + "#page=" + page)
    expect(html).toContain(label)
    expect(html).toContain("PNG로 확대")
    if (source.license) expect(html).toContain(source.license.href)
    else {
      expect(source.title).toContain("Cambridge University Press")
      expect(label).toContain(page - 18 + "쪽")
    }
  }
  expect(render("motor")).toContain("Modern_Robotics_Errata")
})

it("renders static, accessible SVGs with links to the cited pages", () => {
  for (const id of Object.keys(
    controlDrawings
  ) as (keyof typeof controlDrawings)[]) {
    const { alt, note, source } = controlDrawings[id]
    const html = render(id)
    expect(html).toContain('role="img" aria-label="' + alt + '"')
    expect(html).toContain(source.href)
    expect(html).toContain(note)
    expect(html).not.toMatch(/NaN|Infinity/)
  }
})

it("checks printed values against the lesson equations and paper tables", () => {
  expect(gibbsAngle(10, 0.05)).toBeCloseTo(65.39, 2)
  expect(gibbsAngle(50, 0.01)).toBeCloseTo(65.37, 2)
  for (const n of [10, 50]) {
    const t = 0.5 / n
    expect(gibbsAngle(n, t)).toBeGreaterThan(gibbsAngle(n, t - 0.0005))
    expect(gibbsAngle(n, t)).toBeGreaterThan(gibbsAngle(n, t + 0.0005))
  }
  const values = (id: ControlFigureId) =>
    render(id)
      .match(/<svg.*?<\/svg>/s)![0]
      .replace(/<[^>]*>/g, " ")
  expect(values("samplingCosts")).toMatch(
    /칸마다.*100.*100.*직전 값.*23.*46.*직선.*21.*37.*3차.*16.*27/
  )
  expect(values("thermal")).toMatch(/12\.4.*49\.4.*3\.4.*13\.4/)
  expect(values("projection")).toMatch(/-1\.3855.*-1\.7987/)
  expect(values("clipScores")).toMatch(/-0\.39.*0\.76.*0\.82.*0\.70/)
  expect(values("grasp")).toMatch(/0\.125점.*0\.25점.*1점/)
  expect(values("lane")).toMatch(/-0\.6.*-1\.5.*-0\.5.*0\.95.*0\.54.*0\.1/)
  expect(values("credit")).toContain("0 → " + 0.5 * 0.9 * 2)
  expect(values("backward")).toContain("P₀ = 5/3")
  expect(values("mix")).toMatch(/0\.355.*0\.627.*0\.018.*0\.000.*13\.3 N/)
  expect(render("surrogate")).toContain("304,42.04")
})

it("matches measurements, fixed boundary values and the sign of heat flow", () => {
  expect(waterTemperature(0)).toBe(95)
  expect(waterTemperature(3)).toBeCloseTo(80)
  expect(waterTemperature(47.82)).toBeCloseTo(23)
  for (const t of [0, 0.025, 1]) {
    expect(barProfile(0, t)).toBe(0)
    expect(barProfile(1, t)).toBeCloseTo(1)
  }
  expect(barProfile(0.25, 0.025)).toBeLessThan(barProfile(0.25, 0))
  expect(barProfile(0.75, 0.025)).toBeGreaterThan(barProfile(0.75, 0))
  expect(barProfile(0.25, 1)).toBeCloseTo(0.25)
})

it("compares speeds at the same angle, after the first complete turn", () => {
  const rest = pendulumTrace().at(-1)!
  expect(Math.hypot(...rest)).toBeLessThan(0.02)
  for (const speed of [0.5, 2, 3.5]) {
    const path = pendulumTrace(speed)
    expect(path.at(-2)![0]).toBeLessThan(2 * Math.PI)
    expect(path.at(-1)![0]).toBeCloseTo(2 * Math.PI)
  }
  expect(lapSpeed(0.5)).toBeGreaterThan(0.5)
  expect(lapSpeed(3.5)).toBeLessThan(3.5)
  expect(lapSpeed(0.5)).toBeLessThan(lapSpeed(3.5))
})
