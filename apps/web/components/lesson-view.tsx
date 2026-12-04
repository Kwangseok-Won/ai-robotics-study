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
      <article className="lesson prose max-w-none prose-neutral dark:prose-invert">
        <Content components={mdxComponents} />
      </article>
      <aside className="hidden xl:block">
        <Toc items={toc} />
      </aside>
    </div>
  )
}
