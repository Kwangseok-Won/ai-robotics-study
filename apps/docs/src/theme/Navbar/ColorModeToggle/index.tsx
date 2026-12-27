import { useColorMode } from "@docusaurus/theme-common"
import {
  DISPLAY_TEXT,
  THEME_MODES,
  PALETTE_EVENT,
  writeThemeChoice,
  isThemeName,
} from "@workspace/display"
import { DisplayControls } from "@workspace/display/controls"
import "@workspace/display/controls.css"
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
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

function subscribe(listener: () => void) {
  window.addEventListener(PALETTE_EVENT, listener)
  return () => window.removeEventListener(PALETTE_EVENT, listener)
}

// Docusaurus also mounts this in the drawer. Its default wrapper class hides
// the navbar control at phone widths, so keep the button in our own wrapper.
export default function NavbarColorModeToggle() {
  const { colorMode, colorModeChoice, setColorMode } = useColorMode()
  const palette = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.palette,
    () => undefined
  )
  const custom = isThemeName(palette) ? palette : null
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
      className={styles.dropdown}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return
        setOpen(false)
        trigger.current?.focus()
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        aria-label={DISPLAY_TEXT.settings}
        title={DISPLAY_TEXT.settings}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        <BrightnessIcon />
      </button>
      <div id={panelId} className={styles.panel} hidden={!open}>
        <DisplayControls
          choice={custom ?? colorModeChoice ?? "system"}
          active={custom ?? colorMode}
          onChoice={(choice) => {
            writeThemeChoice(choice)
            setColorMode(choice === "system" ? null : THEME_MODES[choice])
          }}
        />
      </div>
    </div>
  )
}
