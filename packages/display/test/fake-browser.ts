/**
 * Just enough of window, localStorage and <html> to run the display settings in
 * Node: a Map-backed Storage, an EventTarget as window and a style object that
 * records custom properties.
 */

import { vi } from "vitest"

export class MemoryStorage implements Storage {
  private readonly items = new Map<string, string>()

  get length(): number {
    return this.items.size
  }

  clear(): void {
    this.items.clear()
  }

  getItem(key: string): string | null {
    return this.items.get(key) ?? null
  }

  key(index: number): string | null {
    return [...this.items.keys()][index] ?? null
  }

  removeItem(key: string): void {
    this.items.delete(key)
  }

  setItem(key: string, value: string): void {
    this.items.set(key, String(value))
  }
}

export class FakeStyle {
  readonly properties = new Map<string, string>()

  setProperty(name: string, value: string): void {
    this.properties.set(name, value)
  }

  removeProperty(name: string): string {
    const old = this.properties.get(name) ?? ""
    this.properties.delete(name)
    return old
  }

  getPropertyValue(name: string): string {
    return this.properties.get(name) ?? ""
  }
}

export interface FakeBrowser {
  window: EventTarget & { localStorage: Storage }
  storage: MemoryStorage
  style: FakeStyle
  /**
   * What the browser does in this tab when another tab writes to localStorage:
   * change the stored value and fire a storage event.
   */
  writeFromOtherTab(key: string | null, value: string | null): void
}

/** A storage event as browsers fire it; Node has no StorageEvent class. */
export function storageEvent(
  key: string | null,
  oldValue: string | null,
  newValue: string | null,
  storageArea: Storage
): StorageEvent {
  return Object.assign(new Event("storage"), {
    key,
    oldValue,
    newValue,
    storageArea,
    url: "https://example.test/",
  }) as unknown as StorageEvent
}

/** Install the fakes as globals; vi.unstubAllGlobals() removes them. */
export function installFakeBrowser(): FakeBrowser {
  const storage = new MemoryStorage()
  const window = Object.assign(new EventTarget(), { localStorage: storage })
  const style = new FakeStyle()
  vi.stubGlobal("window", window)
  vi.stubGlobal("document", { documentElement: { style, dataset: {} } })
  return {
    window,
    storage,
    style,
    writeFromOtherTab(key, value) {
      const oldValue = key === null ? null : storage.getItem(key)
      if (key === null) storage.clear()
      else if (value === null) storage.removeItem(key)
      else storage.setItem(key, value)
      if (key !== null && oldValue === value) return
      window.dispatchEvent(storageEvent(key, oldValue, value, storage))
    },
  }
}
