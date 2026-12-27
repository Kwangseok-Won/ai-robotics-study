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
function inlineConcepts(file: string) {
  const { content } = matter(readFileSync(new URL(file, lessons), "utf8"))
  const tree = parser.parse(
    content.split(/^## (?:이어서 |참고 자료|관련 수업|확인 문제)/m)[0]!
  )
  const links = new Set<string>()
  visit(tree, "paragraph", (p) => {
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
  return links
}
const pages = readdirSync(lessons)
  .filter((file) => file.endsWith(".mdx"))
  .map((file) => ({ file, links: inlineConcepts(file) }))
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
