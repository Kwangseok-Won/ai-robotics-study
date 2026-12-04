import Link from "next/link"

import { Badge } from "@workspace/ui/components/badge"

import { LessonNav } from "@/components/lesson-nav"
import { MobileLessonNav } from "@/components/mobile-lesson-nav"
import { listLessons } from "@/lib/lessons"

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
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4">
          <Link href="/lessons" className="font-semibold">
            AI 로보틱스 학습 노트
          </Link>
          <Badge variant="secondary" className="hidden sm:inline-flex">
            Next.js + shadcn/ui
          </Badge>
          <nav className="ml-auto flex items-center gap-4 text-sm text-muted-foreground">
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
