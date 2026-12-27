import type { Element, Root as HtmlRoot } from "hast"
import type { Root } from "mdast"
import { toString } from "mdast-util-to-string"
import { visit } from "unist-util-visit"

import { createLessonAnchors, formerFragments } from "./lesson-anchors.mjs"

export interface TocItem {
  depth: 2 | 3
  text: string
  id: string
}

// Docusaurus reads hProperties.id before generating its own TOC. Next uses the
// same walk for both its narrow and wide TOCs, including inline Markdown.
export function remarkLessonHeadings(options?: { toc: TocItem[] }) {
  return (tree: Root) => {
    const anchorFor = createLessonAnchors()
    visit(tree, "heading", (node) => {
      const { depth } = node
      const text = toString(node)
      const { id, legacy } = anchorFor(text, depth)
      const data = (node.data ??= {})
      const properties = (data.hProperties ??= {})
      properties.id = id
      const old = [legacy, formerFragments.get(id)].filter(
        (name) => name && name !== id
      )
      if (old.length) properties.dataLegacyId = old.join(" ")
      if (depth === 2 || depth === 3) options?.toc.push({ depth, text, id })
    })
    // Point to the actual instructions, without fetching the engine on load.
    // Only top-level headings count: a solution can have its own subheadings.
    const title = tree.children.findIndex(
      (node) => node.type === "heading" && node.depth === 1
    )
    if (title < 0) return
    let section: unknown
    for (const node of tree.children.slice(title + 1)) {
      if (node.type === "heading") section = node.data?.hProperties?.id
      if (
        node.type === "mdxJsxFlowElement" &&
        (node.name === "MujocoExperiment" || node.name === "MujocoLab") &&
        typeof section === "string"
      ) {
        tree.children.splice(title + 1, 0, {
          type: "paragraph",
          data: { hProperties: { className: ["mj-shortcut"] } },
          children: [
            {
              type: "link",
              url: "#" + section,
              children: [{ type: "text", value: "MuJoCo 실습으로 이동" }],
            },
          ],
        })
        break
      }
    }
  }
}

// Keep old bookmarks working in static HTML, even before hydration. Insert
// aliases after TOC generation so they never enter the navigation or its text.
export function rehypeLessonAliases() {
  return (tree: HtmlRoot) => {
    visit(tree, "element", (node) => {
      const legacy = node.properties.dataLegacyId
      if (typeof legacy !== "string" || !/^h[1-6]$/.test(node.tagName)) return
      delete node.properties.dataLegacyId
      const anchors = legacy.split(" ").map((id): Element => ({
        type: "element",
        tagName: "span",
        properties: {
          id,
          className: ["legacy-anchor"],
          ariaHidden: "true",
        },
        children: [],
      }))
      node.children.unshift(...anchors)
    })
  }
}
