import { readdirSync, readFileSync } from "node:fs"
import { createProcessor } from "@mdx-js/mdx"
import matter from "gray-matter"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import { visit } from "unist-util-visit"
import { expect, it } from "vitest"

const lessons = new URL("../../../content/lessons/", import.meta.url)
const parser = createProcessor({ remarkPlugins: [remarkGfm, remarkMath] })
const catalog: { label: string; lessons: Record<string, string> }[] =
  JSON.parse(readFileSync(new URL("../lesson-topics.json", lessons), "utf8"))
const primers = Object.keys(
  catalog.find((group) => group.label === "기초 개념")!.lessons
)

// search-index.test checks that every fragment exists. Here the links must be
// useful in context. A list of related readings, a symbol table or a code
// example alone must not count as an explanation in the body of the lesson.
function readLinks(file: string) {
  const { content } = matter(readFileSync(new URL(file, lessons), "utf8"))
  const tree = parser.parse(content)
  const articleEnd = content.search(
    /^## (?:이어서 |참고 자료|관련 수업|확인 문제)/m
  )
  const urls: string[] = []
  visit(tree, "link", ({ url }) => {
    urls.push(url)
  })
  const links = new Set<string>()
  visit(tree, "paragraph", (p) => {
    if (articleEnd >= 0 && (p.position?.start.offset ?? 0) >= articleEnd) return
    visit(p, "link", (link) => {
      const match = /^\/lessons\/([a-z0-9-]+)#([a-z0-9-]+)$/.exec(link.url)
      if (!match || !primers.includes(match[1]!) || file === match[1] + ".mdx")
        return
      if (
        /^(?:math-guide|quiz|spatial|python|gnu-octave-scilab)$/.test(match[2]!)
      )
        return
      links.add(match[1] + "#" + match[2])
    })
  })
  return { file, links, urls }
}
const allPages = readdirSync(lessons)
  .filter((file) => /\.mdx?$/.test(file))
  .map(readLinks)
const pages = allPages.filter(({ file }) => file.endsWith(".mdx"))
it.each(pages)("explains prerequisites inline in $file", ({ links }) => {
  expect(links.size).toBeGreaterThan(0)
})
it.each(primers)("reaches %s from an applied lesson", (primer) => {
  expect(
    pages.some(
      ({ file, links }) =>
        !primers.includes(file.slice(0, -4)) &&
        [...links].some((target) => target.startsWith(primer + "#"))
    )
  ).toBe(true)
})

// Each row records the equations and physical models inspected by hand.
// Require the specific introductory sections at their point of use.
it("keeps the audited differential-equation explanations in lesson prose", () => {
  const audit = readFileSync(
    new URL("../../tools/lessons/concepts/differential-equations.md", lessons),
    "utf8"
  )
  const reviewed = new Set<string>()
  for (const line of audit.split("\n")) {
    const slug = line.match(/^\|\s*\[([\w-]+)\]/)?.[1]
    if (!slug) continue
    const page = pages.find(({ file }) => file === slug + ".mdx")
    expect(page, slug).toBeDefined()
    reviewed.add(slug)
    if (!/\|\s*(본문|실습|추가)\s*\|/.test(line)) continue
    const anchors = line.match(/#[a-z0-9-]+/g) ?? []
    expect(anchors.length, slug).toBeGreaterThan(0)
    for (const anchor of anchors) {
      expect(page!.links, slug).toContain("differential-equations" + anchor)
    }
  }
  expect(reviewed).toEqual(new Set(pages.map(({ file }) => file.slice(0, -4))))
})

// A page can discuss a transform without naming it (for example the origin of
// a laser scan). Preserve the links chosen during the manual review and make
// additions to the curriculum visible in the same checklist.
it("keeps the homogeneous transform audit aligned with every lesson and guide", () => {
  const audit = readFileSync(
    new URL("../../tools/lessons/concepts/homogeneous-transforms.md", lessons),
    "utf8"
  )
  const reviewed = new Set<string>()
  const primer = "/lessons/homogeneous-transforms"
  const applications = new Set<string>()
  const fromPrimer = new Set<string>()
  for (const line of audit.split("\n")) {
    const file = line.match(
      /^\|\s*\[[\w-]+\]\(\.\.\/\.\.\/\.\.\/content\/lessons\/([\w-]+\.mdx?)\)/
    )?.[1]
    if (!file) continue
    expect(reviewed.has(file), file).toBe(false)
    reviewed.add(file)
    const columns = line.split("|").map((column) => column.trim())
    if (columns[2] === "추가") applications.add(file)
    const page = allPages.find((candidate) => candidate.file === file)
    expect(page, file).toBeDefined()
    const actual: string[] = []
    for (const url of page!.urls) {
      if (file === "homogeneous-transforms.mdx") {
        const target = url.match(/^\/lessons\/([\w-]+)#[\w-]+$/)?.[1]
        if (target) fromPrimer.add(target + ".mdx")
      }
      if (url === primer || url.startsWith(primer + "#")) {
        const anchor = url.slice(primer.length)
        expect(anchor, file).toMatch(/^#[a-z0-9-]+$/)
        actual.push(anchor)
      }
    }
    expect(actual.length, file).toBe(Number(columns[4]))
    expect(new Set(actual), file).toEqual(
      new Set(columns[5]?.match(/#[a-z0-9-]+/g) ?? [])
    )
    if (["본문", "추가", "안내"].includes(columns[2]!)) {
      expect(actual.length, file).toBeGreaterThan(0)
    }
  }
  expect(reviewed).toEqual(new Set(allPages.map(({ file }) => file)))
  for (const file of applications) expect(fromPrimer).toContain(file)
})

// Read the destination list from the audit's summary table, then compare
// the reviewed links with the parsed document links for each page.
it("preserves the applied frame and dynamics links at their points of use", () => {
  const audit = readFileSync(
    new URL("../../tools/lessons/concepts/applied-frames.md", lessons),
    "utf8"
  )
  const targets = new Set(
    [
      ...audit
        .split("\n## ")[0]!
        .matchAll(/content\/lessons\/([\w-]+)\.mdx\)/g),
    ].map((match) => match[1]!)
  )
  expect([...targets].sort()).toEqual([
    "adjoint",
    "denavit-hartenberg",
    "engineering-dynamics",
    "hand-eye-calibration",
    "newton-euler",
    "projective-transforms",
    "rotating-frames",
    "tf-frames",
  ])
  const reviewed = new Set<string>()
  for (const line of audit.split("\n")) {
    const file = line.match(
      /^\|\s*\[[\w-]+\]\(\.\.\/\.\.\/\.\.\/content\/lessons\/([\w-]+\.mdx?)\)/
    )?.[1]
    if (!file) continue
    expect(reviewed.has(file), file).toBe(false)
    reviewed.add(file)
    const page = allPages.find((candidate) => candidate.file === file)
    expect(page, file).toBeDefined()
    const actual: string[] = []
    for (const url of page!.urls) {
      const link = url.match(/^\/lessons\/([\w-]+)\/?(?:#([\w-]+))?$/)
      if (!link || !targets.has(link[1]!)) continue
      expect(link[2], file + " " + url).toBeTruthy()
      actual.push(link[1] + "#" + link[2])
    }
    const columns = line.split("|")
    expect(actual.length, file).toBe(Number(columns[3]))
    expect(new Set(actual), file).toEqual(
      new Set(columns[4]?.match(/[\w-]+#[\w-]+/g) ?? [])
    )
  }
  expect(reviewed).toEqual(new Set(allPages.map(({ file }) => file)))
})
