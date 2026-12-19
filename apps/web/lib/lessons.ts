import { readdir, readFile } from "node:fs/promises"
import path from "node:path"

import rehypeShiki from "@shikijs/rehype"
import { evaluate } from "@mdx-js/mdx"
import GithubSlugger from "github-slugger"
import matter from "gray-matter"
import type { MDXContent } from "mdx/types"
import * as runtime from "react/jsx-runtime"
import rehypeMathjax from "rehype-mathjax/svg"
import rehypeSlug from "rehype-slug"
import remarkDirective from "remark-directive"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import { buildPreviewIndex } from "@workspace/widgets/preview-index"
import { withLessonMath } from "@workspace/widgets/rehype-lesson-math"
import { remarkLessonCode } from "@workspace/widgets/remark-lesson-code"
import { remarkLessonData } from "@workspace/widgets/remark-lesson-data"
import { remarkLessonFigures } from "@workspace/widgets/remark-lesson-figures"

import { remarkCallouts } from "./remark-callouts"

/** Lessons are shared with apps/docs (Docusaurus); see content/lessons. */
const CONTENT_DIR = path.join(process.cwd(), "..", "..", "content", "lessons")

export function lessonPreviews() {
  return buildPreviewIndex(CONTENT_DIR)
}

export interface LessonMeta {
  /** URL segment under /lessons; the intro page uses "". */
  slug: string
  title: string
  description?: string
  position: number
  file: string
}

export interface TocItem {
  depth: 2 | 3
  text: string
  id: string
}

export async function listLessons(): Promise<LessonMeta[]> {
  const files = (await readdir(CONTENT_DIR)).filter((f) => /\.mdx?$/.test(f))
  const metas = await Promise.all(
    files.map(async (file) => {
      const source = await readFile(path.join(CONTENT_DIR, file), "utf8")
      const { data } = matter(source)
      const base = file.replace(/\.mdx?$/, "")
      return {
        slug: data.slug === "/" ? "" : base,
        title: typeof data.title === "string" ? data.title : base,
        description:
          typeof data.description === "string" ? data.description : undefined,
        position:
          typeof data.sidebar_position === "number"
            ? data.sidebar_position
            : 99,
        file,
      } satisfies LessonMeta
    })
  )
  return metas.sort((a, b) => a.position - b.position)
}

/** Headings in document order, slugged the same way rehype-slug does. */
function extractToc(markdown: string): TocItem[] {
  const slugger = new GithubSlugger()
  const toc: TocItem[] = []
  let inFence = false
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line)
    if (!m) continue
    const depth = m[1]!.length
    const text = m[2]!.replace(/\*\*|__|`/g, "")
    const id = slugger.slug(text)
    if (depth === 2 || depth === 3) toc.push({ depth, text, id })
  }
  return toc
}

export async function loadLesson(slug: string): Promise<{
  meta: LessonMeta
  Content: MDXContent
  toc: TocItem[]
} | null> {
  const meta = (await listLessons()).find((l) => l.slug === slug)
  if (!meta) return null
  const raw = await readFile(path.join(CONTENT_DIR, meta.file), "utf8")
  const { content } = matter(raw)
  const { default: Content } = await evaluate(content, {
    ...runtime,
    format: meta.file.endsWith(".mdx") ? "mdx" : "md",
    remarkPlugins: [
      remarkGfm,
      remarkMath,
      remarkDirective,
      remarkCallouts,
      remarkLessonFigures,
      remarkLessonCode,
      remarkLessonData,
    ],
    rehypePlugins: [
      rehypeSlug,
      () => withLessonMath(rehypeMathjax()),
      [rehypeShiki, { themes: { light: "github-light", dark: "github-dark" } }],
    ],
  })
  return { meta, Content, toc: extractToc(content) }
}
