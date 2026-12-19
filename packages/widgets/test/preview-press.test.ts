import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { previewPress } from "../src/preview-press"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const point = { pointerId: 1, clientX: 30, clientY: 400 }
const click = {
  detail: 1,
  button: 0,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
}

it("keeps a short link tap and consumes only the click from a held link", () => {
  const gesture = previewPress()
  const open = vi.fn()
  const cleanup = vi.fn()
  gesture.begin(point, false, open, cleanup)
  vi.advanceTimersByTime(200)
  gesture.end(point)
  vi.runAllTimers()
  expect(open).not.toHaveBeenCalled()
  expect(gesture.consume(click)).toBe(false)

  gesture.begin(point, false, open, cleanup)
  gesture.move({ ...point, clientX: 35 })
  vi.advanceTimersByTime(410)
  expect(open).toHaveBeenCalledOnce()
  expect(gesture.opened).toBe(true)
  gesture.end(point)
  expect(cleanup).toHaveBeenCalledTimes(2)
  expect(gesture.active).toBe(false)
  expect(gesture.consume({ ...click, detail: 0 })).toBe(false)
  expect(gesture.consume({ ...click, ctrlKey: true })).toBe(false)
  expect(gesture.consume(click)).toBe(true)
  expect(gesture.consume(click)).toBe(false)
})

it("shows a standalone image on tap or hold, once per gesture", () => {
  const gesture = previewPress()
  const open = vi.fn()
  gesture.begin(point, true, open, vi.fn())
  gesture.end({ ...point, pointerId: 2 })
  expect(open).not.toHaveBeenCalled()
  gesture.end(point)
  vi.runAllTimers()
  expect(open).toHaveBeenCalledOnce()
  gesture.reset()
  gesture.begin(point, true, open, vi.fn())
  vi.advanceTimersByTime(500)
  gesture.end(point)
  expect(open).toHaveBeenCalledTimes(2)
  // Some touch browsers never send a compatibility click after a long press.
  gesture.reset()
  expect(gesture.consume(click)).toBe(false)
})

it("cancels a scroll, a moving fingertip or a second touch without previewing", () => {
  const gesture = previewPress()
  const open = vi.fn()
  const cleanup = vi.fn()
  gesture.begin(point, true, open, cleanup)
  gesture.move({ ...point, clientY: 422 })
  gesture.end(point)
  gesture.begin(point, false, open, cleanup)
  gesture.cancel()
  gesture.begin(point, true, open, cleanup)
  gesture.reset()
  vi.runAllTimers()
  expect(gesture.active).toBe(false)
  expect(open).not.toHaveBeenCalled()
  expect(cleanup).toHaveBeenCalledTimes(3)
  expect(gesture.consume(click)).toBe(false)
})
