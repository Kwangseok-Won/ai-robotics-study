import { cn } from "@workspace/ui/lib/utils"

import type { TocItem } from "@/lib/lessons"

export function Toc({
  items,
  heading = true,
  className,
}: {
  items: TocItem[]
  heading?: boolean
  className?: string
}) {
  if (items.length === 0) return null
  return (
    <nav
      aria-label="이 페이지의 목차"
      className={cn("sticky top-22 text-sm", className)}
    >
      {heading && (
        <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground">
          이 페이지
        </p>
      )}
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item.id} className={item.depth === 3 ? "pl-3" : undefined}>
            <a
              href={`#${item.id}`}
              className="text-muted-foreground hover:text-foreground"
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
