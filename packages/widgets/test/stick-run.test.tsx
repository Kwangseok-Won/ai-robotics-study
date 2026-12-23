import { describe, expect, it } from "vitest"
import {
  STICK_START,
  STICK_STOP,
  moveRightFinger,
} from "@workspace/kinematics/manipulation"
import { RapierWorld } from "../src/rapier-stage"
import { StickBodies, type StickSample } from "../src/stick-run-scene"
import { runScene } from "./rapier-run"

async function run(speed: number) {
  const samples: StickSample[] = []
  await runScene(
    <RapierWorld run={0} running>
      <StickBodies drive={{ speed }} onStep={(s) => samples.push(s)} />
    </RapierWorld>,
    // Rest, the way of the finger and time to fall.
    0.25 + (STICK_START.right - STICK_STOP) / speed + 1.5
  )
  const fall = samples.find((s) => s.fell)
  return { samples, end: samples.at(-1)!, side: fall?.fell, time: fall?.time }
}

describe("the stick in Rapier", () => {
  it("follows a slow finger as the calculation says", async () => {
    const { samples, end, side } = await run(0.1)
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
    const middle = await run(0.6)
    expect(middle.side).toBe("left")
    expect(middle.time!.toFixed(1)).toBe("1.2")
    const fast = await run(1.5)
    expect(fast.side).toBe("right")
    expect(fast.time!.toFixed(1)).toBe("0.3")
  })

  it("stays on the fingers up to 0.4 m/s", async () => {
    for (const speed of [0.2, 0.4]) {
      const { side, end } = await run(speed)
      expect(side).toBeUndefined()
      expect(end.center).toBeGreaterThan(STICK_START.left)
      expect(end.center).toBeLessThan(STICK_STOP)
    }
  })
})
