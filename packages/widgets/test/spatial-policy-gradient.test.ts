import { expect, it } from "vitest"
import { world } from "../../kinematics/fixtures/policy-gradient.json"
import { policyRoute } from "../src/spatial-policy-gradient"

it("maps the upper and lower plans to the Octave world coordinates", () => {
  const { s, u, d, upperEnd, lowerEnd } = world
  const route = (pts: number[][]) => pts.map(([x, y]) => [x, y, 0])
  for (const [theta, expected, other] of [
    [0, [s, d, lowerEnd], [s, u, upperEnd]],
    [0.45, [s, u, upperEnd], [s, d, lowerEnd]],
  ] as const) {
    const { strokes, focus } = policyRoute.at(theta)
    expect(strokes[0]!.points).toEqual(route([...other]))
    expect(strokes[1]!.points).toEqual(route([...expected]))
    expect(focus).toEqual(route([...expected]).at(-1))
  }
})

it("changes the sampled route at the 0.55 threshold, with every point in view", () => {
  expect(policyRoute.at(0.2).result).toContain("0.5498 · 아래 길 D")
  expect(policyRoute.at(0.21).result).toContain("0.5523 · 위 길 U")
  for (let i = 0; i <= 90; i++) {
    const { center, radius, strokes, focus } = policyRoute.at(i / 100)
    expect(focus[0]).toEqual(i <= 20 ? 4 : 2)
    for (const { points } of strokes)
      for (const [x, y, z] of points)
        expect(
          Math.hypot(x - center[0], y - center[1], z - center[2])
        ).toBeLessThan(radius)
  }
})
