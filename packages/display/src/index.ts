/**
 * Display settings shared by the two lesson sites, apps/web (Next.js) and apps/docs
 * (Docusaurus): the theme choice and one brightness value per theme, kept in
 * localStorage.
 *
 * Both sites live on https://kwangseok-won.github.io, an origin that every GitHub
 * Pages project of the owner shares, so every key starts with the repository name.
 *
 * Brightness is stored separately for each palette. System mode follows the
 * light or dark preference of the device.
 */

export const STORAGE_NAMESPACE = "ai-robotics-study"
export const THEME_STORAGE_KEY = `${STORAGE_NAMESPACE}:theme`

// Keep both apps' native dark-mode selectors and syntax highlighting intact.
export const THEME_MODES = {
  light: "light",
  dark: "dark",
  black: "dark",
  cappuccin: "dark",
} as const
export type ThemeName = keyof typeof THEME_MODES
export type ThemeChoice = ThemeName | "system"
export const THEME_NAMES = Object.keys(THEME_MODES) as ThemeName[]
export const THEME_CHOICES = [
  "system",
  "dark",
  "black",
  "cappuccin",
  "light",
] as const

/** Korean labels of the display controls on both sites. */
export const DISPLAY_TEXT = {
  settings: "화면 설정 및 밝기",
  theme: "테마",
  choices: {
    light: "라이트",
    dark: "다크",
    black: "블랙",
    cappuccin: "카푸친",
    system: "시스템",
  },
  brightness: "밝기",
  reset: "기본값",
  perTheme: "테마마다 밝기를 따로 저장합니다.",
} as const

/** Label of the slider, such as "다크 테마 밝기". */
export function brightnessLabel(theme: ThemeName): string {
  return `${DISPLAY_TEXT.choices[theme]} ${DISPLAY_TEXT.theme} ${DISPLAY_TEXT.brightness}`
}

export interface BrightnessRange {
  /** localStorage key; the value is a whole percent such as "85". */
  storageKey: string
  /** Custom property on <html>, written as a fraction such as 0.85. */
  cssVariable: string
  /** Lowest, highest and default value in percent. */
  min: number
  max: number
  default: number
}

/**
 * Light: 70 % dims the white page to a light grey. Dark: 60 % goes towards black,
 * 140 % lifts the page to a dark grey. 100 % is each theme's original design.
 */
export const BRIGHTNESS: Readonly<Record<ThemeName, BrightnessRange>> = {
  light: {
    storageKey: `${STORAGE_NAMESPACE}:brightness:light`,
    cssVariable: "--brightness-light",
    min: 70,
    max: 100,
    default: 100,
  },
  black: {
    storageKey: `${STORAGE_NAMESPACE}:brightness:black`,
    cssVariable: "--brightness-black",
    min: 60,
    max: 140,
    default: 100,
  },
  cappuccin: {
    storageKey: `${STORAGE_NAMESPACE}:brightness:cappuccin`,
    cssVariable: "--brightness-cappuccin",
    min: 60,
    max: 140,
    default: 100,
  },
  dark: {
    storageKey: `${STORAGE_NAMESPACE}:brightness:dark`,
    cssVariable: "--brightness-dark",
    min: 60,
    max: 140,
    default: 100,
  },
}

/** Slider step in percent; Page Up and Page Down move by BRIGHTNESS_LARGE_STEP. */
export const BRIGHTNESS_STEP = 1
export const BRIGHTNESS_LARGE_STEP = 10

/** Event dispatched on window when this tab changes a brightness value. */
export const BRIGHTNESS_EVENT = `${STORAGE_NAMESPACE}:brightness-change`

export function isThemeName(value: unknown): value is ThemeName {
  return typeof value === "string" && Object.hasOwn(THEME_MODES, value)
}

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return isThemeName(value) || value === "system"
}

/** Round to a whole percent and keep it inside the theme's range. */
export function clampBrightness(theme: ThemeName, value: number): number {
  const range = BRIGHTNESS[theme]
  if (!Number.isFinite(value)) return range.default
  return Math.min(range.max, Math.max(range.min, Math.round(value)))
}

/** A stored value; anything that is not a number gives the default. */
export function parseBrightness(
  theme: ThemeName,
  raw: string | null | undefined
): number {
  if (raw == null || raw.trim() === "") return BRIGHTNESS[theme].default
  return clampBrightness(theme, Number(raw))
}

/** Value of the CSS custom property: 85 becomes "0.85". */
export function brightnessToCss(percent: number): string {
  return String(percent / 100)
}

function browserStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage
  } catch {
    // Storage can be blocked (privacy settings, sandboxed frames).
    return null
  }
}

/** The stored brightness of a theme, or its default. */
export function readBrightness(theme: ThemeName): number {
  try {
    return parseBrightness(
      theme,
      browserStorage()?.getItem(BRIGHTNESS[theme].storageKey)
    )
  } catch {
    return BRIGHTNESS[theme].default
  }
}

/** Set or remove the custom property on <html>; the default needs none. */
export function applyBrightness(
  theme: ThemeName,
  percent: number,
  root: HTMLElement = document.documentElement
): void {
  const { cssVariable, default: fallback } = BRIGHTNESS[theme]
  if (percent === fallback) root.style.removeProperty(cssVariable)
  else root.style.setProperty(cssVariable, brightnessToCss(percent))
}

/** Store, apply and announce a new brightness. Returns the clamped value. */
export function writeBrightness(theme: ThemeName, percent: number): number {
  const value = clampBrightness(theme, percent)
  const { storageKey, default: fallback } = BRIGHTNESS[theme]
  try {
    const storage = browserStorage()
    if (value === fallback) storage?.removeItem(storageKey)
    else storage?.setItem(storageKey, String(value))
  } catch {
    // The page still changes; the value is only not remembered.
  }
  applyBrightness(theme, value)
  window.dispatchEvent(new CustomEvent(BRIGHTNESS_EVENT))
  return value
}

/**
 * Call onChange whenever a brightness value changes, in this tab (BRIGHTNESS_EVENT)
 * or in another tab of either site (the storage event). Returns an unsubscribe
 * function, as useSyncExternalStore expects.
 */
export function subscribeBrightness(onChange: () => void): () => void {
  const keys = new Set(THEME_NAMES.map((t) => BRIGHTNESS[t].storageKey))
  const onStorage = (event: StorageEvent) => {
    // key is null when another tab clears the whole storage.
    if (event.key === null || keys.has(event.key)) onChange()
  }
  window.addEventListener("storage", onStorage)
  window.addEventListener(BRIGHTNESS_EVENT, onChange)
  return () => {
    window.removeEventListener("storage", onStorage)
    window.removeEventListener(BRIGHTNESS_EVENT, onChange)
  }
}

/**
 * Keep the custom properties on <html> in step with changes made in other tabs.
 * Each site calls this once.
 */
export function syncBrightnessAcrossTabs(): () => void {
  return subscribeBrightness(() => {
    for (const theme of THEME_NAMES)
      applyBrightness(theme, readBrightness(theme))
  })
}

/** The shared theme choice, or null when none is stored. */
export function readThemeChoice(): ThemeChoice | null {
  try {
    const value = browserStorage()?.getItem(THEME_STORAGE_KEY)
    return isThemeChoice(value) ? value : null
  } catch {
    return null
  }
}

export const PALETTE_EVENT = `${STORAGE_NAMESPACE}:palette-change`

/** Additional colour tokens on top of the built-in light and dark modes. */
export function applyPalette(choice: ThemeChoice | null): void {
  const root = document.documentElement
  if (choice === "black" || choice === "cappuccin")
    root.dataset.palette = choice
  else delete root.dataset.palette
  window.dispatchEvent(new CustomEvent(PALETTE_EVENT))
}

/** Docusaurus also has a local colour-mode slot. Keep our full choice separately. */
export function writeThemeChoice(choice: ThemeChoice): void {
  applyPalette(choice)
  try {
    browserStorage()?.setItem(THEME_STORAGE_KEY, choice)
  } catch {
    // Not remembered; the current page has already changed.
  }
}

/**
 * The parts of a Docusaurus storage slot (createStorageSlot from
 * @docusaurus/theme-common) that bridgeThemeChoice needs. Docusaurus's colour mode
 * listens to its slot; set() and del() notify this tab as well as the others.
 */
export interface ThemeStorageSlot {
  get(): string | null
  set(value: string): void
  del(): void
  listen(onChange: (event: StorageEvent) => void): () => void
}

/**
 * Keep Docusaurus's own colour-mode key and the shared choice in step while a page
 * is open: a change of the Docusaurus key (the colour-mode button, or another
 * Docusaurus tab) is copied to the shared key, and a change of the shared key in
 * another tab of either site is copied back. Docusaurus deletes its key for
 * "system". Writing a value that is already stored fires no event, so the copies
 * stop after one round. Returns a function that stops both directions.
 */
export function bridgeThemeChoice(slot: ThemeStorageSlot): () => void {
  const stopSlot = slot.listen(() => {
    const value = slot.get()
    const shared = readThemeChoice()
    // Both accent palettes share the native dark slot. A native notification
    // must never replace the explicit palette with plain dark.
    if (value === "dark" && (shared === "black" || shared === "cappuccin"))
      return
    writeThemeChoice(value === "light" || value === "dark" ? value : "system")
  })
  const onStorage = (event: StorageEvent) => {
    // key is null when another tab clears the whole storage.
    if (event.key !== null && event.key !== THEME_STORAGE_KEY) return
    const choice = readThemeChoice()
    applyPalette(choice)
    if (isThemeName(choice)) slot.set(THEME_MODES[choice])
    else slot.del()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    stopSlot()
    window.removeEventListener("storage", onStorage)
  }
}

export interface InlineScriptOptions {
  /**
   * Docusaurus only: its own colour-mode key ("theme" plus the site's storage
   * namespace). The script copies the shared choice into it before Docusaurus's
   * own inline script reads it, so a choice made on the Next.js site carries over.
   * When only Docusaurus has a choice (it was made before this setting existed),
   * the script copies it the other way.
   */
  docusaurusThemeKey?: string
}

/**
 * Source of the inline script both sites put in <head>. It runs before the first
 * paint, so a stored brightness never flashes the default colours. It must stay
 * plain ES5: it is not transpiled.
 */
export function displayInlineScript(options: InlineScriptOptions = {}): string {
  const json = (value: unknown) => JSON.stringify(value)
  const ranges = THEME_NAMES.map((theme) => {
    const r = BRIGHTNESS[theme]
    return `[${json(r.storageKey)},${json(r.cssVariable)},${r.min},${r.max},${r.default}]`
  }).join(",")
  const docusaurus = options.docusaurusThemeKey
    ? `var own=${json(options.docusaurusThemeKey)};` +
      `if(custom)s.setItem(own,"dark");else if(shared==="light"||shared==="dark")s.setItem(own,shared);` +
      `else if(shared==="system")s.removeItem(own);` +
      `else{var mine=s.getItem(own);if(mine==="light"||mine==="dark")s.setItem(${json(THEME_STORAGE_KEY)},mine);}`
    : ""
  return (
    `(function(){try{var s=window.localStorage,d=document.documentElement,r=[${ranges}];` +
    `for(var i=0;i<r.length;i++){var raw=s.getItem(r[i][0]);` +
    `if(raw===null||String(raw).replace(/\\s+/g,"")==="")continue;` +
    `var n=Number(raw);n=isFinite(n)?Math.min(r[i][3],Math.max(r[i][2],Math.round(n))):r[i][4];` +
    `if(n!==r[i][4])d.style.setProperty(r[i][1],String(n/100));}` +
    `var shared=s.getItem(${json(THEME_STORAGE_KEY)}),custom=shared==="black"||shared==="cappuccin";` +
    `if(custom)d.dataset.palette=shared;` +
    docusaurus +
    `}catch(e){}})();`
  )
}
