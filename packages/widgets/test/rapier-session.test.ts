import { getEventListeners } from "node:events"
import { afterEach, beforeEach, expect, it, onTestFinished, vi } from "vitest"
import type { RapierLoad, RapierState } from "../src/rapier-session"

const init = vi.hoisted(() => vi.fn<() => Promise<void>>())
vi.mock("@dimforge/rapier3d-compat", () => ({ init }))

let startRapier: typeof import("../src/rapier-session").startRapier

beforeEach(async () => {
  // Each test gets a fresh page. Experiments on the same page share the engine.
  vi.resetModules()
  startRapier = (await import("../src/rapier-session")).startRapier
  init.mockReset().mockResolvedValue(undefined)
  vi.spyOn(console, "warn").mockImplementation(() => {})
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const scene = { default: "scene" }
function open(
  load: RapierLoad<string> = async () => scene,
  host = new EventTarget()
) {
  const states: RapierState<string>[] = []
  const close = startRapier(load, host, (state) => states.push(state))
  onTestFinished(() => {
    close()
    expect(getEventListeners(host, "webglcontextlost")).toHaveLength(0)
  })
  function mounted() {
    const state = states.at(-1)
    if (state?.phase !== "mounted") throw Error("Expected a mounted scene")
    return state
  }
  return { host, close, states, mounted }
}

async function settle(ms = 0) {
  await vi.advanceTimersByTimeAsync(ms)
  await vi.dynamicImportSettled()
}

it("shares pending initialization and retries its rejection once for both experiments", async () => {
  let reject!: (error: Error) => void
  init.mockReturnValueOnce(
    new Promise((_, fail) => {
      reject = fail
    })
  )
  const experiments = [open(), open()]
  await settle()
  expect(init).toHaveBeenCalledOnce()
  reject(new Error("interrupted initialization"))
  await settle()
  for (const experiment of experiments)
    expect(experiment.states).toEqual([{ phase: "waiting", retry: true }])
  await settle(600)
  expect(init).toHaveBeenCalledTimes(2)
  for (const experiment of experiments) {
    expect(experiment.mounted().ready).toBe(false)
    experiment.mounted().onReady()
    expect(experiment.mounted().ready).toBe(true)
  }
})

it("stops after two failed initializations and permits a manual retry", async () => {
  init.mockRejectedValue(new Error("engine unavailable"))
  const first = open()
  await settle()
  await settle(600)
  expect(first.states.at(-1)).toEqual({ phase: "failed", reason: "wasm" })
  expect(init).toHaveBeenCalledTimes(2)
  expect(vi.getTimerCount()).toBe(0)
  init.mockResolvedValue(undefined)
  const retry = open(undefined, first.host)
  await settle()
  expect(retry.mounted().scene).toBe(scene.default)
})

it("retries a transient chunk failure and waits for the download before initializing", async () => {
  const load = vi
    .fn<RapierLoad<string>>()
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValue(scene)
  const { mounted } = open(load)
  await settle()
  expect(init).not.toHaveBeenCalled()
  await settle(600)
  expect(mounted().scene).toBe(scene.default)
  expect(load).toHaveBeenCalledTimes(2)
  expect(init).toHaveBeenCalledOnce()
})

it("reports a persistent download failure before starting the engine", async () => {
  const load = vi
    .fn<RapierLoad<string>>()
    .mockRejectedValue(new Error("offline"))
  const first = open(load)
  await settle()
  await settle(600)
  expect(first.states.at(-1)).toEqual({ phase: "failed", reason: "download" })
  expect(load).toHaveBeenCalledTimes(2)
  expect(init).not.toHaveBeenCalled()
})

it("does not silently restart a running experiment after WebGL context loss", async () => {
  const first = open()
  await settle()
  first.mounted().onReady()
  await settle(20_000)
  first.host.dispatchEvent(new Event("webglcontextlost"))
  expect(first.states.at(-1)).toEqual({
    phase: "failed",
    reason: "context-lost",
  })
  expect(vi.getTimerCount()).toBe(0)
  const retry = open(undefined, first.host)
  await settle()
  retry.mounted().onReady()
  expect(retry.mounted().ready).toBe(true)
  expect(init).toHaveBeenCalledOnce()
})

it("times out before the first physics update and ignores late scene callbacks", async () => {
  const { states, mounted } = open()
  await settle()
  const stale = mounted()
  await settle(20_000)
  stale.onReady()
  stale.onError(new Error("late failure"))
  expect(states).toEqual([stale, { phase: "failed", reason: "timeout" }])
})

it("cancels a scheduled retry when the learner switches views", async () => {
  const { states, mounted, close, host } = open()
  await settle()
  const stale = mounted()
  stale.onError(new Error("WebGL renderer unavailable"))
  close()
  stale.onReady()
  host.dispatchEvent(new Event("webglcontextlost"))
  await settle(20_000)
  expect(states).toEqual([stale, { phase: "waiting", retry: true }])
  expect(vi.getTimerCount()).toBe(0)
})

it("ignores a download that completes after unmounting", async () => {
  const { states, close } = open()
  close()
  await settle()
  expect(init).not.toHaveBeenCalled()
  expect(states).toEqual([])
})
