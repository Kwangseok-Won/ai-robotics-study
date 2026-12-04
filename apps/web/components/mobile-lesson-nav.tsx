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

  // The layout stays mounted across lessons, so close the list after a link is followed.
  useEffect(() => {
    if (details.current) details.current.open = false
  }, [pathname])

  return (
    <details ref={details} className="mb-6 rounded-lg border lg:hidden">
      <summary className="cursor-pointer px-4 py-2.5 text-sm font-medium">
        수업 목록
      </summary>
      <div className="border-t px-2 py-2">
        <LessonNav lessons={lessons} heading={false} className="static" />
      </div>
    </details>
  )
}
