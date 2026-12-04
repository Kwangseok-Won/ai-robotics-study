import type { Paragraph, Root, Text } from "mdast"
import type { ContainerDirective } from "mdast-util-directive"
import { visit } from "unist-util-visit"

/** Default titles for Docusaurus-style admonitions (:::note, :::tip, ...). */
const TITLES: Record<string, string> = {
  note: "참고",
  tip: "팁",
  info: "정보",
  warning: "주의",
  caution: "주의",
  danger: "위험",
}

/**
 * Render Docusaurus admonitions in Next.js so one MDX file works in both apps.
 * `:::info[Title]` becomes <aside class="callout callout-info"> with a title line.
 * Text and leaf directives that are not admonitions are turned back into text,
 * so strings such as "a:b" are never lost.
 */
export function remarkCallouts() {
  return (tree: Root) => {
    visit(tree, (node, index, parent) => {
      if (node.type === "containerDirective") {
        const directive = node as ContainerDirective
        const title = TITLES[directive.name]
        if (!title) return
        directive.data = {
          ...directive.data,
          hName: "aside",
          hProperties: { className: ["callout", `callout-${directive.name}`] },
        }
        const first = directive.children[0] as Paragraph | undefined
        if (first?.type === "paragraph" && first.data?.directiveLabel) {
          first.data = {
            ...first.data,
            hName: "p",
            hProperties: { className: ["callout-title"] },
          }
        } else {
          const label: Paragraph = {
            type: "paragraph",
            data: { hName: "p", hProperties: { className: ["callout-title"] } },
            children: [{ type: "text", value: title }],
          }
          directive.children.unshift(label)
        }
        return
      }
      if (
        (node.type === "textDirective" || node.type === "leafDirective") &&
        parent &&
        typeof index === "number"
      ) {
        const restored: Text = { type: "text", value: `:${node.name}` }
        parent.children.splice(index, 1, restored as never)
      }
    })
  }
}
