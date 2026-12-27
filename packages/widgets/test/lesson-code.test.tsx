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
it("keeps Python source literal and closed without starting an interpreter on render", async () => {
  const { default: Content } = await evaluate(
    ['```python title="arm.py"', 'print(f"{x} < 4")', "```"].join("\n"),
    { ...runtime, remarkPlugins: [remarkLessonCode] }
  )
  const html = renderToStaticMarkup(<Content components={{ LessonCode }} />)
  expect(html).toContain('data-language="python"')
  expect(html).toContain("Python 코드")
  expect(html).toContain("arm.py")
  expect(html).toContain("print(f&quot;{x} &lt; 4&quot;)")
  expect(html).not.toMatch(
    /<details\b[^>]*\bopen\b|<button\b|cm-editor|pyodide\/|data-lesson-output/
  )
})

it("recognizes explicitly named languages and leaves unrelated fences alone", () => {
  const tree = parser.parse(
    [
      "octave",
      "scilab",
      "python",
      "text",
      'bash title="run.sh"',
      'bash title="run.py"',
    ]
      .map((lang) => "```" + lang + "\nsample\n```")
      .join("\n\n")
  )
  remarkLessonCode()(tree)
  expect(tree.children.map((node) => node.type)).toEqual([
    "mdxJsxFlowElement",
    "mdxJsxFlowElement",
    "mdxJsxFlowElement",
    "code",
    "code",
    "code",
  ])
})

it("preserves every script and its console output, including spaces and blank lines", () => {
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
    const expected: string[] = []
    visit(tree, "code", (node) => {
      if (node.lang === "text" && node.meta?.startsWith("output="))
        expected.push(node.value)
    })
    remarkLessonCode()(tree)
    const actual: string[] = []
    const languages: string[] = []
    const outputs: string[] = []
    visit(tree, "mdxJsxFlowElement", (node) => {
      if (node.name !== "LessonCode") return
      const attrs = Object.fromEntries(
        node.attributes.flatMap((attr) =>
          attr.type === "mdxJsxAttribute" && typeof attr.value === "string"
            ? [[attr.name, attr.value]]
            : []
        )
      )
      if (attrs.source === undefined)
        throw new Error("Missing source in " + file)
      if (attrs.output) {
        outputs.push(attrs.output)
        actual.push(attrs.source)
      } else if (attrs.language) {
        languages.push(attrs.language)
        if (attrs.language === "python") {
          expect(attrs.path, file).toBe(
            "content/lessons/code/" + file.replace(/\.mdx$/, ".py")
          )
        }
        if (attrs.path) examples.set(attrs.path, attrs.source)
      }
    })
    expect(actual, file).toEqual(expected)
    expect(
      languages.filter((name) => name === "python"),
      file
    ).toHaveLength(1)
    for (const language of ["octave", "scilab"]) {
      expect(
        outputs.filter((type) => type === language || type === "both"),
        file + " " + language
      ).toHaveLength(languages.filter((type) => type === language).length)
    }
  }
  const files = readdirSync(scripts).filter((file) =>
    /\.(m|sce|sci|py)$/.test(file)
  )
  for (const file of files) {
    const source = readFileSync(new URL(file, scripts), "utf8")
      .replaceAll("\r\n", "\n")
      .trimEnd()
    expect(examples.get("content/lessons/code/" + file), file).toEqual(source)
  }
  // Parses every lesson, which can take more than the usual 5 s on a busy computer.
}, 30_000)

it("keeps marked results visible before hydration with literal, aligned output", async () => {
  const lesson = [
    '```text output="octave"',
    "T =",
    "",
    "  1    0",
    "  0    1",
    "```",
    "",
    "```text output='scilab'",
    "x < 2 && {a}",
    "```",
    "",
    '```text output="both"',
    "  1.5e-11    21.4",
    "```",
  ].join("\n")
  const { default: Content } = await evaluate(lesson, {
    ...runtime,
    remarkPlugins: [remarkLessonCode],
  })
  const html = renderToStaticMarkup(<Content components={{ LessonCode }} />)
  expect(html).not.toMatch(/<details\b|<button\b|cm-editor/)
  expect(html.match(/<section\b/g)).toHaveLength(3)
  expect(html).toContain("GNU Octave 실행 결과")
  expect(html).toContain("Scilab 실행 결과")
  expect(html).toContain("GNU Octave · Scilab 실행 결과")
  expect(html).toContain("T =\n\n  1    0\n  0    1")
  expect(html).toContain("x &lt; 2 &amp;&amp; {a}")
  expect(html).toContain("  1.5e-11    21.4")
})

it("does not turn commands, pseudocode or unrelated text into results", () => {
  const tree = parser.parse(
    [
      'text title="Modern Robotics, Algorithm 10.1 A* search"',
      'bash output="octave"',
      'text output="other"',
      "text",
    ]
      .map((meta) => "```" + meta + "\nresult\n```")
      .join("\n\n")
  )
  remarkLessonCode()(tree)
  expect(tree.children.every((node) => node.type === "code")).toBe(true)
})

it("paints the source and result from the page palette before CodeMirror loads", () => {
  for (const html of [
    renderToStaticMarkup(
      <LessonCode language="octave" path="demo.m" source="disp(4)" />
    ),
    renderToStaticMarkup(<LessonCode output="octave" source="4" />),
  ]) {
    expect(html).toContain("var(--study-panel)")
    expect(html).toContain("var(--study-ink)")
    expect(html).not.toContain("cm-editor")
  }
})
