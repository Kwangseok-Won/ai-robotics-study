import { Children, cloneElement, type ReactNode } from "react"
import { CuboidCollider, Physics, RigidBody } from "@react-three/rapier"
import { describe, expect, it } from "vitest"
import { RapierWorld } from "../src/rapier-stage"
import { StickWorld } from "./listings/stick-on-fingers"
import { runScene } from "./rapier-run"

/** A block of 10 cm whose lower face starts on a floor at height 0. */
const block = (
  <>
    <RigidBody position={[0, 0.05, 0]} colliders={false}>
      <CuboidCollider args={[0.05, 0.05, 0.05]} mass={1} />
    </RigidBody>
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[1, 0.05, 1]} position={[0, -0.05, 0]} />
    </RigidBody>
  </>
)

describe("the settings of the Rapier experiments", () => {
  it("let a body at rest sink 0.03 mm where the defaults allow 1.28 mm", async () => {
    const sunk = async (world: ReactNode) =>
      (1000 * (0.05 - (await runScene(world, 2))[0]!.y)).toFixed(2)
    expect(await sunk(<Physics>{block}</Physics>)).toBe("1.28")
    expect(
      await sunk(
        <RapierWorld run={0} running>
          {block}
        </RapierWorld>
      )
    ).toBe("0.03")
  })
})

describe("the listing of the lesson", () => {
  it("moves the stick to 12.0 cm like the calculation", async () => {
    const [stick, left, right] = await runScene(<StickWorld />, 6)
    expect((100 * stick!.x).toFixed(1)).toBe("12.0")
    expect(stick!.y).toBeCloseTo(0, 3)
    expect([left!.x, right!.x]).toEqual([
      expect.closeTo(0.1, 6),
      expect.closeTo(0.14, 6),
    ])
  })

  it("goes wrong when the fingers come before the stick", async () => {
    const world = StickWorld()
    const [stick, ...fingers] = Children.toArray(world.props.children)
    const places = await runScene(cloneElement(world, {}, ...fingers, stick), 6)
    // The centre of mass is 6 cm to the left of the left finger, and the stick does not fall.
    expect((100 * places[2]!.x).toFixed(1)).toBe("4.1")
    expect(places[2]!.y).toBeCloseTo(0, 3)
  })
})
