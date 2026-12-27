import { Script, createContext } from "node:vm"

import { describe, expect, it } from "vitest"

import {
  BRIGHTNESS,
  THEME_NAMES,
  THEME_STORAGE_KEY,
  brightnessToCss,
  displayInlineScript,
  parseBrightness,
} from "../src/index"
import { FakeStyle, MemoryStorage } from "./fake-browser"

const DOCUSAURUS_KEY = "theme-abc"

/** Run the script as the browser does, in a global scope of its own. */
function run(
  storage: Storage,
  options: Parameters<typeof displayInlineScript>[0] = {}
): FakeStyle {
  const style = new FakeStyle()
  const context = createContext({
    window: { localStorage: storage },
    document: { documentElement: { style, dataset: {} } },
  })
  new Script(displayInlineScript(options)).runInContext(context)
  return style
}

function storageWith(items: Record<string, string>): MemoryStorage {
  const storage = new MemoryStorage()
  for (const [key, value] of Object.entries(items)) storage.setItem(key, value)
  return storage
}

describe("displayInlineScript", () => {
  it("is plain ES5, since nothing transpiles it", () => {
    const source = displayInlineScript({ docusaurusThemeKey: DOCUSAURUS_KEY })
    expect(source).not.toMatch(/=>|`|\b(let|const|class)\b/)
    expect(() => new Script(source)).not.toThrow()
  })

  it("sets nothing when nothing is stored", () => {
    expect(run(new MemoryStorage()).properties.size).toBe(0)
  })

  const raws = [
    "",
    "  ",
    "abc",
    "85",
    " 85 ",
    "85.5",
    "84.4",
    "0x50",
    "1e2",
    "69",
    "59",
    "141",
    "-5",
    "100",
    "Infinity",
    "NaN",
  ]

  it.each(THEME_NAMES)(
    "reads the %s value exactly as parseBrightness does",
    (theme) => {
      const { storageKey, cssVariable, default: fallback } = BRIGHTNESS[theme]
      for (const raw of raws) {
        const style = run(storageWith({ [storageKey]: raw }))
        const expected = parseBrightness(theme, raw)
        const css = style.properties.get(cssVariable)
        if (expected === fallback) expect(css, raw).toBeUndefined()
        else expect(css, raw).toBe(brightnessToCss(expected))
        expect(style.properties.size, raw).toBe(expected === fallback ? 0 : 1)
      }
    }
  )

  it("sets both themes when both are stored", () => {
    const style = run(
      storageWith({
        [BRIGHTNESS.light.storageKey]: "80",
        [BRIGHTNESS.dark.storageKey]: "125",
      })
    )
    expect(Object.fromEntries(style.properties)).toEqual({
      "--brightness-light": "0.8",
      "--brightness-dark": "1.25",
    })
  })

  it("survives blocked storage", () => {
    const blocked = {
      getItem() {
        throw new Error("SecurityError")
      },
    } as unknown as Storage
    expect(() => run(blocked)).not.toThrow()
  })

  it("leaves the theme keys alone on the Next.js site", () => {
    const storage = storageWith({
      [THEME_STORAGE_KEY]: "dark",
      [DOCUSAURUS_KEY]: "light",
    })
    run(storage)
    expect(storage.getItem(DOCUSAURUS_KEY)).toBe("light")
  })

  describe("on the Docusaurus site", () => {
    const docusaurus = { docusaurusThemeKey: DOCUSAURUS_KEY }

    it.each([
      // shared choice, Docusaurus key before, shared after, Docusaurus key after
      ["dark", null, "dark", "dark"],
      ["black", "light", "black", "dark"],
      ["cappuccin", null, "cappuccin", "dark"],
      ["light", "dark", "light", "light"],
      ["system", "dark", "system", null],
      ["system", null, "system", null],
      [null, "dark", "dark", "dark"],
      [null, "light", "light", "light"],
      [null, null, null, null],
      ["blue", "light", "light", "light"],
    ] as const)(
      "shared %s and Docusaurus %s give shared %s and Docusaurus %s",
      (shared, own, sharedAfter, ownAfter) => {
        const storage = new MemoryStorage()
        if (shared !== null) storage.setItem(THEME_STORAGE_KEY, shared)
        if (own !== null) storage.setItem(DOCUSAURUS_KEY, own)
        run(storage, docusaurus)
        expect(storage.getItem(THEME_STORAGE_KEY)).toBe(sharedAfter)
        expect(storage.getItem(DOCUSAURUS_KEY)).toBe(ownAfter)
      }
    )

    it("still sets the brightness", () => {
      const storage = storageWith({
        [THEME_STORAGE_KEY]: "dark",
        [BRIGHTNESS.dark.storageKey]: "70",
      })
      expect(run(storage, docusaurus).properties.get("--brightness-dark")).toBe(
        "0.7"
      )
    })
  })
})
