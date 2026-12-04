"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@workspace/ui/lib/utils"

export function LessonNav({
  lessons,
}: {
  lessons: { slug: string; title: string }[]
}) {
  const pathname = usePathname()
  return (
    <nav aria-label="수업 목록" className="sticky top-22">
      <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground">
        수업
      </p>
      <ul className="space-y-1 text-sm">
        {lessons.map((l) => {
          const href = l.slug ? `/lessons/${l.slug}` : "/lessons"
          const active = pathname === href
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block rounded-md px-2 py-1.5 hover:bg-muted",
                  active && "bg-muted font-medium text-foreground"
                )}
              >
                {l.title}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
