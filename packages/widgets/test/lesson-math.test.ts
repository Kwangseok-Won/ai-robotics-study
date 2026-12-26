import { readdirSync, readFileSync } from "node:fs"
import { evaluate } from "@mdx-js/mdx"
import * as runtime from "react/jsx-runtime"
import { renderToStaticMarkup } from "react-dom/server"
import rehypeMathjax from "rehype-mathjax/svg"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import { expect, it } from "vitest"

import { withLessonMath } from "../src/rehype-lesson-math"
import { lineRanges } from "../src/math-lines"
import { remarkLessonData } from "../src/remark-lesson-data"

// Use one unit per typeset atom so each test puts the right edge at a
// predictable position, independent of the platform's fonts.
function lines(input: string, width: number) {
  const tokens = Array.from(input, (operator, i) => ({
    operator,
    left: i,
    right: i + 1,
  }))
  return lineRanges(tokens, width).map(([start, end]) =>
    input.slice(start, end)
  )
}

it("keeps a short equation on one line and prefers relations over sums", () => {
  expect(lines("a=b+c=d", 7)).toEqual(["a=b+c=d"])
  expect(lines("a=b+c=d", 6)).toEqual(["a=b+c", "=d"])
  expect(lines("a+b+c+d", 4)).toEqual(["a+b", "+c+d"])
})

it("breaks between expressions, keeping tuples and unary minus together", () => {
  expect(lines("a=(x,y),b=−2", 8)).toEqual(["a=(x,y),", "b=−2"])
  expect(lines("a=−(x+y)", 4)).toEqual(["a", "=−(x+y)"])
  expect(lines("[A,B]", 2)).toEqual(["[A,B]"])
})

it("keeps a reading next to every display equation, including worked answers", () => {
  const directory = new URL("../../../content/lessons/", import.meta.url)
  for (const file of readdirSync(directory).filter((name) =>
    /\.mdx?$/.test(name)
  )) {
    const text = readFileSync(new URL(file, directory), "utf8").replace(
      /\r\n/g,
      "\n"
    )
    const delimiters = text.match(/^\s*\$\$[ \t]*$/gm) ?? []
    const notes = [
      ...text.matchAll(
        /^([ \t]*)\$\$\n[\s\S]*?^\1\$\$\n\n\1\*\*식 읽기\*\* ([^\n]+)/gm
      ),
    ]
    expect(notes.length * 2, file).toBe(delimiters.length)
    for (const [, , note] of notes) expect(note, file).toMatch(/[가-힣]/)
  }
})

async function lesson(text: string, render = rehypeMathjax()) {
  const { default: Content } = await evaluate(text, {
    ...runtime,
    remarkPlugins: [remarkGfm, remarkMath, remarkLessonData],
    rehypePlugins: [() => withLessonMath(render)],
  })
  return renderToStaticMarkup(runtime.jsx(Content, {}))
}

it.each([
  "이 수업에서의 뜻",
  "이 수업에서의 뜻과 예",
  "이 수업에서의 뜻과 단위",
])(
  "marks only the lesson legend for reuse in the equation dialog (%s)",
  async (header) => {
    const html = await lesson(
      [
        "| 기호 | " + header + " |",
        "| --- | --- |",
        "| $x_k$ | $k$번째 오차입니다. |",
        "",
        "| 기호 | TeX |",
        "| --- | --- |",
        "| $x$ | x |",
      ].join("\n")
    )
    expect(html.match(/<table[^>]*>/g)).toEqual([
      '<table data-math-guide="">',
      "<table>",
    ])
    expect(html).toContain('aria-label="x_k"')
    expect(html).toContain('aria-label="k"')
  }
)

it("only marks long inline math in prose for responsive layout", async () => {
  const long = "$T(1,1)=20+1+2=23$"
  const html = await lesson(
    ["$x$", long, "[" + long + "](https://example.org)"].join(" ")
  )
  expect(html.match(/data-long-math/g)).toHaveLength(1)
})

it("keeps TeX on the outer SVG and assigns a unique drawing to each formula", async () => {
  const html = await lesson(
    [
      "$x < y$ and $x < y$ beside `$code$`.",
      "$$\nT_{sb} =\nR \\tag{4.10}\n$$",
      "```math\n\\theta_1\n```",
    ].join("\n\n")
  )
  const labels = html.matchAll(
    /<mjx-container [^>]*><svg [^>]*aria-label="([^"]*)"/g
  )
  expect(Array.from(labels, (match) => match[1])).toEqual([
    "x &lt; y",
    "x &lt; y",
    "T_{sb} =\nR \\tag{4.10}",
    "\\theta_1",
  ])
  expect(html).toContain("<code>$code$</code>")
  expect(html.match(/id="lesson-math-\d+"/g)).toEqual(
    [1, 2, 3, 4].map((n) => 'id="lesson-math-' + n + '"')
  )
  expect(html.match(/<g [^>]*id="lesson-math-/g)).toHaveLength(4)
  const blocks = html.match(/<mjx-container [^>]*display="true"[^>]*>/g)
  expect(blocks).toHaveLength(2)
  for (const block of blocks ?? []) {
    expect(block).toMatch(/tabindex="0"/i)
    expect(block).toContain('role="button"')
    expect(block).toContain('aria-haspopup="dialog"')
  }
  expect(html).toContain("<style>")
})

it("keeps the digit of atan2 next to its letters and copies the TeX unchanged", async () => {
  const html = await lesson("$\\operatorname{atan2}(y,x)$")
  expect(html).toContain('aria-label="\\operatorname{atan2}(y,x)"')
  // One text node holds the whole name. Separate nodes get a thin space between them.
  expect(html).toContain('data-mml-node="mtext"')
  expect(html).not.toContain('data-mml-node="mn"')
})

it("avoids extra tab stops in inline math and inside interactive elements", async () => {
  const html = await lesson(
    [
      "$x$",
      '<a href="/">\n\n$$\ny\n$$\n\n</a>',
      "<button>\n\n$$\nz\n$$\n\n</button>",
      "<summary>\n\n$$\nw\n$$\n\n</summary>",
    ].join("\n\n")
  )
  expect(html.match(/aria-label="/g)).toHaveLength(4)
  expect(html).not.toMatch(/tabindex=|aria-haspopup=|role="button"/i)
})

it("does not put the preceding failed formula's label on the next SVG", async () => {
  const html = await lesson(
    "$x$ $\\frac{1}$ $y$",
    rehypeMathjax({
      tex: {
        formatError() {
          throw new Error("Invalid fraction")
        },
      },
    })
  )
  expect(html).toContain('class="mathjax-error"')
  expect(html.match(/aria-label="[^"]*"/g)).toEqual([
    'aria-label="x"',
    'aria-label="y"',
  ])
})

it("links the displayed equation to its authored note and previews only unambiguous inline symbols", async () => {
  const html = await lesson(
    [
      "$$\nQ-P=d\n$$",
      "**식 읽기** 두 위치의 차이가 $d$입니다.",
      "$P$와 $Q$, $P_1$, $x$, $y$, $u$, $z$ 및 [$d$](https://example.org).",
      "| 기호 | 이 수업에서의 뜻 |\n| --- | --- |\n| $P,\\ Q, d$ | 위치와 변위 |\n| $(x,y),u$ | 좌표와 방향 |\n| $z$ | 높이 |\n| $z$ | 관측 |",
    ].join("\n\n")
  )
  expect(html).toContain('aria-describedby="lesson-math-1-reading"')
  expect(html).toMatch(
    /<p [^>]*id="lesson-math-1-reading"[^>]*data-equation-reading=""/
  )
  expect(html.match(/data-symbol-row="\d+"/g)).toEqual([
    'data-symbol-row="0"',
    'data-symbol-row="0"',
    'data-symbol-row="0"',
    'data-symbol-row="1"',
  ])
  expect(html.match(/tabindex="0"/gi)).toHaveLength(1)
})
