import { useColorMode } from "@docusaurus/theme-common"
import {
  BRIGHTNESS,
  BRIGHTNESS_LARGE_STEP,
  BRIGHTNESS_STEP,
  DISPLAY_TEXT,
  brightnessLabel,
  type ThemeName,
} from "@workspace/display"
import { useBrightness } from "@workspace/display/react"
import clsx from "clsx"
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"

import styles from "./styles.module.css"

/** A circle, half filled, with short rays. */
function BrightnessIcon(): ReactNode {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 8a4 4 0 0 1 0 8z" fill="currentColor" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </svg>
  )
}

/** Slider, value and reset button for the brightness of one theme. */
function BrightnessControls({ theme }: { theme: ThemeName }): ReactNode {
  const range = BRIGHTNESS[theme]
  const [value, setValue] = useBrightness(theme)
  const labelId = useId()

  // Page Up and Page Down (or Shift with an arrow key) move by 10 %, as on the
  // Next.js site.
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const { key } = event
    const large =
      key === "PageUp" ||
      key === "PageDown" ||
      (event.shiftKey && key.startsWith("Arrow"))
    if (!large) return
    event.preventDefault()
    const up = key === "PageUp" || key === "ArrowUp" || key === "ArrowRight"
    setValue(value + (up ? 1 : -1) * BRIGHTNESS_LARGE_STEP)
  }

  return (
    <div className={styles.controls}>
      <div className={styles.header}>
        <span id={labelId} className={styles.label}>
          {brightnessLabel(theme)}
        </span>
        <span className={styles.value}>{value}%</span>
      </div>
      <input
        type="range"
        className={styles.slider}
        min={range.min}
        max={range.max}
        step={BRIGHTNESS_STEP}
        value={value}
        aria-labelledby={labelId}
        aria-valuetext={`${value}%`}
        onChange={(event) => setValue(event.currentTarget.valueAsNumber)}
        onKeyDown={onKeyDown}
      />
      <div className={styles.footer}>
        <span className={styles.hint}>{DISPLAY_TEXT.perTheme}</span>
        <button
          type="button"
          className="button button--outline button--primary button--sm"
          disabled={value === range.default}
          onClick={() => setValue(range.default)}
        >
          {DISPLAY_TEXT.reset}
        </button>
      </div>
    </div>
  )
}

/** Desktop navbar: a button next to the colour-mode button opens the slider. */
function BrightnessDropdown({ theme }: { theme: ThemeName }): ReactNode {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  // Close on a click, tap or focus outside, as Docusaurus's own dropdowns do.
  useEffect(() => {
    if (!open) return undefined
    const onOutside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onOutside)
    document.addEventListener("touchstart", onOutside)
    document.addEventListener("focusin", onOutside)
    return () => {
      document.removeEventListener("mousedown", onOutside)
      document.removeEventListener("touchstart", onOutside)
      document.removeEventListener("focusin", onOutside)
    }
  }, [open])

  return (
    <div
      ref={root}
      className={clsx(
        "navbar__item",
        "dropdown",
        "dropdown--right",
        open && "dropdown--show",
        styles.dropdown
      )}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return
        setOpen(false)
        trigger.current?.focus()
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={clsx("clean-btn", styles.trigger)}
        aria-label={DISPLAY_TEXT.brightness}
        title={DISPLAY_TEXT.brightness}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        <BrightnessIcon />
      </button>
      <div id={panelId} className={clsx("dropdown__menu", styles.panel)}>
        <BrightnessControls theme={theme} />
      </div>
    </div>
  )
}

interface Props {
  /** Set by Docusaurus for the copy in the mobile sidebar. */
  mobile?: boolean
}

/**
 * Navbar item "custom-brightness" (src/theme/NavbarItem/ComponentTypes.tsx): the
 * brightness of the theme in use, stored for both sites (packages/display). The
 * mobile sidebar shows the slider itself.
 */
export default function BrightnessNavbarItem({ mobile }: Props): ReactNode {
  const { colorMode } = useColorMode()
  if (mobile) {
    return (
      <li className={clsx("menu__list-item", styles.mobile)}>
        <BrightnessControls theme={colorMode} />
      </li>
    )
  }
  return <BrightnessDropdown theme={colorMode} />
}
