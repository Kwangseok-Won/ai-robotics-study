import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import {
  armDiskClearance,
  CSPACE_OBSTACLES,
  TWO_LINK_ARM,
  twoLinkPoints,
} from "@workspace/kinematics"
import { beforeAll, expect, it } from "vitest"
import { pathMotion, pathMotionXml } from "../src/mj-path-motion-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

function runs(lesson: string) {
  const model = mj.MjModel.from_xml_string(pathMotionXml(lesson))
  const data = new mj.MjData(model)
  try {
    const sim = { model, data }
    return [
      pathMotion(mj, sim, lesson, false),
      pathMotion(mj, sim, lesson, true),
    ] as const
  } finally {
    data.delete()
    model.delete()
  }
}

it.each(["configuration-space-topology", "grid-search-heuristics", "opennav"])(
  "tracks the actual pose, brakes on contact and completes the clear path in %s",
  (lesson) => {
    const base = lesson === "opennav"
    const seam = lesson === "configuration-space-topology"
    const [first, second] = runs(lesson)
    const [clear, blocked] = seam ? [first, second] : [second, first]
    expect(clear.hit).toBe(-1)
    expect(blocked.hit).toBeGreaterThan(0)
    const contact = blocked.frames[blocked.hit]!
    expect(contact.obstacle).toBe(base ? "카트" : seam ? "C" : "A")
    expect(contact.gap).toBeLessThanOrEqual(0)
    expect(blocked.frames[blocked.hit - 1]!.gap).toBeGreaterThan(0)
    expect(blocked.frames.at(-1)!.target).toEqual(contact.target)
    expect(blocked.frames.at(-1)!.actual).not.toEqual(contact.actual)
    for (const trial of [clear, blocked]) {
      const start = trial.frames[0]!
      expect(start.actual).toEqual(start.target)
      expect(trial.frames[2]!.actual).not.toEqual(trial.frames[2]!.target)
      // Compare measured link and obstacle coordinates with independent 2D geometry.
      for (const [i, f] of trial.frames.entries()) {
        expect(f.braking).toBe(trial.hit >= 0 && i >= trial.hit)
        if (!f.braking) expect(f.gap).toBeGreaterThan(0)
        const [x, y] = f.actual
        if (base) {
          const gap = (w: number, h: number, k: number) =>
            Math.hypot(Math.max(4 - x, 0, x - w), Math.max(h - y, 0, y - k)) -
            0.25
          expect(f.gap).toBeCloseTo(Math.min(gap(6, 2, 5), gap(5, 5, 6)), 9)
        } else {
          const pose = twoLinkPoints(x, y, TWO_LINK_ARM)
          expect(f.tip).toEqual(pose.tip.map((n) => expect.closeTo(n, 9)))
          expect(f.gap).toBeCloseTo(
            Math.min(
              ...CSPACE_OBSTACLES.map((d) =>
                armDiskClearance(x, y, TWO_LINK_ARM, d)
              )
            ),
            9
          )
        }
      }
    }
    const factor = base ? 1 : Math.PI / 180
    const end = clear.frames.at(-1)!
    const goal = base ? [8.5, 4.5] : seam ? [370, 60] : [200, 70]
    expect(end.actual).toEqual(goal.map((n) => expect.closeTo(n * factor, 4)))
    if (base) {
      expect(contact.actual[0]).toBeCloseTo(3.75, 2)
      expect(Math.min(...clear.frames.map((f) => f.gap))).toBeLessThan(0.25)
    }
  }
)
