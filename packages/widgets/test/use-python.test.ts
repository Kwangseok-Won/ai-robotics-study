import { afterEach, beforeEach, expect, it, vi } from "vitest"

import { usePython } from "../src/use-python"

// The hook runs outside React here: one call, no rendering, and every new state
// is kept in the order in which it was set.
let states: unknown[] = []
vi.mock("react", () => ({
  useCallback: (callback: unknown) => callback,
  useEffect: () => {},
  useRef: (current: unknown) => ({ current }),
  useState: (value: unknown) => [value, (next: unknown) => states.push(next)],
}))

let worker: {
  options?: WorkerOptions
  onmessage?: (event: { data: object }) => void
  postMessage: () => void
  terminate: () => void
}

const loaded = (megabytes: number) =>
  worker.onmessage?.({ data: { type: "loading", bytes: megabytes * 1e6 } })

/** The status line after the last change. */
function status() {
  const last = states.at(-1)
  const result = typeof last === "function" ? last({ status: "" }) : last
  return (result as { status: string }).status
}

beforeEach(() => {
  states = []
  vi.useFakeTimers()
  vi.stubGlobal("window", globalThis)
  worker = { postMessage: vi.fn(), terminate: vi.fn() }
  vi.stubGlobal("Worker", function (_url: string, options: WorkerOptions) {
    return Object.assign(worker, { options })
  })
  usePython("/").run("print(1)")
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it("waits as long as data arrives and gives up 90 s after the last part", () => {
  // Without a name the worker takes the page for an old one and stays silent.
  expect(worker.options?.name).toBeTruthy()
  for (let megabytes = 1; megabytes <= 16; megabytes++) {
    vi.advanceTimersByTime(89_000)
    loaded(megabytes)
    expect(status()).toBe(`Python을 불러오는 중… ${megabytes} MB`)
  }
  vi.advanceTimersByTime(89_999)
  expect(worker.terminate).not.toHaveBeenCalled()
  vi.advanceTimersByTime(1)
  expect(worker.terminate).toHaveBeenCalled()
  expect(status()).toContain("Python을 불러오지 못했습니다.")
})

it("shows no amount for files that come quickly", () => {
  vi.advanceTimersByTime(3_000)
  loaded(16)
  expect(status()).toBe("Python을 불러오는 중…")
})

it("stops a program after 10 s even if the program downloads something", () => {
  worker.onmessage?.({ data: { type: "ready" } })
  vi.advanceTimersByTime(9_999)
  loaded(17)
  expect(status()).toBe("실행 중…")
  vi.advanceTimersByTime(1)
  expect(worker.terminate).toHaveBeenCalled()
  expect(status()).toContain("10초가 지나 실행을 중지했습니다.")
})
