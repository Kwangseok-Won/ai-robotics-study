import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import {
  DEG,
  G,
  movingReading,
  tiltFromOneAxis,
  tiltFromTwoAxes,
} from "@workspace/kinematics/sensor-angles"
import { beforeAll, describe, expect, it } from "vitest"
import {
  FRAME,
  LAST,
  PART,
  PUSH,
  TILTS,
  driveTilted,
  pushAt,
  tiltRow,
  tiltXml,
  type Tilt,
} from "../src/mj-tilt-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

function run(degrees: Tilt) {
  const model = mj.MjModel.from_xml_string(tiltXml)
  const data = new mj.MjData(model)
  try {
    return driveTilted(mj, { model, data }, degrees)
  } finally {
    data.delete()
    model.delete()
  }
}
/** The sample in the middle of part 0 (rest), 1 (push), 2 (constant speed) or 3 (brake). */
const middle = (part: number) => Math.round(((part + 0.5) * PART) / FRAME)

describe("an accelerometer on a tilted board on a cart in MuJoCo", () => {
  it("drives two metres in four seconds and holds the board still", () => {
    for (const degrees of TILTS) {
      const samples = run(degrees)
      expect(samples).toHaveLength(LAST + 1)
      expect(samples[LAST]!.time).toBeCloseTo(4, 9)
      expect(samples[middle(2)]!.speed).toBeCloseTo(1, 6)
      expect(samples[LAST]!.x).toBeCloseTo(2, 2)
      expect(samples[LAST]!.speed).toBeCloseTo(0, 6)
      for (const sample of samples) {
        expect(sample.tilt / DEG).toBeCloseTo(degrees, 6)
        expect(sample.push).toBe(pushAt(sample.time))
      }
    }
  })

  it("reads what the module computes for a tilted sensor that speeds up", () => {
    for (const degrees of TILTS)
      for (const sample of run(degrees)) {
        const { along, across } = movingReading(degrees * DEG, sample.push)
        expect(sample.along).toBeCloseTo(along, 6)
        expect(sample.across).toBeCloseTo(across, 6)
        expect(sample.twoAxes).toBeCloseTo(tiltFromTwoAxes(along, across), 7)
        const one = tiltFromOneAxis(along / G)
        if (one === null) expect(sample.oneAxis).toBeNull()
        else expect(sample.oneAxis).toBeCloseTo(one, 6)
      }
  })

  it("finds the tilt at rest and at constant speed, where the length is 1 g", () => {
    for (const degrees of TILTS) {
      const samples = run(degrees)
      for (const part of [0, 2]) {
        const sample = samples[middle(part)]!
        expect(sample.size).toBeCloseTo(1, 9)
        expect(sample.twoAxes / DEG).toBeCloseTo(degrees, 6)
        expect(sample.oneAxis! / DEG).toBeCloseTo(degrees, 5)
      }
    }
  })

  it("gives the numbers that the lesson quotes", () => {
    const shown = (degrees: Tilt, part: number) => {
      const [, two, one, size] = tiltRow(run(degrees)[middle(part)]!)
      return [two!.toFixed(2), one!.toFixed(2), size!.toFixed(4)]
    }
    expect(PUSH).toBe(1)
    expect(shown(0, 1)).toEqual(["5.82", "5.85", "1.0052"])
    expect(shown(0, 3)).toEqual(["-5.82", "-5.85", "1.0052"])
    expect(shown(30, 1)).toEqual(["35.82", "36.04", "1.0052"])
    expect(shown(30, 3)).toEqual(["24.18", "24.31", "1.0052"])
    expect(shown(80, 1)).toEqual(["85.82", "NaN", "1.0052"])
    expect(shown(80, 3)).toEqual(["74.18", "75.26", "1.0052"])
    // The error of the two-axis formula is the same at every tilt: atan(1 / 9.81).
    expect(Math.atan(PUSH / G) / DEG).toBeCloseTo(5.82, 2)
    expect(Math.hypot(PUSH, G) / G).toBeCloseTo(1.0052, 4)
    // The along axis reads more than 1 g at 80 degrees while the cart speeds up.
    const along = run(80)[middle(1)]!.along / G
    expect(along.toFixed(4)).toBe("1.0025")
  })
})
