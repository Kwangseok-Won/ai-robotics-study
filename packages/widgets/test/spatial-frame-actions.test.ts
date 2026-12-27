import { expect, it } from "vitest"
import { frameExperiment } from "../src/spatial-frame-actions"

it("distinguishes rotating a frame in space from turning in place after a body translation", () => {
  const [start, mid, end] = [
    frameExperiment.at(0),
    frameExperiment.at(50),
    frameExperiment.at(100),
  ]
  expect(start.focus).toEqual([0, -2, 0])
  expect(mid.result).toBe("왼쪽 곱 · (2, 0) m · 오른쪽 곱 · (0, -4) m")
  expect(end.result).toBe("왼쪽 곱 · (2, 2) m · 오른쪽 곱 · (0, -4) m")
  const vertical = end.strokes.find(
    (s) => s.kind === "arrow" && s.tone === "violet"
  )
  expect(vertical?.points[1]).toEqual([0, -4, -1])
  expect(
    Math.hypot(...end.focus.map((x, i) => x - start.focus[i]!))
  ).toBeCloseTo(Math.sqrt(20), 10)
})
