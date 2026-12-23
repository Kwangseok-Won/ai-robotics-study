import { createRef } from "react"
import { describe, expect, it } from "vitest"
import type { RapierRigidBody } from "@react-three/rapier"
import { archAcceleration } from "@workspace/kinematics/manipulation"
import { archJoints } from "../src/arch-tray"
import { ArchBodies, type ArchSample } from "../src/arch-tray-scene"
import { RapierWorld } from "../src/rapier-stage"
import { runScene } from "./rapier-run"

async function run(mu: number, acceleration: number) {
  const samples: ArchSample[] = []
  await runScene(
    <RapierWorld run={0} running>
      <ArchBodies
        mu={mu}
        acceleration={acceleration}
        tray={createRef<RapierRigidBody>()}
        onStep={(s) => samples.push(s)}
      />
    </RapierWorld>,
    1.6
  )
  return samples.find((s) => s.over)!
}

describe("the arch in Rapier", () => {
  it("does what the exercise says", async () => {
    // At rest: it stands at 0.5 and slides apart at 0.3.
    expect((await run(0.5, 0)).fell).toBeNull()
    expect((await run(0.3, 0)).fell).toBeLessThan(0.05)
    // On the tray: 0.3 g is fine, 0.45 g is too much.
    const slow = await run(0.5, 0.3)
    expect(slow.fell).toBeNull()
    expect(slow.speed).toBeCloseTo(0.3 * 9.81, 6)
    const fast = await run(0.5, 0.45)
    expect(fast.fell!.toFixed(2)).toBe("0.21")
    expect(fast.over).toBe(true)
  })

  it("agrees with the linear program on both sides of the limit", async () => {
    expect(archAcceleration(0.5).toFixed(2)).toBe("0.37")
    expect((await run(0.5, 0.36)).fell).toBeNull()
    expect((await run(0.5, 0.39)).fell).not.toBeNull()
    expect(archAcceleration(0.8).toFixed(2)).toBe("0.71")
    expect((await run(0.8, 0.6)).fell).toBeNull()
    expect((await run(0.8, 0.75)).fell).not.toBeNull()
  })
})

describe("the forces in the drawing", () => {
  const outside = (mu: number, acceleration: number) =>
    archJoints(mu, acceleration).filter(({ inside }) => !inside).length

  it("lie inside all cones exactly when the arch holds", () => {
    for (const [mu, acceleration] of [
      [0.5, 0],
      [0.5, 0.3],
    ] as const)
      expect(outside(mu, acceleration)).toBe(0)
    for (const [mu, acceleration] of [
      [0.3, 0],
      [0.5, 0.45],
    ] as const)
      expect(outside(mu, acceleration)).toBeGreaterThan(0)
  })

  it("carry the whole weight and accelerate it", () => {
    for (const [mu, acceleration] of [
      [0.5, 0],
      [0.5, 0.3],
      [0.3, 0],
      [0.5, 0.45],
    ] as const) {
      const [left, , , right] = archJoints(mu, acceleration)
      expect(left!.force[0] + right!.force[0]).toBeCloseTo(-acceleration, 6)
      expect(left!.force[1] + right!.force[1]).toBeCloseTo(1, 6)
    }
  })
})
