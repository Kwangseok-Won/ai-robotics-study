import { act, create } from "@react-three/test-renderer"
import type { ReactNode } from "react"
import type { Object3D } from "three"

declare global {
  // React asks for this mark before it accepts act() outside a browser.
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

/**
 * Runs an experiment of react-three-rapier without a browser: the same components and the same
 * engine as on the page, with 60 frames per second. Returns where the bodies are at the end.
 */
export async function runScene(scene: ReactNode, seconds: number) {
  const renderer = await create(<>{scene}</>)
  // The first render waits for the engine.
  while (!renderer.scene.children.length)
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
    })
  await renderer.advanceFrames(Math.round(seconds * 60), 1 / 60)
  const places = renderer.scene.children.map(({ instance }) => {
    const { x, y, z } = (instance as unknown as Object3D).position
    return { x, y, z }
  })
  await renderer.unmount()
  return places
}
