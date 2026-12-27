import { readdir, readFile } from "node:fs/promises"
import path from "node:path"

import rehypeShiki from "@shikijs/rehype"
import { evaluate } from "@mdx-js/mdx"
import matter from "gray-matter"
import type { MDXContent } from "mdx/types"
import * as runtime from "react/jsx-runtime"
import rehypeMathjax from "rehype-mathjax/svg"
import remarkDirective from "remark-directive"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import { buildPreviewIndex } from "@workspace/widgets/preview-index"
import { withLessonMath } from "@workspace/widgets/rehype-lesson-math"
import { remarkLessonCode } from "@workspace/widgets/remark-lesson-code"
import { remarkLessonData } from "@workspace/widgets/remark-lesson-data"
import {
  remarkLessonHeadings,
  rehypeLessonAliases,
  type TocItem,
} from "@workspace/widgets/remark-lesson-headings"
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

export type { TocItem } from "@workspace/widgets/remark-lesson-headings"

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

export async function loadLesson(slug: string): Promise<{
  meta: LessonMeta
  Content: MDXContent
  toc: TocItem[]
} | null> {
  const meta = (await listLessons()).find((l) => l.slug === slug)
  if (!meta) return null
  const raw = await readFile(path.join(CONTENT_DIR, meta.file), "utf8")
  const { content } = matter(raw)
  const toc: TocItem[] = []
  const { default: Content } = await evaluate(content, {
    ...runtime,
    format: meta.file.endsWith(".mdx") ? "mdx" : "md",
    remarkPlugins: [
      remarkGfm,
      remarkMath,
      remarkDirective,
      remarkCallouts,
      [remarkLessonHeadings, { toc }],
      remarkLessonFigures,
      remarkLessonCode,
      remarkLessonData,
    ],
    rehypePlugins: [
      rehypeLessonAliases,
      () => withLessonMath(rehypeMathjax()),
      [
        rehypeShiki,
        {
          // Emit semantic CSS variables so static snippets follow live brightness changes.
          theme: "github-light",
          colorReplacements: {
            "#fff": "var(--study-panel)",
            "#24292e": "var(--study-ink)",
            "#005cc5": "var(--study-blue)",
            "#032f62": "var(--study-cyan)",
            "#d73a49": "var(--study-red)",
            "#6f42c1": "var(--study-violet)",
            "#e36209": "var(--study-orange)",
            "#6a737d": "var(--study-muted)",
            "#22863a": "var(--study-green)",
          },
        },
      ],
    ],
  })
  return { meta, Content, toc }
}
