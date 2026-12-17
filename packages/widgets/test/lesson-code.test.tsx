import { readdirSync, readFileSync } from "node:fs"
import { createProcessor, evaluate } from "@mdx-js/mdx"
import * as runtime from "react/jsx-runtime"
import { renderToStaticMarkup } from "react-dom/server"
import { visit } from "unist-util-visit"
import { expect, it } from "vitest"

import { LessonCode } from "../src/lesson-code"
import { remarkLessonCode } from "../src/remark-lesson-code"

it("renders independent closed samples with literal source and visible output", async () => {
  const lesson = [
    '```matlab title="demo.m"',
    'if x < 4; disp("{x}"); end',
    "```",
    "",
    "```text title='demo.sci'",
    "// %pi",
    "```",
    "",
    "```text",
    "result: 4",
    "```",
  ].join("\n")
  const { default: Content } = await evaluate(lesson, {
    ...runtime,
    remarkPlugins: [remarkLessonCode],
  })
  const html = renderToStaticMarkup(<Content components={{ LessonCode }} />)
  const samples = html.match(/<details\b[^>]*>[\s\S]*?<\/details>/g) ?? []
  expect(samples).toHaveLength(2)
  expect(html).not.toMatch(/<details\b[^>]*\bopen\b|<button\b|cm-editor/)
  expect(samples[0]).toContain("GNU Octave 코드")
  expect(samples[0]).toContain("demo.m")
  expect(samples[0]).toContain("if x &lt; 4; disp(&quot;{x}&quot;); end")
  expect(samples[1]).toContain("Scilab 코드")
  expect(samples[1]).toContain("demo.sci")
  expect(samples[1]).toContain("// %pi")
  expect(html.slice(html.lastIndexOf("</details>"))).toContain("result: 4")
})

const parser = createProcessor({ format: "md" })
it("recognizes explicitly named languages and leaves unrelated fences alone", () => {
  const tree = parser.parse(
    ["octave", "scilab", "text", 'bash title="run.sh"']
      .map((lang) => "```" + lang + "\nsample\n```")
      .join("\n\n")
  )
  remarkLessonCode()(tree)
  expect(tree.children.map((node) => node.type)).toEqual([
    "mdxJsxFlowElement",
    "mdxJsxFlowElement",
    "code",
    "code",
  ])
})

it("includes each lesson script in a disclosure and preserves its contents", () => {
  const lessons = new URL("../../../content/lessons/", import.meta.url)
  const scripts = new URL("code/", lessons)
  const examples = new Map<string, string>()
  for (const file of readdirSync(lessons).filter((name) =>
    /\.mdx?$/.test(name)
  )) {
    const content = readFileSync(new URL(file, lessons), "utf8")
    // Reference lists and the glossary contain no lesson scripts.
    if (!content.includes("content/lessons/code/")) continue
    const tree = parser.parse(content)
    remarkLessonCode()(tree)
    visit(tree, "mdxJsxFlowElement", (node) => {
      if (node.name !== "LessonCode") return
      const attrs = Object.fromEntries(
        node.attributes.flatMap((attr) =>
          attr.type === "mdxJsxAttribute" && typeof attr.value === "string"
            ? [[attr.name, attr.value]]
            : []
        )
      )
      if (attrs.path && attrs.source !== undefined) {
        examples.set(attrs.path, attrs.source)
      }
    })
  }
  const files = readdirSync(scripts).filter((file) =>
    /\.(m|sce|sci)$/.test(file)
  )
  for (const file of files) {
    const source = readFileSync(new URL(file, scripts), "utf8")
      .replaceAll("\r\n", "\n")
      .trimEnd()
    expect(examples.get("content/lessons/code/" + file), file).toEqual(source)
  }
})
