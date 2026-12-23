import type { Parents } from "hast"
import type rehypeMathjax from "rehype-mathjax/svg"
import { SKIP, visitParents } from "unist-util-visit-parents"

type Transform = ReturnType<typeof rehypeMathjax>
type Formula = {
  parent: Parents
  index: number
  tex: string
  interactive: boolean
}

function isControl(parent: Parents) {
  const name =
    parent.type === "element"
      ? parent.tagName
      : "name" in parent
        ? parent.name
        : null
  return name === "a" || name === "button" || name === "summary"
}

// MathJax replaces each inline code or display pre with one mjx-container.
// Keep its exact slot so a failed render cannot shift the remaining labels.
export function withLessonMath(render: Transform): Transform {
  return (tree, file) => {
    const formulas: Formula[] = []
    const ids = new Set<string>()
    visitParents(tree, "element", (node, ancestors, index) => {
      if (node.properties.id) ids.add(node.properties.id)
      const parent = ancestors.at(-1)
      if (!parent || index === undefined) return
      const code = node.tagName === "pre" ? node.children[0] : node
      if (code?.type !== "element" || code.tagName !== "code") return
      const classes = code.properties.className
      if (!Array.isArray(classes) || !classes.includes("language-math")) return
      const text = code.children[0]
      if (text?.type !== "text") return
      formulas.push({
        parent,
        index,
        tex: text.value.replace(/\r?\n$/, ""),
        interactive: !ancestors.some(isControl),
      })
      // MathJax puts a space before the digit, so that atan2(y, x) reads as the
      // arctangent of 2(y, x). As text, the name stays in one piece.
      text.value = text.value.replace(
        /\\operatorname\{([a-z]+\d+)\}/gi,
        "\\operatorname{\\text{$1}}"
      )
      return SKIP
    })

    render(tree, file)
    let sequence = 0
    for (const { parent, index, tex, interactive } of formulas) {
      const container = parent.children[index]
      if (
        container?.type !== "element" ||
        container.tagName !== "mjx-container"
      )
        continue
      const svg = container.children[0]
      if (svg?.type !== "element" || svg.tagName !== "svg") continue
      svg.properties.ariaLabel = tex
      // Reference the drawing with <use> so the preview shares its glyphs.
      const group = svg.children.find(
        (node) => node.type === "element" && node.tagName === "g"
      )
      if (group?.type !== "element") continue
      let id = "lesson-math-" + ++sequence
      while (ids.has(id)) id = "lesson-math-" + ++sequence
      group.properties.id = id
      if (interactive && container.properties.display === "true") {
        container.properties.tabIndex = 0
        container.properties.role = "button"
        container.properties.ariaHasPopup = "dialog"
      }
    }
  }
}
