import { readdirSync, readFileSync } from "node:fs"
import { evaluate } from "@mdx-js/mdx"
import { fromMarkdown } from "mdast-util-from-markdown"
import { visit } from "unist-util-visit"
import * as runtime from "react/jsx-runtime"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { remarkLessonFigures } from "../src/remark-lesson-figures"
import { TextbookFigure } from "../src/textbook-figure"
import { figures, type FigureNumber } from "../src/textbook-figures"

const lessons = new URL("../../../content/lessons/", import.meta.url)

it("renders local panels with the edition, printed page and source link before hydration", () => {
  const html = renderToStaticMarkup(<TextbookFigure number="2.13" />)
  expect(html).toContain("2017년 5월 공개본 35쪽, 그림 2.13")
  expect(html).toContain("MR.pdf#page=53")
  expect(html).toContain("<cite>Modern Robotics</cite>")
  for (const [key, entry] of Object.entries(figures)) {
    expect(new URL(entry.href).protocol, key).toBe("https:")
    expect(entry.panels.length, key).toBeGreaterThan(0)
    for (const { image, width, height, alt } of entry.panels) {
      expect(typeof image === "string" ? image : image.src, key).toMatch(
        /\.webp$/
      )
      expect(Math.min(width, height), key).toBeGreaterThan(0)
      expect(alt, key).toMatch(/[가-힣]/)
    }
  }
})

it("groups marked Markdown images while preserving ordinary images and surrounding prose", async () => {
  const panel = (key: string, file: string) =>
    `![panel](../../packages/widgets/src/modern-robotics/figure-${file}.webp "figure:${key}")`
  const source = [
    panel("6.1", "6-1a"),
    panel("6.1", "6-1b"),
    panel("6.7", "6-7"),
    "",
    "![unmarked](example.webp)",
    "",
    "See " + panel("2.13", "2-13"),
  ].join("\n")
  const { default: Content } = await evaluate(source, {
    ...runtime,
    format: "md",
    remarkPlugins: [remarkLessonFigures],
  })
  const html = renderToStaticMarkup(<Content components={{ TextbookFigure }} />)
  expect(html.match(/<figure\b/g)).toHaveLength(2)
  expect(html.match(/<img\b/g)).toHaveLength(5)
  expect(html).toContain("220쪽, 그림 6.1")
  expect(html).toContain("228쪽, 그림 6.7")
  expect(html).toContain('alt="unmarked"')
  expect(html).toContain("See <img")
})

it("pairs numbered figure citations on each lesson page with local illustrations", () => {
  const used = new Set<string>()
  for (const file of readdirSync(lessons).filter((name) =>
    /\.mdx?$/.test(name)
  )) {
    const text = readFileSync(new URL(file, lessons), "utf8")
    const keys = new Set<string>()
    for (const match of text.matchAll(/<TextbookFigure\s+number="([^"]+)"/g))
      keys.add(match[1]!)
    if (file.endsWith(".md")) {
      const tree = fromMarkdown(text)
      visit(tree, "image", (node) => {
        if (!node.title?.startsWith("figure:")) return
        const key = node.title.slice("figure:".length)
        const entry = figures[key as FigureNumber]
        expect(entry, file + " " + key).toBeDefined()
        const path = node.url.replace("../../packages/widgets", "")
        const panel = entry.panels.find(({ image }) =>
          (typeof image === "string" ? image : image.src).endsWith(path)
        )
        expect(panel?.alt, file + " " + key).toEqual(node.alt)
      })
      remarkLessonFigures()(tree)
      visit(tree, "image", (node) =>
        expect(node.title?.startsWith("figure:"), file).not.toBe(true)
      )
      visit(tree, "mdxJsxFlowElement", (node) => {
        if (node.name !== "TextbookFigure") return
        const prop = node.attributes[0]
        if (prop?.type === "mdxJsxAttribute" && typeof prop.value === "string")
          for (const key of prop.value.split(" ")) keys.add(key)
      })
    }
    const cited = new Set<string>()
    for (const key of keys) {
      expect(Object.hasOwn(figures, key), `${file}: ${key}`).toBe(true)
      used.add(key)
      const label = figures[key as FigureNumber].label
      const number = /그림 (\d+(?:\.\d+)?)/.exec(label)?.[1]
      if (number) cited.add(number)
    }
    // Exclude counts such as "그림 11개". Panels can be presented separately.
    for (const [, number] of text.matchAll(
      /(?:그림|\bFig(?:ure)?\.?)\s+(\d+(?:\.\d+)?)(?![\d개])/gi
    )) {
      expect(cited.has(number!), `${file}: 그림 ${number}`).toBe(true)
    }
  }
  expect(used).toEqual(new Set(Object.keys(figures)))
})
