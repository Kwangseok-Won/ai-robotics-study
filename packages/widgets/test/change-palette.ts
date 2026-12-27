import { act } from "@react-three/test-renderer"
import { expect, onTestFinished, vi } from "vitest"
import * as store from "../src/scene-palette"

// Exercise real React subscribers in the headless renderer, which has no DOM
// or CSS engine. Each test unmounts the scene before the store is restored.
export function mockScenePalette() {
  const listeners = new Set<() => void>()
  const snapshot = vi.spyOn(store, "scenePalette")
  const subscribe = vi
    .spyOn(store, "subscribeScenePalette")
    .mockImplementation((notify) => {
      listeners.add(notify)
      return () => listeners.delete(notify)
    })
  onTestFinished(() => {
    snapshot.mockRestore()
    subscribe.mockRestore()
    expect(listeners.size).toBe(0)
  })
  return async (colors: Partial<store.ScenePalette>) => {
    await act(async () => {
      snapshot.mockReturnValue({ ...store.serverPalette(), ...colors })
      listeners.forEach((notify) => notify())
    })
  }
}
