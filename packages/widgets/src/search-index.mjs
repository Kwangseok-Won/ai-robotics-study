// Build time only. Index the public lessons, never the rest of the checkout.
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { createLessonAnchors } from "./lesson-anchors.mjs"
import matter from "gray-matter"
import { fromMarkdown } from "mdast-util-from-markdown"
import { toString } from "mdast-util-to-string"

function plainText(node) {
  if (node.type === "code") return node.value
  if (node.type === "html") {
    // CommonMark groups the opening details tag with the question that follows.
    return node.value.match(/<summary>([^<]*)<\/summary>/)?.[1] ?? ""
  }
  if (["list", "listItem", "blockquote"].includes(node.type)) {
    return node.children.map(plainText).join(" ")
  }

  // Keep link labels, image descriptions and simple inline notation. Avoid
  // presenting a stripped-down TeX expression as a different equation.
  return toString(node, { includeHtml: false })
    .replace(/\*\*/g, "")
    .replace(/^:::\w*(?:\[(.*)\])?$/gm, "$1")
    .replace(/^\|[-: |]+\|$/gm, "")
    .replace(/^\||\|$| \| /gm, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/\$([^$\n]+)\$/g, (_, math) => {
      const label = math.replace(/\^\\circ/g, "°")
      return label.length > 60 || /[\\{}]/.test(label) ? "…" : label
    })
}

function pageSections(file, source) {
  const { data, content } = matter(source)
  const base = file.replace(/\.mdx?$/, "")
  const slug = data.slug === "/" ? "" : base
  const title = data.title ?? base
  const anchorFor = createLessonAnchors()
  let current = {
    depth: 1,
    heading: "",
    anchor: "",
    text: data.description ?? "",
  }
  const sections = [current]

  for (const node of fromMarkdown(content).children) {
    if (node.type !== "heading") {
      current.text += " " + plainText(node)
      continue
    }
    const heading = toString(node)
    const { id: anchor } = anchorFor(heading, node.depth)
    // Next.js assigns IDs to h1s but Docusaurus links to the top of the page.
    if (node.depth === 1) {
      if (heading !== title) current.text += " " + heading
    } else {
      current = { depth: node.depth, heading, anchor, text: "" }
      sections.push(current)
    }
  }
  return sections.map(({ depth, heading, anchor, text }, i) => {
    text = text
      .replace(/https?:\/\/\S+/gi, " ")
      .replace(/\s+/g, " ")
      .trim()
    // A heading can introduce a group of subsections without any prose.
    if (!text) {
      const labels = []
      for (const child of sections.slice(i + 1)) {
        if (child.depth <= depth) break
        if (child.depth === depth + 1) labels.push(child.heading)
      }
      text = labels.join(" · ")
    }
    return { slug, title, heading, anchor, text }
  })
}

export function buildSearchIndex(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .filter((file) => file.isFile() && /\.mdx?$/.test(file.name))
    .map((file) => file.name)
    .sort()
    .flatMap((file) =>
      pageSections(file, readFileSync(join(directory, file), "utf8"))
    )
}
