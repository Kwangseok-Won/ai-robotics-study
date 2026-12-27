import { readdirSync, readFileSync } from "node:fs"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { robotFigureIds, RobotSourceFigure } from "../src/robot-source-figure"

it("anchors every robotics reconstruction in the lessons", () => {
  const lessons = new URL("../../../content/lessons/", import.meta.url)
  const ids = new Set<string>()
  for (const name of readdirSync(lessons).filter((name) =>
    name.endsWith(".mdx")
  )) {
    const text = readFileSync(new URL(name, lessons), "utf8")
    for (const [, id] of text.matchAll(/<RobotSourceFigure\s+id="([^"]+)"/g))
      ids.add(id!)
  }
  expect(ids).toEqual(new Set(robotFigureIds))
})
it.each(robotFigureIds)(
  "renders %s with an accessible SVG, citation, and reading note before hydration",
  (id) => {
    const html = renderToStaticMarkup(<RobotSourceFigure id={id} />)
    expect(html).toMatch(/<svg [^>]*role="img"[^>]*aria-label="[^"]+"/)
    expect(html).toMatch(
      /<figcaption[^>]*>.*다시 그린 그림.*<a [^>]*href="https:.*<\/a>.{15,}<\/figcaption>/s
    )
    expect(html).not.toMatch(/NaN|Infinity|undefined/)
  }
)
it("compares all five projected radii at 60 degrees and the half-angle intercept", () => {
  const curves = renderToStaticMarkup(<RobotSourceFigure id="curves" />)
  for (const r of [
    Math.sqrt(3),
    2 / Math.sqrt(3),
    Math.PI / 3,
    1,
    Math.sqrt(3) / 2,
  ])
    expect(curves).toContain(r.toFixed(3))
  const half = renderToStaticMarkup(<RobotSourceFigure id="half" />)
  expect(half).toContain("0.577")
  expect(half).toContain('type="range"')
})
it("plots gyro drift, alternating accelerometer readings and the recursive 3:1 blend", () => {
  const html = renderToStaticMarkup(<RobotSourceFigure id="drift" />)
  const series = Array.from(
    html.matchAll(/<path d="M35 122 L([^"]+)"/g),
    (match) =>
      match[1]!.split(" L").map((pair) => {
        // Invert the displayed axis scales (21 units/second and 14 units/degree).
        const [x, y] = pair.split(" ").map(Number)
        return [(x! - 35) / 21, (122 - y!) / 14]
      })
  )
  expect(series).toHaveLength(3)
  let angle = 0
  for (let t = 1; t <= 12; t++) {
    const reading = t % 2 ? 2 : -2
    angle = (3 * (angle + 0.5) + reading) / 4
    expect(series[0]![t - 1]).toEqual([t, t * 0.5])
    expect(series[1]![t - 1]).toEqual([t, reading])
    expect(series[2]![t - 1]![1]).toBeCloseTo(angle, 5)
  }
})
