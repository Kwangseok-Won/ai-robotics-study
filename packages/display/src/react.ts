import { useCallback, useSyncExternalStore } from "react"

import {
  BRIGHTNESS,
  readBrightness,
  subscribeBrightness,
  writeBrightness,
  type ThemeName,
} from "./index"

/**
 * The stored brightness of a theme and a setter that stores and applies a new value.
 * Every control on the page, and in other tabs of either site, stays in step.
 * The server render and hydration use the default value.
 */
export function useBrightness(
  theme: ThemeName
): [value: number, setValue: (percent: number) => void] {
  const value = useSyncExternalStore(
    subscribeBrightness,
    () => readBrightness(theme),
    () => BRIGHTNESS[theme].default
  )
  const setValue = useCallback(
    (percent: number) => {
      writeBrightness(theme, percent)
    },
    [theme]
  )
  return [value, setValue]
}
