"use client"

import { Monitor, Moon, Sun, SunMoon } from "lucide-react"
import { useTheme } from "next-themes"
import { useId } from "react"

import {
  BRIGHTNESS,
  BRIGHTNESS_LARGE_STEP,
  BRIGHTNESS_STEP,
  DISPLAY_TEXT,
  brightnessLabel,
  isThemeChoice,
  type ThemeChoice,
  type ThemeName,
} from "@workspace/display"
import { useBrightness } from "@workspace/display/react"
import { Button } from "@workspace/ui/components/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/ui/components/popover"
import { Slider } from "@workspace/ui/components/slider"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"

const CHOICES: { value: ThemeChoice; icon: typeof Sun }[] = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
]

/**
 * Header control: the theme (light, dark or the system's) and the brightness of
 * the theme in use. Both are stored for the Docusaurus site as well
 * (packages/display).
 */
export function DisplayMenu() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  const active: ThemeName = resolvedTheme === "dark" ? "dark" : "light"
  const range = BRIGHTNESS[active]
  const [brightness, setBrightness] = useBrightness(active)
  const themeLabelId = useId()
  const brightnessLabelId = useId()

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
      <PopoverContent align="end" className="w-72 gap-4 p-4">
        <div className="flex flex-col gap-2">
          <p
            id={themeLabelId}
            className="text-xs font-medium text-muted-foreground"
          >
            {DISPLAY_TEXT.theme}
          </p>
          <ToggleGroup
            aria-labelledby={themeLabelId}
            variant="outline"
            size="sm"
            className="w-full"
            value={[theme && isThemeChoice(theme) ? theme : "system"]}
            onValueChange={(value) => {
              // Pressing the chosen item again would leave nothing chosen.
              const [choice] = value
              if (isThemeChoice(choice)) setTheme(choice)
            }}
          >
            {CHOICES.map(({ value, icon: Icon }) => (
              <ToggleGroupItem key={value} value={value} className="flex-1">
                <Icon aria-hidden />
                {DISPLAY_TEXT.choices[value]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <p
              id={brightnessLabelId}
              className="text-xs font-medium text-muted-foreground"
            >
              {brightnessLabel(active)}
            </p>
            <span className="text-sm tabular-nums">{brightness}%</span>
          </div>
          <Slider
            aria-labelledby={brightnessLabelId}
            min={range.min}
            max={range.max}
            step={BRIGHTNESS_STEP}
            largeStep={BRIGHTNESS_LARGE_STEP}
            format={{ style: "unit", unit: "percent" }}
            value={[brightness]}
            onValueChange={(value) =>
              setBrightness(typeof value === "number" ? value : value[0]!)
            }
          />
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              {DISPLAY_TEXT.perTheme}
            </p>
            <Button
              variant="outline"
              size="sm"
              disabled={brightness === range.default}
              onClick={() => setBrightness(range.default)}
            >
              {DISPLAY_TEXT.reset}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
