// Build-time only. Both front ends use the same lesson slugs and citations.
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { createLessonAnchors } from "./lesson-anchors.mjs"
import matter from "gray-matter"
import type { Paragraph } from "mdast"
import { fromMarkdown } from "mdast-util-from-markdown"
import { toString } from "mdast-util-to-string"
import { visit } from "unist-util-visit"

export type PreviewIndex = {
  lessons: Record<string, { title: string; description: string }>
  sources: Record<string, { title: string; description?: string }>
}

// Use complete sentences. A table, formula or raw MDX fragment is unlikely
// to make sense as plain text in a small preview.
function excerpt(paragraph: Paragraph) {
  const text = toString(paragraph).replace(/\s+/g, " ").trim()
  let result = ""
  for (const sentence of text.split(/(?<=[.?!]) /, 2)) {
    if (
      /[|$<>]|https?:\/\//.test(sentence) ||
      result.length + sentence.length >= 160
    )
      break
    result += (result ? " " : "") + sentence
  }
  return result
}

function sourceNotes(markdown: string) {
  const sources: PreviewIndex["sources"] = {}
  visit(fromMarkdown(markdown), "link", (link, _, parent) => {
    if (!/^https?:\/\//i.test(link.url) || !URL.canParse(link.url)) return
    const url = new URL(link.url)
    const title = toString(link).trim()
    if (!title || url.username || url.password || sources[url.href]) return

    // Keep the full fragment, in particular #page=N for book references.
    // Only quote a paragraph if its text is about this one link.
    sources[url.href] = { title }
    if (
      parent?.type !== "paragraph" ||
      parent.children.some((child) => child.type === "link" && child !== link)
    )
      return
    const description = excerpt(parent)
    if (
      description.includes(title) &&
      description !== title &&
      /[가-힣]/.test(description)
    ) {
      sources[url.href] = { title, description }
    }
  })
  return sources
}

export function buildPreviewIndex(directory: string): PreviewIndex {
  const lessons: PreviewIndex["lessons"] = {}
  const pages = new Map<string, string>()
  const targets = new Set<string>()
  for (const file of readdirSync(directory)) {
    if (!/\.mdx?$/.test(file)) continue
    const { data, content } = matter(
      readFileSync(join(directory, file), "utf8")
    )
    const slug = data.slug === "/" ? "" : file.replace(/\.mdx?$/, "")
    lessons[slug] = {
      title: data.title ?? slug,
      description: data.description ?? "",
    }
    pages.set(slug, content)
    for (const [, page, hash] of content.matchAll(
      /\]\(\/lessons\/([^\s/?#()]*)\/?#([^\s)]+)/g
    )) {
      try {
        targets.add(page + "#" + decodeURIComponent(hash!))
      } catch {
        // A malformed escape can still fall back to the lesson description.
      }
    }
  }

  // Same-page TOC previews use the live DOM. Only ship excerpts for sections
  // explicitly linked from other pages.
  for (const [slug, content] of pages) {
    if (![...targets].some((key) => key.startsWith(slug + "#"))) continue
    const anchorFor = createLessonAnchors()
    const { children } = fromMarkdown(content)
    for (const [i, node] of children.entries()) {
      if (node.type !== "heading") continue
      const title = toString(node)
      const key = slug + "#" + anchorFor(title, node.depth).id
      if (!targets.has(key)) continue
      const next = children[i + 1]
      const summary = next?.type === "paragraph" && excerpt(next)
      lessons[key] = {
        title,
        description: summary || lessons[slug]!.description,
      }
    }
  }
  return { lessons, sources: sourceNotes(pages.get("sources") ?? "") }
}
