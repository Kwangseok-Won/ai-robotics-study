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
