import "@workspace/display/study.css"
import { useState, type ReactNode } from "react"
import { usePluginData } from "@docusaurus/useGlobalData"
import { LessonPreviews } from "@workspace/widgets/lesson-previews"
import type { PreviewIndex } from "@workspace/widgets/preview-index"
import {
  StyleRegistry,
  createStyleRegistry,
  useStyleRegistry,
} from "styled-jsx"

// The CSS of every <style jsx> block rendered on the server, as <style id="__jsx-...">
// elements after the page content, so the static HTML is styled before any
// JavaScript runs. The client renders nothing here: src/styled-jsx-client.ts moves
// these elements into <head> before React hydrates the page, and styled-jsx adopts
// them by their id instead of inserting the same CSS again.
function ServerStyles() {
  const registry = useStyleRegistry()
  if (typeof window !== "undefined" || !registry) return null
  return <>{registry.styles()}</>
}

/** Wraps the whole site (Docusaurus swizzle "wrap" of @theme/Root). */
export default function Root({ children }: { children: ReactNode }) {
  const previews = usePluginData("lesson-previews") as PreviewIndex
  // One registry per server render: the lazy initial state creates it only once.
  const [registry] = useState(() => createStyleRegistry())
  return (
    <StyleRegistry registry={registry}>
      {children}
      <LessonPreviews index={previews} />
      <ServerStyles />
    </StyleRegistry>
  )
}
