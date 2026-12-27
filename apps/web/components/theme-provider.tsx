"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes"

import {
  THEME_STORAGE_KEY,
  THEME_MODES,
  THEME_NAMES,
  applyPalette,
  isThemeChoice,
  syncBrightnessAcrossTabs,
} from "@workspace/display"

function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      themes={THEME_NAMES}
      value={THEME_MODES}
      enableSystem
      disableTransitionOnChange
      // Shared with the Docusaurus site (packages/display).
      storageKey={THEME_STORAGE_KEY}
      {...props}
    >
      <ThemeHotkey />
      <BrightnessSync />
      {children}
    </NextThemesProvider>
  )
}

/** Follow brightness changes made in other tabs of either site. */
function BrightnessSync() {
  const { theme } = useTheme()
  React.useLayoutEffect(() => {
    if (isThemeChoice(theme)) applyPalette(theme)
  }, [theme])
  React.useEffect(() => syncBrightnessAcrossTabs(), [])
  return null
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

function ThemeHotkey() {
  const { resolvedTheme, setTheme } = useTheme()

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat) {
        return
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      if (event.key.toLowerCase() !== "d") {
        return
      }

      if (isTypingTarget(event.target)) {
        return
      }

      setTheme(resolvedTheme === "light" ? "dark" : "light")
    }

    window.addEventListener("keydown", onKeyDown)

    return () => {
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [resolvedTheme, setTheme])

  return null
}

export { ThemeProvider }
