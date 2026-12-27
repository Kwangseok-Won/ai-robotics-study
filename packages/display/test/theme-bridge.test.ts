import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  THEME_STORAGE_KEY,
  bridgeThemeChoice,
  type ThemeStorageSlot,
} from "../src/index"
import {
  installFakeBrowser,
  storageEvent,
  type FakeBrowser,
} from "./fake-browser"

const DOCUSAURUS_KEY = "theme-abc"

/**
 * createStorageSlot of @docusaurus/theme-common 3.10: set() and del() fire a storage
 * event in this tab, unless the value is unchanged; listen() filters by key.
 */
function docusaurusSlot(browser: FakeBrowser): ThemeStorageSlot {
  const { storage, window } = browser
  const notify = (oldValue: string | null, newValue: string | null) => {
    if (oldValue === newValue) return
    window.dispatchEvent(
      storageEvent(DOCUSAURUS_KEY, oldValue, newValue, storage)
    )
  }
  return {
    get: () => storage.getItem(DOCUSAURUS_KEY),
    set(value) {
      const oldValue = storage.getItem(DOCUSAURUS_KEY)
      storage.setItem(DOCUSAURUS_KEY, value)
      notify(oldValue, value)
    },
    del() {
      const oldValue = storage.getItem(DOCUSAURUS_KEY)
      storage.removeItem(DOCUSAURUS_KEY)
      notify(oldValue, null)
    },
    listen(onChange) {
      const listener = (event: Event) => {
        const e = event as StorageEvent
        if (e.storageArea === storage && e.key === DOCUSAURUS_KEY) onChange(e)
      }
      window.addEventListener("storage", listener)
      return () => window.removeEventListener("storage", listener)
    },
  }
}

/**
 * Docusaurus's ColorModeProvider: it follows its slot and stores the choice again,
 * as setColorMode does. Returns the choices it was given (null is "system").
 */
function colorModeProvider(slot: ThemeStorageSlot): (string | null)[] {
  const seen: (string | null)[] = []
  slot.listen((event) => {
    const choice =
      event.newValue === "dark" || event.newValue === "light"
        ? event.newValue
        : null
    seen.push(choice)
    if (choice === null) slot.del()
    else slot.set(choice)
  })
  return seen
}

describe("bridgeThemeChoice", () => {
  let browser: FakeBrowser
  let slot: ThemeStorageSlot
  let provider: (string | null)[]
  let stop: () => void

  beforeEach(() => {
    browser = installFakeBrowser()
    slot = docusaurusSlot(browser)
    provider = colorModeProvider(slot)
    stop = bridgeThemeChoice(slot)
  })

  afterEach(() => {
    stop()
    vi.unstubAllGlobals()
  })

  it("copies the colour-mode button to the shared choice", () => {
    slot.set("dark")
    expect(browser.storage.getItem(THEME_STORAGE_KEY)).toBe("dark")
    slot.set("light")
    expect(browser.storage.getItem(THEME_STORAGE_KEY)).toBe("light")
    slot.del()
    expect(browser.storage.getItem(THEME_STORAGE_KEY)).toBe("system")
  })

  it("copies a choice made in another Docusaurus tab", () => {
    browser.writeFromOtherTab(DOCUSAURUS_KEY, "dark")
    expect(browser.storage.getItem(THEME_STORAGE_KEY)).toBe("dark")
  })

  it("follows a choice made on the Next.js site", () => {
    browser.writeFromOtherTab(THEME_STORAGE_KEY, "dark")
    expect(slot.get()).toBe("dark")
    expect(provider).toEqual(["dark"])

    browser.writeFromOtherTab(THEME_STORAGE_KEY, "system")
    expect(slot.get()).toBeNull()
    expect(provider).toEqual(["dark", null])

    browser.writeFromOtherTab(THEME_STORAGE_KEY, "light")
    browser.writeFromOtherTab(THEME_STORAGE_KEY, "blue")
    expect(slot.get()).toBeNull()
    expect(provider).toEqual(["dark", null, "light", null])
  })

  it("goes back to the system theme when another tab clears the storage", () => {
    slot.set("dark")
    browser.writeFromOtherTab(null, null)
    expect(slot.get()).toBeNull()
    expect(browser.storage.getItem(THEME_STORAGE_KEY)).toBeNull()
  })

  it("stops after one round of copies", () => {
    const setItem = vi.spyOn(browser.storage, "setItem")
    browser.writeFromOtherTab(THEME_STORAGE_KEY, "dark")
    // The other tab's write, the slot from the bridge, the slot again from the
    // provider (unchanged, no event) and the shared key from the bridge (unchanged,
    // no event in other tabs either).
    expect(setItem.mock.calls.map(([key]) => key)).toEqual([
      THEME_STORAGE_KEY,
      DOCUSAURUS_KEY,
      DOCUSAURUS_KEY,
      THEME_STORAGE_KEY,
    ])
  })

  it("preserves two different palettes using the same dark colour mode", () => {
    browser.writeFromOtherTab(THEME_STORAGE_KEY, "black")
    expect(browser.storage.getItem(THEME_STORAGE_KEY)).toBe("black")
    expect(document.documentElement.dataset.palette).toBe("black")
    browser.writeFromOtherTab(THEME_STORAGE_KEY, "cappuccin")
    expect(slot.get()).toBe("dark")
    expect(document.documentElement.dataset.palette).toBe("cappuccin")
    expect(provider).toEqual(["dark"])
    browser.writeFromOtherTab(THEME_STORAGE_KEY, "system")
    expect(slot.get()).toBeNull()
    expect(document.documentElement.dataset.palette).toBeUndefined()
  })

  it("ignores other keys", () => {
    browser.writeFromOtherTab("unrelated", "dark")
    expect(slot.get()).toBeNull()
    expect(provider).toEqual([])
  })

  it("stops when asked", () => {
    stop()
    slot.set("dark")
    expect(browser.storage.getItem(THEME_STORAGE_KEY)).toBeNull()
    browser.writeFromOtherTab(THEME_STORAGE_KEY, "light")
    expect(slot.get()).toBe("dark")
  })
})
