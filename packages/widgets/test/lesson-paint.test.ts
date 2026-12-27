import { readFileSync, readdirSync } from "node:fs"
import { expect, it } from "vitest"
import { themeIllustration } from "../src/illustration-palette"
import { serverPalette } from "../src/scene-palette"

const src = new URL("../src/", import.meta.url)
const source = (path: string) => readFileSync(new URL(path, src), "utf8")
const diagrams = readdirSync(new URL("diagrams/", src))
  .filter((name) => name.endsWith(".svg"))
  .map((name) => "diagrams/" + name)
diagrams.push("reference-figures/wiki-polar.svg")

it.each(diagrams)(
  "repaints %s without changing labels, geometry or measured intensities",
  (file) => {
    const original = source(file)
    const palette = serverPalette()
    const colors = Object.fromEntries(
      Object.keys(palette).map((key) => [key, "#abcdef"])
    )
    const painted = themeIllustration(original, { ...palette, ...colors })
    const clean = (s: string) =>
      s.replace(
        / (?:stroke|fill|stop-color)="(?:#[0-9a-f]+|white|black)"/gi,
        ""
      )
    expect(clean(painted)).toBe(clean(original))
    expect(painted).toContain('fill="#abcdef"')
    const literals = (s: string) =>
      [
        ...s.matchAll(
          /\b(?:stroke|fill|stop-color)="(#[0-9a-f]+|white|black)"/gi
        ),
      ].map((m) => m[1])
    const remaining = literals(painted).filter((c) => c !== "#abcdef")
    // In the image processing lessons, 100 must still be exactly 100.
    const measurements = (c: string | undefined) =>
      /^#([0-9a-f]{2})\1\1$/i.test(c ?? "")
    expect(remaining).toEqual(
      /dl-(9-18|12-2)\.svg$/.test(file)
        ? literals(original).filter(measurements)
        : []
    )
  }
)

it("provides every study colour used by widgets and WebGL on both sites", () => {
  const css = source("../../display/src/study.css")
  const definitions = new Set(
    [...css.matchAll(/--study-([\w-]+):/g)].map((m) => m[1])
  )
  const used = new Set(
    Object.keys(serverPalette()).filter((name) => name !== "brightness")
  )
  for (const file of readdirSync(src).filter((name) =>
    /\.(tsx?|css)$/.test(name)
  )) {
    for (const match of source(file).matchAll(/var\(--study-([\w-]+)\)/g))
      used.add(match[1]!)
  }
  expect([...used].filter((name) => !definitions.has(name))).toEqual([])
  for (const shell of ["web/app/layout.tsx", "docs/src/theme/Root.tsx"]) {
    expect(source("../../../apps/" + shell)).toContain(
      "@workspace/display/study.css"
    )
  }
})

it("keeps textbook SVG colours and the site palette separate from diagram fragment IDs", () => {
  const fragment = '<svg><path fill="url(#195db2)" stroke="#195db2"/></svg>'
  const palette = { ...serverPalette(), blue: "#a9caff", ink: "#eee" }
  expect(themeIllustration(fragment, palette)).toBe(
    '<svg fill="#eee"><path fill="url(#195db2)" stroke="#a9caff"/></svg>'
  )
})
