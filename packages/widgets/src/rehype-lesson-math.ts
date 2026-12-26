import type { Element, Parents } from "hast"
import type rehypeMathjax from "rehype-mathjax/svg"
import { SKIP, visitParents } from "unist-util-visit-parents"

type Transform = ReturnType<typeof rehypeMathjax>
type Formula = {
  parent: Parents
  index: number
  tex: string
  interactive: boolean
  guide: boolean
}

// Only split lists at the top level: (x,y), T_{a,b} and \, are indivisible.
function symbolNames(tex: string) {
  const keys = new Set<string>()
  let depth = 0
  let start = 0
  for (let i = 0; i <= tex.length; i++) {
    const c = tex[i]
    if (c === "\\") i++
    else if (!c || (c === "," && depth === 0)) {
      const key = symbolKey(tex.slice(start, i))
      if (key) keys.add(key)
      start = i + 1
    } else if ("({[".includes(c)) depth++
    else if (")}]".includes(c)) depth--
  }
  return keys
}

function symbolKey(tex: string) {
  return tex
    .trim()
    .replace(/^\\\s+/, "")
    .replace(/\s+/g, " ")
}

function readingAfter(parent: Parents, index: number) {
  for (const node of parent.children.slice(index + 1)) {
    if (node.type === "text" && !node.value.trim()) continue
    if (node.type !== "element" || node.tagName !== "p") return
    const first = node.children[0]
    if (first?.type !== "element" || first.tagName !== "strong") return
    const label = first.children[0]
    if (label?.type === "text" && label.value === "식 읽기") return node
    return
  }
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
    const symbols = new Map<string, Element | null>()
    const rows = new Map<Element, number>()
    visitParents(tree, "element", (node, ancestors, index) => {
      if (node.properties.id) ids.add(node.properties.id)
      if (
        node.tagName === "tr" &&
        ancestors.some(
          (p) =>
            p.type === "element" && p.properties.dataMathGuide !== undefined
        ) &&
        node.children.some((c) => c.type === "element" && c.tagName === "td")
      )
        rows.set(node, rows.size)
      const parent = ancestors.at(-1)
      if (!parent || index === undefined) return
      const code = node.tagName === "pre" ? node.children[0] : node
      if (code?.type !== "element" || code.tagName !== "code") return
      const classes = code.properties.className
      if (!Array.isArray(classes) || !classes.includes("language-math")) return
      const text = code.children[0]
      if (text?.type !== "text") return
      const row = ancestors.find(
        (p): p is Element => p.type === "element" && rows.has(p)
      )
      if (
        row &&
        parent ===
          row.children.find((c) => c.type === "element" && c.tagName === "td")
      ) {
        for (const key of symbolNames(text.value)) {
          const current = symbols.get(key)
          // A reused name with conflicting meanings is unsafe to explain out of context.
          symbols.set(
            key,
            current === undefined || current === row ? row : null
          )
        }
      }
      formulas.push({
        parent,
        index,
        tex: text.value.replace(/\r?\n$/, ""),
        interactive: !ancestors.some(isControl),
        guide: !!row,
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
    for (const { parent, index, tex, interactive, guide } of formulas) {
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
        const reading = readingAfter(parent, index)
        if (reading) {
          let key = id + "-reading"
          while (ids.has(key)) key += "-note"
          reading.properties.id = key
          reading.properties.dataEquationReading = ""
          container.properties.ariaDescribedBy = [key]
        }
      } else if (interactive && !guide) {
        const row = symbols.get(symbolKey(tex))
        if (row) container.properties.dataSymbolRow = rows.get(row)
        // Observe only long expressions in prose. A short symbol needs no
        // alternate layout, and a table cell has its own column sizing.
        const width = String(svg.properties.width)
        if (width.endsWith("ex") && parseFloat(width) >= 20)
          container.properties.dataLongMath = ""
      }
    }
  }
}
