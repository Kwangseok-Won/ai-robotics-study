import { readdirSync, readFileSync } from "node:fs"
import { createProcessor } from "@mdx-js/mdx"
import matter from "gray-matter"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import { visit } from "unist-util-visit"
import { expect, it } from "vitest"

const parser = createProcessor({ remarkPlugins: [remarkGfm, remarkMath] })
const lessons = new URL("../../../content/lessons/", import.meta.url)

// Text that still holds "**" or "$" after parsing shows these signs to the reader.
function leftovers(markdown: string) {
  const found: string[] = []
  visit(parser.parse(markdown), "text", (node) => {
    if (/\*\*|\$/.test(node.value)) found.push(node.value.trim())
  })
  return found
}

it("finds bold text that a Korean particle keeps open", () => {
  // CommonMark closes "**" after a sign such as ° or ) only before a space or a sign.
  expect(leftovers("**30°**를 누릅니다.")).toEqual(["**30°**를 누릅니다."])
  expect(leftovers("**선형화(linearization)**라고 합니다.")).toHaveLength(1)
  expect(leftovers("**30°** 버튼을 누릅니다. **30도**를 봅니다.")).toEqual([])
  expect(leftovers("**선형화**(linearization)라고 합니다.")).toEqual([])
  expect(leftovers("값은 $x$입니다. `**`는 코드입니다.")).toEqual([])
})

it.each(readdirSync(lessons).filter((name) => /\.mdx?$/.test(name)))(
  "leaves no Markdown signs in the text of %s",
  (file) => {
    const { content } = matter(readFileSync(new URL(file, lessons), "utf8"))
    expect(leftovers(content)).toEqual([])
  }
)
