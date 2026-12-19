// A held link may still emit a normal click when the finger lifts. Consume
// just that click, never the next tap, a keyboard click or a modifier click.
type Point = Pick<PointerEvent, "pointerId" | "clientX" | "clientY">
type Click = Pick<
  MouseEvent,
  "detail" | "button" | "ctrlKey" | "shiftKey" | "altKey" | "metaKey"
>

export function previewPress() {
  let press:
    | { start: Point; tap: boolean; open: () => void; cleanup: () => void }
    | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let handled = false

  function cancel() {
    clearTimeout(timer)
    press?.cleanup()
    press = undefined
  }
  function move(event: Point) {
    const start = press?.start
    if (
      start?.pointerId === event.pointerId &&
      Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) >
        10
    )
      cancel()
  }
  return {
    reset() {
      cancel()
      handled = false
    },
    begin(start: Point, tap: boolean, show: () => void, cleanup: () => void) {
      function open() {
        handled = true
        show()
      }
      press = { start, tap, open, cleanup }
      timer = setTimeout(open, 400)
    },
    move,
    end(event: Point) {
      move(event)
      if (!press || event.pointerId !== press.start.pointerId) return
      if (press.tap && !handled) press.open()
      cancel()
    },
    cancel,
    get active() {
      return !!press
    },
    get opened() {
      return handled
    },
    consume(event: Click) {
      if (
        !handled ||
        !event.detail ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.metaKey
      )
        return false
      handled = false
      return true
    },
  }
}
