import { readdirSync, readFileSync } from "node:fs"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { ServoPlot } from "../src/mj-servo-plot"
import { MujocoLab } from "../src/mujoco-lab"

it("keeps the arm preview and the loaded servo traces on the same palette", () => {
  const arm = renderToStaticMarkup(<MujocoLab />)
  const plot = renderToStaticMarkup(
    <ServoPlot
      rows={[
        { time: 0, step: 0, angle: 4, ideal: 4, delta: 0, speed: 0 },
        { time: 1, step: 100, angle: 2, ideal: 1, delta: 1, speed: 2 },
      ]}
      step={1}
    />
  )
  for (const html of [arm, plot]) {
    expect(html).toContain('fill="var(--study-bg)"')
    expect(html).toContain('stroke="var(--study-grid)"')
    expect(html).toContain('fill="var(--study-muted)"')
    expect(html).toContain('fill="var(--study-blue)"')
    expect(html).toMatch(
      /<polyline[^>]*stroke="var\(--study-orange\)"[^>]*stroke-dasharray=/
    )
  }
})

it("keeps lazy MuJoCo diagrams free of fixed DOM and SVG paint", () => {
  const src = new URL("../src/", import.meta.url)
  const labs = readdirSync(src).filter(
    (name) =>
      /^(?:mj-|mujoco-|mjpc-sampling).*\.(?:tsx|css)$/.test(name) &&
      !name.endsWith("-scene.tsx") // WebGL materials use their own colour adapter.
  )
  expect(labs).toContain("mujoco-experiment.module.css")
  for (const name of labs) {
    const source = readFileSync(new URL(name, src), "utf8")
    expect(source, name).not.toMatch(
      /#[\da-f]{3,8}\b|\b(?:white|black)\b(?!-)|\b(?:rgba?|hsla?|oklch)\(|color-scheme:\s*(?:light|dark)\b/i
    )
  }
})
