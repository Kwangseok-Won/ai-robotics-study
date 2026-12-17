import type { Root } from "mdast"
import type { MdxJsxFlowElement } from "mdast-util-mdx-jsx"
import { visit } from "unist-util-visit"

/** Run before the sites' different highlighters. A plain text fence can
 * contain either Scilab source or output, so use the example's file extension.
 * Pass the code as a literal string, never as an MDX expression.
 */
export function remarkLessonCode() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (index === undefined || !parent) return
      const path =
        /(?:^|\s)title=(["'])([^"']+\.(?:m|sce|sci))\1(?:\s|$)/i.exec(
          node.meta ?? ""
        )?.[2]
      const language = path
        ? /\.m$/i.test(path)
          ? "octave"
          : "scilab"
        : node.lang?.toLowerCase()
      if (language !== "octave" && language !== "scilab") return
      const block: MdxJsxFlowElement = {
        type: "mdxJsxFlowElement",
        name: "LessonCode",
        attributes: [
          { type: "mdxJsxAttribute", name: "language", value: language },
          { type: "mdxJsxAttribute", name: "path", value: path ?? "" },
          { type: "mdxJsxAttribute", name: "source", value: node.value },
        ],
        children: [],
      }
      parent.children[index] = block
    })
  }
}
