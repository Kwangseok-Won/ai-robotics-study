import type { Root } from "mdast"
import type { MdxJsxFlowElement } from "mdast-util-mdx-jsx"
import { visit } from "unist-util-visit"

/** Keep plain Markdown readable on GitHub. Both lesson compilers turn a
 * paragraph of marked images into the same captioned figures as MDX.
 * Adjacent panels can share a figure number (e.g. 6.1).
 */
export function remarkLessonFigures() {
  return (tree: Root) => {
    visit(tree, "paragraph", (node, index, parent) => {
      if (index === undefined || !parent) return
      const keys = new Set<string>()
      for (const child of node.children) {
        if (child.type === "text" && !child.value.trim()) continue
        if (
          child.type !== "image" ||
          !child.url.startsWith("../../packages/widgets/src/")
        )
          return
        const key = /^figure:([a-z0-9.()-]+)$/.exec(child.title ?? "")?.[1]
        if (!key) return
        keys.add(key)
      }
      if (!keys.size) return
      const block: MdxJsxFlowElement = {
        type: "mdxJsxFlowElement",
        name: "TextbookFigure",
        attributes: [
          {
            type: "mdxJsxAttribute",
            name: keys.size === 1 ? "number" : "collection",
            value: [...keys].join(" "),
          },
        ],
        children: [],
      }
      parent.children[index] = block
    })
  }
}
