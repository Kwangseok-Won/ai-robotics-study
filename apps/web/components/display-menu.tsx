"use client"

import { SunMoon } from "lucide-react"
import { useTheme } from "next-themes"
import { DISPLAY_TEXT, isThemeChoice, isThemeName } from "@workspace/display"
import { DisplayControls } from "@workspace/display/controls"
import "@workspace/display/controls.css"
import { Button } from "@workspace/ui/components/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/ui/components/popover"
export function DisplayMenu() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={DISPLAY_TEXT.settings}
            title={DISPLAY_TEXT.settings}
          />
        }
      >
        <SunMoon aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="max-h-[var(--available-height)] w-[min(21rem,calc(100vw-1rem))] overflow-auto p-3.5"
      >
        <DisplayControls
          choice={isThemeChoice(theme) ? theme : "system"}
          active={isThemeName(resolvedTheme) ? resolvedTheme : "light"}
          onChoice={setTheme}
        />
      </PopoverContent>
    </Popover>
  )
}
