import type { Root } from "mdast"
import type { MdxJsxFlowElement } from "mdast-util-mdx-jsx"
import { visit } from "unist-util-visit"

/** Run before the sites' different highlighters. A plain text fence can
 * contain source, results or pseudocode. Only transform marked result blocks.
 * Pass the code as a literal string, never as an MDX expression.
 */
export function remarkLessonCode() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (index === undefined || !parent) return
      const output =
        node.lang === "text"
          ? /(?:^|\s)output=(["'])(octave|scilab|both)\1(?:\s|$)/.exec(
              node.meta ?? ""
            )?.[2]
          : undefined
      const title =
        /(?:^|\s)title=(["'])([^"']+\.(?:m|sce|sci|py))\1(?:\s|$)/i.exec(
          node.meta ?? ""
        )?.[2]
      // Never add a Run button to a command or pseudocode just because
      // the title references a .py file.
      const python = node.lang?.toLowerCase() === "python"
      const path =
        !python && title?.toLowerCase().endsWith(".py") ? undefined : title
      const language = python
        ? "python"
        : path
          ? /\.m$/i.test(path)
            ? "octave"
            : "scilab"
          : node.lang?.toLowerCase()
      if (
        !output &&
        language !== "octave" &&
        language !== "scilab" &&
        language !== "python"
      )
        return
      const attributes: MdxJsxFlowElement["attributes"] = [
        { type: "mdxJsxAttribute", name: "source", value: node.value },
      ]
      if (output) {
        attributes.push({
          type: "mdxJsxAttribute",
          name: "output",
          value: output,
        })
      } else {
        attributes.push(
          { type: "mdxJsxAttribute", name: "language", value: language },
          { type: "mdxJsxAttribute", name: "path", value: path ?? "" }
        )
      }
      const block: MdxJsxFlowElement = {
        type: "mdxJsxFlowElement",
        name: "LessonCode",
        attributes,
        children: [],
      }
      parent.children[index] = block
    })
  }
}
