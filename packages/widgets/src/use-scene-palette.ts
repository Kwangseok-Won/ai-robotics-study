"use client"

import { useSyncExternalStore } from "react"
import {
  scenePalette,
  serverPalette,
  subscribeScenePalette,
} from "./scene-palette"

export function useScenePalette() {
  return useSyncExternalStore(
    subscribeScenePalette,
    scenePalette,
    serverPalette
  )
}
