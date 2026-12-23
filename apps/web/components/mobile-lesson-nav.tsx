"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

import { LessonNav } from "@/components/lesson-nav"

/** Collapsible lesson list for screens without the sidebar (below `lg`). */
export function MobileLessonNav({
  lessons,
}: {
  lessons: { slug: string; title: string }[]
}) {
  const pathname = usePathname()
  const details = useRef<HTMLDetailsElement>(null)

  const close = () => {
    if (details.current) details.current.open = false
  }

  // The layout stays mounted across lessons, so close the list when the lesson changes.
  useEffect(close, [pathname])

  return (
    <details ref={details} className="mb-6 rounded-lg border lg:hidden">
      <summary className="cursor-pointer px-4 py-2.5 text-sm font-medium">
        수업 목록
      </summary>
      {/* Next.js scrolls to the new lesson before the effect above runs. Close the list at the
          tap, or the page ends up one list height below the title. */}
      <div
        className="border-t px-2 py-2"
        onClick={(event) => {
          if ((event.target as Element).closest("a")) close()
        }}
      >
        <LessonNav lessons={lessons} heading={false} className="static" />
      </div>
    </details>
  )
}
