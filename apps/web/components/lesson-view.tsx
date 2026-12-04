import { notFound } from "next/navigation"

import { mdxComponents } from "@/components/mdx-components"
import { Toc } from "@/components/toc"
import { loadLesson } from "@/lib/lessons"

export async function LessonView({ slug }: { slug: string }) {
  const lesson = await loadLesson(slug)
  if (!lesson) notFound()
  const { Content, toc } = lesson
  return (
    <div className="grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,1fr)_13rem]">
      <div className="min-w-0">
        {toc.length > 0 && (
          // Narrow screens have no TOC column; show the same list folded above the lesson.
          <details className="mb-6 rounded-lg border xl:hidden">
            <summary className="cursor-pointer px-4 py-2.5 text-sm font-medium">
              이 페이지의 목차
            </summary>
            <div className="border-t px-4 py-3">
              <Toc items={toc} heading={false} className="static" />
            </div>
          </details>
        )}
        <article className="lesson prose max-w-none prose-neutral dark:prose-invert">
          <Content components={mdxComponents} />
        </article>
      </div>
      <aside className="hidden xl:block">
        <Toc items={toc} />
      </aside>
    </div>
  )
}
