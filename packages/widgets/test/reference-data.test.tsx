import { readFileSync } from "node:fs"
import { evaluate } from "@mdx-js/mdx"
import { renderToStaticMarkup } from "react-dom/server"
import * as runtime from "react/jsx-runtime"
import matter from "gray-matter"
import remarkGfm from "remark-gfm"
import { expect, it } from "vitest"
import fk from "../../kinematics/fixtures/fk_planar_3r.json"
import {
  remarkLessonData,
  type ReferenceSeries,
} from "../src/remark-lesson-data"

// Compile the real Markdown. The ordinary table must still be available even
// without JavaScript, and unrelated tables must not grow new widgets.
async function reference(file: string) {
  const path = new URL(
    "../../../content/lessons/" + file + ".md",
    import.meta.url
  )
  const { content } = matter(readFileSync(path, "utf8"))
  const { default: Content } = await evaluate(content, {
    ...runtime,
    format: "md",
    remarkPlugins: [remarkGfm, remarkLessonData],
  })
  const found: ReferenceSeries[] = []
  function ReferenceData({ series }: { series: string }) {
    found.push(JSON.parse(series))
    return <div data-reference="" />
  }
  const html = renderToStaticMarkup(
    <Content
      components={{
        ReferenceData,
        GeoLiteLookup: () => <div data-geolite="" />,
      }}
    />
  )
  expect(html.includes("data-geolite=")).toBe(file === "intro")
  expect(html).toMatch(/<\/table>\s*<div data-reference=""/)
  expect(found).toHaveLength(1)
  const data = found[0]!
  for (let i = 1; i < data.rows.length; i++) {
    expect(data.rows[i]![0]).toBeGreaterThan(data.rows[i - 1]![0]!)
  }
  return data
}

it("matches all five intro orientations to Octave FKinSpace rotations", async () => {
  const { kind, rows } = await reference("intro")
  expect(kind).toBe("arm")
  expect(rows).toHaveLength(5)
  for (const row of rows) {
    const [a, phi, b, c] = row as [number, number, number, number]
    expect([b, c]).toEqual([75, -90])
    expect(phi).toBe(a + b + c)
    const pose = fk.cases.find(
      ({ thetaDeg: [x, y, z] }) => x === a && y === b && z === c
    )
    expect(pose).toBeDefined()
    const angle = Math.atan2(pose!.T[1]![0]!, pose!.T[0]![0]!)
    expect(phi).toBeCloseTo((angle * 180) / Math.PI, 10)
  }
})

it("counts the surveyed documents per source, not term occurrences", async () => {
  const data = await reference("glossary")
  expect(data.kind).toBe("survey")
  expect(data.labels).toEqual([
    "기사",
    "TF",
    "ttlab",
    "CV",
    "DLB",
    "Py",
    "pasus",
    "PPN",
    "JJ",
  ])
  expect(data.rows.map((row) => row[1])).toEqual([
    50, 69, 25, 101, 111, 524, 1, 7, 24,
  ])
  expect(data.details?.[5]).toContain("파이썬")
})

it("subtracts the web page from the printed page and skips ranges", async () => {
  const data = await reference("sources")
  expect(data.kind).toBe("pages")
  expect(data.rows).toHaveLength(19)
  expect(data.details).toHaveLength(19)
  expect(data.rows.find(([web]) => web === 60)).toEqual([60, 2, 62])
  expect(data.rows[data.details!.indexOf("식 (9.10)")]).toEqual([347, 9, 356])
  expect(data.rows.filter(([web]) => web === 365)).toEqual([[365, 6, 371]])
  expect(data.rows.some(([web]) => web === 326 || web === 438)).toBe(false)
})
