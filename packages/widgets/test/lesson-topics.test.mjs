import { readdirSync, readFileSync } from "node:fs"
import { expect, it } from "vitest"

it("lists every page once with a short topic preview on both sites", () => {
  const content = new URL("../../../content/", import.meta.url)
  const catalog = JSON.parse(
    readFileSync(new URL("lesson-topics.json", content), "utf8")
  )
  const pages = readdirSync(new URL("lessons/", content))
    .filter((f) => /\.mdx?$/.test(f))
    .map((f) => f.split(".")[0])
  const labels = catalog.map((g) => g.label)
  expect(new Set(labels).size).toBe(labels.length)
  const menu = catalog.flatMap(({ lessons }) => {
    const slugs = Object.keys(lessons)
    expect(slugs.length).toBeGreaterThan(0)
    for (const slug of slugs) {
      const topics = lessons[slug].split(" · ")
      expect(topics.length, slug).toBeGreaterThanOrEqual(2)
      for (const topic of topics) expect(topic.trim(), slug).not.toBe("")
    }
    return slugs
  })
  expect(menu.sort()).toEqual(pages.sort())
})
