import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  BRIGHTNESS,
  BRIGHTNESS_EVENT,
  THEME_NAMES,
  THEME_STORAGE_KEY,
  applyBrightness,
  brightnessLabel,
  brightnessToCss,
  clampBrightness,
  parseBrightness,
  readBrightness,
  readThemeChoice,
  subscribeBrightness,
  syncBrightnessAcrossTabs,
  writeBrightness,
  writeThemeChoice,
} from "../src/index"
import { FakeStyle, installFakeBrowser, type FakeBrowser } from "./fake-browser"

describe("brightness ranges", () => {
  it("keeps 100 % as the default of both themes", () => {
    expect(BRIGHTNESS.light).toMatchObject({ min: 70, max: 100, default: 100 })
    expect(BRIGHTNESS.dark).toMatchObject({ min: 60, max: 140, default: 100 })
  })

  it("uses keys and custom properties of its own for each theme", () => {
    expect(BRIGHTNESS.light.storageKey).toBe(
      "ai-robotics-study:brightness:light"
    )
    expect(BRIGHTNESS.dark.storageKey).toBe("ai-robotics-study:brightness:dark")
    expect(BRIGHTNESS.light.cssVariable).toBe("--brightness-light")
    expect(BRIGHTNESS.dark.cssVariable).toBe("--brightness-dark")
    expect(THEME_STORAGE_KEY).toBe("ai-robotics-study:theme")
  })

  it("labels the slider with the theme", () => {
    expect(brightnessLabel("light")).toBe("라이트 테마 밝기")
    expect(brightnessLabel("dark")).toBe("다크 테마 밝기")
  })
})

describe("clampBrightness and parseBrightness", () => {
  it("rounds to a whole percent inside the range", () => {
    expect(clampBrightness("light", 84.5)).toBe(85)
    expect(clampBrightness("light", 50)).toBe(70)
    expect(clampBrightness("light", 120)).toBe(100)
    expect(clampBrightness("dark", 59.4)).toBe(60)
    expect(clampBrightness("dark", 200)).toBe(140)
    expect(clampBrightness("dark", Number.NaN)).toBe(100)
    expect(clampBrightness("dark", Number.POSITIVE_INFINITY)).toBe(100)
  })

  it("reads a stored value and falls back to the default", () => {
    expect(parseBrightness("light", null)).toBe(100)
    expect(parseBrightness("light", undefined)).toBe(100)
    expect(parseBrightness("light", "")).toBe(100)
    expect(parseBrightness("light", "  ")).toBe(100)
    expect(parseBrightness("light", "abc")).toBe(100)
    expect(parseBrightness("light", "85")).toBe(85)
    expect(parseBrightness("light", " 85 ")).toBe(85)
    expect(parseBrightness("light", "10")).toBe(70)
    expect(parseBrightness("dark", "135.6")).toBe(136)
    expect(parseBrightness("dark", "1e3")).toBe(140)
  })

  it("writes every percent of both ranges as a short decimal", () => {
    for (const theme of THEME_NAMES) {
      const { min, max } = BRIGHTNESS[theme]
      for (let p = min; p <= max; p++) {
        const css = brightnessToCss(p)
        expect(css).toMatch(/^\d(\.\d{1,2})?$/)
        expect(Number(css) * 100).toBeCloseTo(p, 10)
      }
    }
    expect(brightnessToCss(100)).toBe("1")
    expect(brightnessToCss(85)).toBe("0.85")
    expect(brightnessToCss(140)).toBe("1.4")
  })
})

describe("in the browser", () => {
  let browser: FakeBrowser

  beforeEach(() => {
    browser = installFakeBrowser()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("stores, applies and announces a new value", () => {
    const onChange = vi.fn()
    browser.window.addEventListener(BRIGHTNESS_EVENT, onChange)

    expect(writeBrightness("light", 84.6)).toBe(85)
    expect(browser.storage.getItem(BRIGHTNESS.light.storageKey)).toBe("85")
    expect(browser.style.getPropertyValue("--brightness-light")).toBe("0.85")
    expect(readBrightness("light")).toBe(85)
    expect(onChange).toHaveBeenCalledTimes(1)

    // Each theme keeps its own value.
    writeBrightness("dark", 130)
    expect(readBrightness("dark")).toBe(130)
    expect(readBrightness("light")).toBe(85)
    expect(browser.style.getPropertyValue("--brightness-dark")).toBe("1.3")
  })

  it("forgets the value and the property at the default", () => {
    writeBrightness("dark", 70)
    writeBrightness("dark", 100)
    expect(browser.storage.getItem(BRIGHTNESS.dark.storageKey)).toBeNull()
    expect(browser.style.properties.has("--brightness-dark")).toBe(false)
    expect(readBrightness("dark")).toBe(100)
  })

  it("clamps what it stores", () => {
    expect(writeBrightness("light", 20)).toBe(70)
    expect(browser.storage.getItem(BRIGHTNESS.light.storageKey)).toBe("70")
    expect(writeBrightness("dark", 999)).toBe(140)
    expect(browser.storage.getItem(BRIGHTNESS.dark.storageKey)).toBe("140")
  })

  it("still changes the page when storage is blocked", () => {
    Object.defineProperty(browser.window, "localStorage", {
      get() {
        throw new Error("SecurityError")
      },
    })
    expect(readBrightness("light")).toBe(100)
    expect(writeBrightness("light", 80)).toBe(80)
    expect(browser.style.getPropertyValue("--brightness-light")).toBe("0.8")
  })

  it("applies a value to any element", () => {
    const style = new FakeStyle()
    const element = { style } as unknown as HTMLElement
    applyBrightness("dark", 60, element)
    expect(style.getPropertyValue("--brightness-dark")).toBe("0.6")
    applyBrightness("dark", 100, element)
    expect(style.properties.size).toBe(0)
  })

  it("notifies subscribers of changes in this tab and in other tabs", () => {
    const onChange = vi.fn()
    const stop = subscribeBrightness(onChange)

    writeBrightness("light", 90)
    browser.writeFromOtherTab(BRIGHTNESS.dark.storageKey, "120")
    browser.writeFromOtherTab(null, null)
    expect(onChange).toHaveBeenCalledTimes(3)

    browser.writeFromOtherTab("unrelated", "1")
    browser.writeFromOtherTab(THEME_STORAGE_KEY, "dark")
    expect(onChange).toHaveBeenCalledTimes(3)

    stop()
    writeBrightness("light", 80)
    expect(onChange).toHaveBeenCalledTimes(3)
  })

  it("copies values set in another tab to <html>", () => {
    const stop = syncBrightnessAcrossTabs()
    browser.writeFromOtherTab(BRIGHTNESS.dark.storageKey, "75")
    expect(browser.style.getPropertyValue("--brightness-dark")).toBe("0.75")
    browser.writeFromOtherTab(BRIGHTNESS.dark.storageKey, null)
    expect(browser.style.properties.has("--brightness-dark")).toBe(false)
    stop()
  })

  it("reads and writes the shared theme choice", () => {
    expect(readThemeChoice()).toBeNull()
    writeThemeChoice("dark")
    expect(browser.storage.getItem(THEME_STORAGE_KEY)).toBe("dark")
    expect(readThemeChoice()).toBe("dark")
    writeThemeChoice("system")
    expect(readThemeChoice()).toBe("system")
    browser.storage.setItem(THEME_STORAGE_KEY, "blue")
    expect(readThemeChoice()).toBeNull()
  })
})
