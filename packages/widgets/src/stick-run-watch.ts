import type { StickSample } from "./stick-run-scene"

/** What the page keeps from the physics steps of one run. */
export interface Watch {
  /** Time of the experiment at the last step and when the finger moved last, in seconds. */
  time: number
  moved: number
  /** Way of the finger in metres, the seconds that it took and its highest speed. */
  way: number
  took: number
  fastest: number
  /** Speed in the last step that is not yet part of `way`. */
  latest: number
}

export const newWatch = (): Watch => ({
  time: 0,
  moved: 0,
  way: 0,
  took: 0,
  fastest: 0,
  latest: 0,
})

/** Mean speed of the finger in m/s while it moved. */
export const meanSpeed = ({ way, took }: Watch) => (took > 0 ? way / took : 0)

/** Adds one physics step. Returns true when the stick has fallen or lies still. */
export function watchStep(watch: Watch, sample: StickSample): boolean {
  const speed = Math.abs(sample.speed)
  const step = sample.time - watch.time
  if (speed > 1e-4) watch.moved = sample.time
  // The finger closes in on the hand ever more slowly, so the last moments do not count. A
  // finger with a constant speed arrives in the middle of a step, so its last step does not
  // count either: a step is added when the next one follows.
  if (speed > 0.01) {
    if (watch.latest) {
      watch.way += watch.latest * step
      watch.took += step
    }
    watch.latest = speed
  }
  watch.time = sample.time
  watch.fastest = Math.max(watch.fastest, speed)
  // A stick whose centre is just beyond a finger tips over slowly: wait until it lies still.
  const waited = sample.time > 0 ? sample.time - watch.moved : 0
  return sample.fell ? waited > 0.5 : waited > 1.2 && sample.still
}
