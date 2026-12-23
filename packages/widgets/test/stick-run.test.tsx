import { describe, expect, it } from "vitest"
import {
  STICK_START,
  STICK_STOP,
  moveRightFinger,
} from "@workspace/kinematics/manipulation"
import { RapierWorld } from "../src/rapier-stage"
import {
  StickBodies,
  type Drive,
  type StickSample,
} from "../src/stick-run-scene"
import { meanSpeed, newWatch, watchStep } from "../src/stick-run-watch"
import { runScene } from "./rapier-run"

const WAY = STICK_START.right - STICK_STOP

/** Runs the experiment, and what the page says when it stops the clock. */
async function run(
  drive: Drive,
  seconds: number,
  eachStep?: (sample: StickSample) => void
) {
  const samples: StickSample[] = []
  const watch = newWatch()
  let verdict: StickSample | undefined
  let mean = 0
  await runScene(
    <RapierWorld run={0} running>
      <StickBodies
        drive={drive}
        onStep={(s) => {
          samples.push(s)
          eachStep?.(s)
          if (verdict || !watchStep(watch, s)) return
          verdict = s
          mean = meanSpeed(watch)
        }}
      />
    </RapierWorld>,
    seconds
  )
  const fall = samples.find((s) => s.fell)
  return {
    samples,
    end: samples.at(-1)!,
    side: fall?.fell,
    time: fall?.time,
    verdict,
    mean,
    fastest: watch.fastest,
  }
}

/** A finger with a constant speed, and time to fall. */
const steady = (speed: number, wait = 2) =>
  run({ speed }, 0.05 + WAY / speed + wait)

describe("the stick in Rapier", () => {
  it("follows a slow finger as the calculation says", async () => {
    const { samples, end, side } = await steady(0.1)
    expect(side).toBeUndefined()
    expect(end.right).toBe(STICK_STOP)
    expect((100 * end.center).toFixed(1)).toBe("12.0")
    // While the finger moves the engine stays within 1 cm of the slow stick.
    for (const { time, right, center } of samples.filter((s) => s.time > 0)) {
      const { stick } = moveRightFinger(STICK_START, right, {
        left: 0.5,
        right: 0.5,
        ratio: 1,
      })
      expect(Math.abs(center - stick.center), `${time} s`).toBeLessThan(0.01)
    }
  })

  it("falls to the left at 0.6 m/s and to the right at 1.5 m/s", async () => {
    const middle = await steady(0.6)
    expect(middle.side).toBe("left")
    expect(middle.time!.toFixed(1)).toBe("1.2")
    const fast = await steady(1.5)
    expect(fast.side).toBe("right")
    expect(fast.time!.toFixed(1)).toBe("0.3")
  })

  it("stays on the fingers up to 0.4 m/s", async () => {
    for (const speed of [0.2, 0.4]) {
      const { side, end } = await steady(speed)
      expect(side).toBeUndefined()
      expect(end.center).toBeGreaterThan(STICK_START.left)
      expect(end.center).toBeLessThan(STICK_STOP)
    }
  })

  it("shows the speed of the button as the mean and as the highest speed", async () => {
    for (const speed of [0.1, 0.6, 1.5]) {
      const { mean, fastest } = await steady(speed)
      expect(mean.toFixed(2)).toBe(speed.toFixed(2))
      expect(fastest.toFixed(2)).toBe(speed.toFixed(2))
    }
  })

  it("waits for a stick that tips over slowly", async () => {
    // The finger stops after 0.92 s, and the stick needs two more seconds to fall.
    const { verdict, time } = await steady(0.5, 4)
    expect(time).toBeGreaterThan(WAY / 0.5 + 1.2)
    expect(verdict?.fell).toBe("left")
  })

  it("can keep the stick although a hand is faster than 0.6 m/s for a moment", async () => {
    // A hand that starts and stops smoothly, 0.4 m/s on average.
    const hand = { current: STICK_START.right as number }
    const seconds = WAY / 0.4
    const { verdict, fastest, mean } = await run(
      { hand },
      0.05 + seconds + 3,
      ({ time }) => {
        const part = Math.min(1, time / seconds)
        hand.current = STICK_START.right - WAY * part ** 2 * (3 - 2 * part)
      }
    )
    expect(verdict?.fell).toBeNull()
    expect(fastest).toBeGreaterThan(0.59)
    expect(mean).toBeLessThan(0.4)
  })
})
