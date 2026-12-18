import Link from "next/link"

import { LessonSearch } from "@workspace/widgets/lesson-search"
import { LessonPreviews } from "@workspace/widgets/lesson-previews"
import { Badge } from "@workspace/ui/components/badge"

import { DisplayMenu } from "@/components/display-menu"
import { LessonNav } from "@/components/lesson-nav"
import { MobileLessonNav } from "@/components/mobile-lesson-nav"
import { lessonPreviews, listLessons } from "@/lib/lessons"

import "./lesson.css"

// Set by the GitHub Pages build, which serves Docusaurus next to this site.
const docusaurusUrl = process.env.DOCUSAURUS_URL

export default async function LessonsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const lessons = (await listLessons()).map(({ slug, title }) => ({
    slug,
    title,
  }))
  return (
    <div className="min-h-svh">
      <LessonPreviews index={lessonPreviews()} />
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex min-h-14 max-w-7xl items-center gap-1 px-3 sm:gap-3 sm:px-4">
          <Link
            href="/lessons"
            className="text-sm font-semibold text-balance break-keep sm:text-base"
          >
            AI 로보틱스 학습 노트
          </Link>
          <Badge variant="secondary" className="hidden sm:inline-flex">
            Next.js + shadcn/ui
          </Badge>
          <div className="ml-auto">
            <LessonSearch
              baseUrl={`${process.env.BASE_PATH ?? ""}/`}
              remote={process.env.LESSON_SEARCH_BACKEND === "opensearch"}
            />
          </div>
          <nav className="flex items-center gap-2 text-xs whitespace-nowrap text-muted-foreground sm:gap-4 sm:text-sm">
            {docusaurusUrl && (
              <a className="hover:text-foreground" href={docusaurusUrl}>
                Docusaurus 판
              </a>
            )}
            <a
              className="hover:text-foreground"
              href="https://github.com/Kwangseok-Won/ai-robotics-study"
            >
              GitHub
            </a>
          </nav>
          <DisplayMenu />
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <aside className="hidden py-8 lg:block">
          <LessonNav lessons={lessons} />
        </aside>
        <main className="min-w-0 py-8">
          <MobileLessonNav lessons={lessons} />
          {children}
        </main>
      </div>
    </div>
  )
}
