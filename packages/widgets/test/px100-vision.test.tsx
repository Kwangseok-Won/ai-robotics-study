import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { Px100Vision, px100Target } from "../src/px100-vision"

// GNU Octave and Modern Robotics: RpToTrans(MatrixExp3(VecToso3([0;0;yaw])),
// [100;0;0]) * [120;10;0;1], with yaw in radians.
it.each([
  ["0", 120, 10, 220, 10, 2.602562202499807],
  ["90", -10, 120, 90, 120, 53.13010235415598],
] as const)(
  "rotates the measurement before adding the camera offset at %s°",
  (yaw, dx, dy, x, y, degrees) => {
    const target = px100Target(yaw)
    expect(target).toMatchObject({ dx, dy, x, y })
    expect((target.bearing * 180) / Math.PI).toBeCloseTo(degrees, 10)
  }
)

it("draws the quarter turn and explains which distances and angles are shown", () => {
  const html = renderToStaticMarkup(<Px100Vision />)
  expect(html).toContain("한 칸 20 mm")
  expect(html).toContain("100 mm")
  expect(html).toContain("120 mm")
  expect(html).toContain("10 mm")
  expect(html).toContain("(-10, 120) mm")
  expect(html).toContain("(90, 120) mm")
  expect(html).toContain("53.13°")
  expect(html).toContain('cx="120" cy="54"')
  expect(html).toContain("Project-2-")
  expect(html).not.toMatch(/NaN|Infinity/)
})
