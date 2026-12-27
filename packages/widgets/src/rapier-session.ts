// Prepare the engine before mounting Physics. Its suspend-react cache retains
// even a rejected initialization across remounts and independent experiments.
let initializing: Promise<void> | undefined

function initialize(engine: typeof import("@dimforge/rapier3d-compat")) {
  return (initializing ??= engine.init().catch((error: unknown) => {
    initializing = undefined
    throw error
  }))
}

export type RapierFailure =
  "download" | "wasm" | "webgl" | "context-lost" | "scene" | "timeout"

export type RapierLoad<T> = () => Promise<{ default: T }>
export type RapierState<T> =
  | { phase: "waiting"; retry: boolean }
  | { phase: "failed"; reason: RapierFailure }
  | {
      phase: "mounted"
      scene: T
      ready: boolean
      onReady: () => void
      onError: (error: unknown) => void
    }

// The deadline covers fetching, WASM initialization and the first physics
// update. An import cannot be cancelled, so invalidate late completions.
export function startRapier<T>(
  load: RapierLoad<T>,
  host: EventTarget,
  update: (state: RapierState<T>) => void
) {
  let cancel = () => {}
  function attempt(retry: boolean) {
    let active = true
    let ready = false
    const lost = () => fail("context-lost")
    const timeout = setTimeout(() => fail("timeout"), 20_000)
    host.addEventListener("webglcontextlost", lost, { capture: true })
    cancel = () => {
      active = false
      clearTimeout(timeout)
      host.removeEventListener("webglcontextlost", lost, { capture: true })
    }

    function fail(reason: RapierFailure, error?: unknown) {
      if (!active) return
      cancel()
      console.warn("[Rapier]", reason, error ?? "")
      // Retry transient startup failures once. Never silently restart a live
      // simulation, or keep waiting for a script that has already timed out.
      if (!retry && !ready && reason !== "timeout" && reason !== "scene") {
        const timer = setTimeout(() => attempt(true), 600)
        cancel = () => clearTimeout(timer)
        update({ phase: "waiting", retry: true })
      } else {
        update({ phase: "failed", reason })
      }
    }

    async function prepare() {
      let stage: RapierFailure = "download"
      try {
        const [module, engine] = await Promise.all([
          load(),
          import("@dimforge/rapier3d-compat"),
        ])
        if (!active) return
        stage = "wasm"
        await initialize(engine)
        if (!active) return
        stage = "scene"
        const mounted = {
          phase: "mounted" as const,
          scene: module.default,
          ready: false,
          onReady() {
            if (!active || ready) return
            ready = true
            clearTimeout(timeout)
            update({ ...mounted, ready: true })
          },
          onError(error: unknown) {
            fail(/webgl/i.test(String(error)) ? "webgl" : "scene", error)
          },
        }
        update(mounted)
      } catch (error) {
        fail(stage, error)
      }
    }
    void prepare()
  }

  attempt(false)
  return () => cancel()
}
