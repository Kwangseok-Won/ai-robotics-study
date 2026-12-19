"use client"

import { useEffect, type ComponentProps } from "react"

// One title per lesson, including client-side transitions. The browser can
// already navigate to the old span without JS. If the reader copies the URL
// after following an old bookmark, share its canonical heading instead.
export function LessonTitle(props: ComponentProps<"h1">) {
  useEffect(() => {
    function updateFragment() {
      if (!location.hash) return
      let hash: string
      try {
        hash = decodeURIComponent(location.hash.slice(1))
      } catch {
        return
      }
      const target = document.getElementById(hash)
      if (!target?.classList.contains("legacy-anchor")) return
      const id = target.parentElement?.id
      if (id) history.replaceState(history.state, "", "#" + id)
    }
    updateFragment()
    window.addEventListener("hashchange", updateFragment)
    return () => window.removeEventListener("hashchange", updateFragment)
  }, [props.id])

  return <h1 {...props} />
}
