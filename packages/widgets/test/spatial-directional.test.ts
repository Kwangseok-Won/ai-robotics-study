import { expect, it } from "vitest"
import reference from "../../kinematics/fixtures/directional-derivative.json"
import { probeDirection } from "../src/spatial-directional"

it.each([
  [0, 1, 2],
  [90, -2, 1],
  [180, -1, -2],
])(
  "places the probe at %i degrees from the gradient using Octave directions",
  (angle, x, y) => {
    const row = reference.cases.find(({ d }) => d[0] === x && d[1] === y)!
    const { focus, result } = probeDirection.at(angle)
    expect(focus[0]).toBeCloseTo(reference.point[0]! + row.unit[0]!, 12)
    expect(focus[1]).toBeCloseTo(reference.point[1]! + row.unit[1]!, 12)
    expect(focus[2]).toBe(0)
    expect(result).toContain(row.slope!.toFixed(3) + " °C/m")
    expect(result).toContain(
      row.samples.find(({ h }) => h === 1)!.temperature.toFixed(3) + " °C"
    )
  }
)

it("rotates the path over the gradient through 180 degrees on a fixed radius", () => {
  for (let angle = 0; angle <= 180; angle++) {
    const { center, focus, strokes, result, radius } = probeDirection.at(angle)
    const [x, y, z] = focus
    expect(z).toBe(0)
    expect(Math.hypot(x - 1, y - 1)).toBeCloseTo(1, 12)
    const expected = Math.sqrt(20) * Math.cos((angle * Math.PI) / 180)
    expect(result).toContain(expected.toFixed(3) + " °C/m")
    expect(strokes.find(({ kind }) => kind === "link")!.points).toEqual([
      center,
      focus,
    ])
    for (const { points } of strokes) {
      expect(
        points.every(
          ([x, y, z]) => z === 0 && Math.hypot(x - 1, y - 1) < radius
        )
      ).toBe(true)
    }
  }
})
