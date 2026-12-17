import {
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from "react"

type Drag = {
  id: number
  x: number
  y: number
  width: number
  height: number
  horizontal?: boolean
  vertical?: boolean
}

// Set dimensions on the panel, not CodeMirror's content DOM. CodeMirror
// observes its own viewport and remeasures visible lines when it changes.
export function useCodeSize(
  panel: RefObject<HTMLDivElement | null>,
  host: RefObject<HTMLDivElement | null>
) {
  const drag = useRef<Drag | null>(null)
  const moved = useRef(false)
  const [resized, setResized] = useState(false)

  function resize(width?: number, height?: number) {
    const element = panel.current
    if (!element || !element.parentElement) return
    if (width !== undefined) {
      const max = element.parentElement.clientWidth
      // A full-width panel should still expand on rotation or a wider viewport.
      element.style.width = width >= max ? "" : Math.max(240, width) + "px"
    }
    if (height !== undefined) {
      element.style.setProperty(
        "--sample-height",
        Math.min(1600, Math.max(40, height)) + "px"
      )
    }
    setResized(true)
  }

  function reset() {
    panel.current?.style.removeProperty("width")
    panel.current?.style.removeProperty("--sample-height")
    setResized(false)
  }

  const handle = {
    onPointerDown(event: PointerEvent<HTMLButtonElement>) {
      if (
        !event.isPrimary ||
        event.button !== 0 ||
        !panel.current ||
        !host.current
      )
        return
      event.currentTarget.setPointerCapture(event.pointerId)
      moved.current = false
      drag.current = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        width: panel.current.offsetWidth,
        height: host.current.offsetHeight,
      }
    },
    onPointerMove(event: PointerEvent<HTMLButtonElement>) {
      const start = drag.current
      if (!start || start.id !== event.pointerId) return
      const dx = event.clientX - start.x
      const dy = event.clientY - start.y
      // Ignore small deviations so the other dimension keeps its automatic size.
      start.horizontal ||= Math.abs(dx) >= 3
      start.vertical ||= Math.abs(dy) >= 3
      if (!start.horizontal && !start.vertical) return
      moved.current = true
      resize(
        start.horizontal ? start.width + dx : undefined,
        start.vertical ? start.height + dy : undefined
      )
    },
    onLostPointerCapture(event: PointerEvent<HTMLButtonElement>) {
      if (drag.current?.id === event.pointerId) drag.current = null
    },
    onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      if (!panel.current || !host.current) return
      const step = event.shiftKey ? 80 : 24
      switch (event.key) {
        case "ArrowLeft":
          resize(panel.current.offsetWidth - step)
          break
        case "ArrowRight":
          resize(panel.current.offsetWidth + step)
          break
        case "ArrowDown":
          resize(undefined, host.current.offsetHeight + step)
          break
        case "ArrowUp":
          resize(undefined, host.current.offsetHeight - step)
          break
        case "Home":
          reset()
          break
        default:
          return
      }
      event.preventDefault()
    },
    onClick(event: MouseEvent<HTMLButtonElement>) {
      // Pointer capture also produces a click at the end of a drag.
      if (event.detail && moved.current) return
      if (host.current) resize(undefined, host.current.offsetHeight + 120)
    },
  }

  return { handle, resized, reset }
}
