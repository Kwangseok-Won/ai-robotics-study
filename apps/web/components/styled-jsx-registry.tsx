"use client"

import { useServerInsertedHTML } from "next/navigation"
import { useState, type ReactNode } from "react"
import { StyleRegistry, createStyleRegistry } from "styled-jsx"

/**
 * Collects the CSS of every `<style jsx>` block during server rendering and
 * writes it into the HTML, so the static export carries the styles before any
 * JavaScript runs. Without it the App Router renders the `jsx-*` class names
 * but leaves the CSS to the browser bundle.
 * https://nextjs.org/docs/app/guides/css-in-js#styled-jsx
 */
export function StyledJsxRegistry({ children }: { children: ReactNode }) {
  // One registry per render: the lazy initial state creates it only once.
  const [registry] = useState(() => createStyleRegistry())

  useServerInsertedHTML(() => {
    const styles = registry.styles()
    registry.flush()
    return <>{styles}</>
  })

  return <StyleRegistry registry={registry}>{children}</StyleRegistry>
}
