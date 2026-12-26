"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

import { cn } from "@workspace/ui/lib/utils"
import catalog from "../../../content/lesson-topics.json"

export function LessonNav({
  lessons,
  heading = true,
  className,
}: {
  lessons: { slug: string; title: string }[]
  heading?: boolean
  className?: string
}) {
  const pathname = usePathname().replace(/(.)\/$/, "$1")
  const current = pathname.replace(/^\/lessons\/?/, "") || "intro"
  const titles = new Map(
    lessons.map(({ slug, title }) => [slug || "intro", title])
  )
  const menu = useRef<HTMLElement>(null)

  // Scroll only the desktop sidebar, never the article or a #fragment target.
  useEffect(() => {
    const panel = menu.current
    const link = panel?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!panel || !link || panel.scrollHeight <= panel.clientHeight) return
    const { top, bottom } = panel.getBoundingClientRect()
    const rect = link.getBoundingClientRect()
    if (rect.top < top || rect.bottom > bottom) {
      panel.scrollTop += rect.top - top - panel.clientHeight / 2
    }
  }, [pathname])

  return (
    <nav
      ref={menu}
      aria-label="수업 목록"
      className={cn(
        "text-sm break-keep",
        heading &&
          "sticky top-22 max-h-[calc(100dvh-6.5rem)] overflow-y-auto overscroll-contain pr-2",
        className
      )}
    >
      {heading && (
        <p className="mb-2 px-2 text-xs font-semibold tracking-wide text-muted-foreground">
          수업 목록
        </p>
      )}
      {catalog.map(({ label, lessons: group }) => {
        const activeGroup = Object.hasOwn(group, current)
        const links = (
          <ul className={cn("space-y-1", label && "ml-2 border-l pl-1")}>
            {Object.entries(group).map(([slug, topics]) => (
              <li key={slug}>
                <Link
                  href={slug === "intro" ? "/lessons" : `/lessons/${slug}`}
                  aria-current={slug === current ? "page" : undefined}
                  className={cn(
                    "block rounded-md px-2 py-2 hover:bg-muted focus-visible:outline-offset-[-2px]",
                    slug === current && "bg-muted font-medium text-foreground"
                  )}
                >
                  {titles.get(slug)}
                  <span className="mt-1 block text-xs leading-relaxed font-normal text-muted-foreground">
                    {topics}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )
        if (!label) return <div key={label}>{links}</div>
        return (
          <details
            key={`${label}-${activeGroup}`}
            open={activeGroup || (current === "intro" && label === "기초 개념")}
          >
            <summary className="cursor-pointer rounded-md px-2 py-3 font-semibold hover:bg-muted">
              {label}
            </summary>
            {links}
          </details>
        )
      })}
    </nav>
  )
}
