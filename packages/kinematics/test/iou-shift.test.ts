import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import {
  IOU_GRADES,
  IOU_LIMITS,
  IOU_START,
  gradeOf,
  shiftAt,
  shiftedOverlap,
} from "../src/iou-shift"

const here = dirname(fileURLToPath(import.meta.url))
const fixture = JSON.parse(
  readFileSync(join(here, "..", "fixtures", "iou-shift.json"), "utf8")
) as {
  cases: {
    dx: number
    dy: number
    intersection: number
    union: number
    iou: number
  }[]
  limits: { threshold: number; dy: number; shift: number | null }[]
}

const iou = (dx: number, dy = 0) => shiftedOverlap(dx, dy).iou

describe("IoU of two shifted unit squares", () => {
  it("equals the overlap that Octave's rectint measures", () => {
    expect(fixture.cases).toHaveLength(48)
    for (const { dx, dy, ...expected } of fixture.cases) {
      const mine = shiftedOverlap(dx, dy)
      expect(mine.intersection).toBeCloseTo(expected.intersection, 14)
      expect(mine.union).toBeCloseTo(expected.union, 14)
      expect(mine.iou).toBeCloseTo(expected.iou, 14)
    }
  })

  it("falls to a threshold where Octave's fzero finds it", () => {
    expect(fixture.limits).toHaveLength(18)
    for (const { threshold, dy, shift } of fixture.limits) {
      const mine = shiftAt(threshold, dy)
      if (shift === null) expect(mine).toBeNull()
      else {
        expect(mine).toBeCloseTo(shift, 12)
        expect(iou(mine!, dy)).toBeCloseTo(threshold, 12)
      }
    }
  })

  it("gives a grade only above its threshold", () => {
    expect(gradeOf(0.9)?.name).toBe("pretty good")
    expect(gradeOf(0.5)).toBeNull()
    // The slider changes the grade between these neighbouring values.
    const names = [0.05, 0.06, 0.17, 0.18, 0.33, 0.34].map(
      (dx) => gradeOf(iou(dx))?.name ?? null
    )
    expect(names).toEqual([
      "almost perfect",
      "pretty good",
      "pretty good",
      "decent",
      "decent",
      null,
    ])
  })

  it("shows the numbers that the lesson quotes", () => {
    const start = shiftedOverlap(IOU_START.dx, IOU_START.dy)
    expect(start.intersection.toFixed(1)).toBe("0.9")
    expect(start.union.toFixed(1)).toBe("1.1")
    expect(start.iou.toFixed(3)).toBe("0.818")
    expect(gradeOf(start.iou)?.name).toBe("pretty good")
    expect(iou(0.05).toFixed(3)).toBe("0.905")
    expect(iou(0.06).toFixed(3)).toBe("0.887")
    expect(
      IOU_GRADES.map(({ above }) => shiftAt(above, 0)!.toFixed(3))
    ).toEqual(["0.053", "0.176", "0.333"])
    expect(iou(0.1, 0.1).toFixed(3)).toBe("0.681")
    expect(gradeOf(iou(0.1, 0.1))?.name).toBe("decent")
    expect(shiftAt(0.9, 0.1)).toBeNull()
    // The next paragraph of the lesson: d = 0.5 gives 1/3.
    expect(iou(0.5)).toBeCloseTo(1 / 3, 15)
    expect(IOU_LIMITS.dx.max).toBeGreaterThan(0.5)
  })

  it("turns the strictest limit into pixels of the lesson's apple", () => {
    const path = ["..", "..", "widgets", "src", "yolo-arm", "scene.json"]
    const scene = JSON.parse(readFileSync(join(here, ...path), "utf8")) as {
      objects: { name: string; box: [number, number, number, number] }[]
    }
    const apple = scene.objects.find(({ name }) => name === "apple")!
    const width = apple.box[2] - apple.box[0]
    expect(width).toBe(65)
    expect((width * shiftAt(0.9, 0)!).toFixed(1)).toBe("3.4")
  })
})
