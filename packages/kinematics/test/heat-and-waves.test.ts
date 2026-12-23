import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  BOX,
  CABLE,
  CELLS,
  PAD,
  PAD_FRAMES,
  PAD_LAST,
  PAD_RATIO,
  PROBE,
  bumpShape,
  cableHeight,
  cableTimes,
  echoReading,
  echoTime,
  heatRows,
  heatStepLimit,
  heatWidth,
  neighbourDifference,
  padCells,
  padCrossing,
  padFarShare,
  padMarkFourier,
  padRun,
  padStep,
  pdeClass,
  rowFacts,
  rowWidth,
  soundSpeed,
  startRow,
  waveRows,
  waveSpeed,
  waveStepLimit,
  type FarEnd,
  type FarSide,
} from "../src/heat-and-waves"

const fixture = JSON.parse(
  readFileSync(
    new URL("../fixtures/heat-and-waves.json", import.meta.url),
    "utf8"
  )
) as {
  heat: { r: number; steps: number; row: number[] }[]
  waveShifted: { steps: number; rest: number[]; push: number[] }[]
  waveTwoLevel: { c: number; steps: number; row: number[] }[]
  padSeries: {
    thickness: number
    far: FarSide
    seconds: number
    profile: number[]
  }[]
  padCrossing: { thickness: number; seconds: number; fourier: number }[]
  padMatrix: { far: FarSide; steps: number; profile: number[] }[]
  cable: { end: FarEnd; travelled: number; heights: number[] }[]
}

/** Largest difference between two rows, relative to the largest value of the reference. */
function apart(row: ArrayLike<number>, reference: number[]): number {
  const scale = Math.max(1, ...reference.map(Math.abs))
  let worst = 0
  reference.forEach((value, i) => {
    worst = Math.max(worst, Math.abs(row[i]! - value) / scale)
  })
  return worst
}

const heat = (r: number, steps: number) => heatRows(r, steps)[steps]!
const wave = (c: number, steps: number, start: "rest" | "push" = "rest") =>
  waveRows(c, steps, start)[steps]!

describe("Octave reference", () => {
  it.each(fixture.heat)(
    "heat with r = $r after $steps steps equals the matrix power",
    ({ r, steps, row }) => {
      expect(row).toHaveLength(CELLS)
      expect(apart(heat(r, steps), row)).toBeLessThan(1e-11)
    }
  )

  it.each(fixture.waveShifted)(
    "the wave with C = 1 after $steps steps is the start shifted, with mirror images at the ends",
    ({ steps, rest, push }) => {
      expect(apart(wave(1, steps), rest)).toBeLessThan(1e-12)
      expect(apart(wave(1, steps, "push"), push)).toBeLessThan(1e-12)
    }
  )

  it.each(fixture.waveTwoLevel)(
    "the wave with C = $c after $steps steps equals the two-level formula",
    ({ c, steps, row }) => {
      // The unstable run reaches 2e9; the comparison is relative to its largest value.
      expect(apart(wave(c, steps), row)).toBeLessThan(1e-9)
    }
  )

  it.each(fixture.padMatrix)(
    "400 steps of the 1 mm pad ($far) equal the matrix power",
    ({ far, steps, profile }) => {
      let u = padRun(1, far).profiles[0]!
      for (let n = 0; n < steps; n++) u = padStep(u, far)
      expect(apart(u, profile)).toBeLessThan(1e-11)
    }
  )

  it.each(fixture.padSeries)(
    "the $thickness mm pad ($far) at $seconds s is within 0.1 C of the series",
    ({ thickness, far, seconds, profile }) => {
      const steps = Math.round(seconds / PAD.step)
      let u = padRun(thickness, far).profiles[0]!
      for (let n = 0; n < steps; n++) u = padStep(u, far)
      expect(u).toHaveLength(profile.length)
      // A grid of 0.05 mm against the exact solution: the error of the scheme itself,
      // largest for the thinnest pad with its 10 cells (0.074 C).
      profile.forEach((value, i) =>
        expect(Math.abs(u[i]! - value)).toBeLessThan(0.1)
      )
    }
  )

  it.each(fixture.padCrossing)(
    "the far side of a $thickness mm pad reaches 50 C at the time of the series",
    ({ thickness, seconds, fourier }) => {
      // Within 0.4 % of the series: the grid and the straight line between two steps.
      expect(
        Math.abs(padCrossing(thickness, "insulated") / seconds - 1)
      ).toBeLessThan(0.004)
      expect(padMarkFourier()).toBeCloseTo(fourier, 9)
    }
  )

  it.each(fixture.cable)(
    "the cable ($end end) after $travelled m equals the driven grid",
    ({ end, travelled, heights }) => {
      heights.forEach((height, i) =>
        expect(cableHeight(i * 0.05, travelled, end)).toBeCloseTo(height, 12)
      )
    }
  )
})

describe("the two rules", () => {
  it("compute the same neighbour difference, zero at the held ends", () => {
    const d = neighbourDifference(startRow())
    expect(Array.from(d.slice(56, 65))).toEqual([0, 1, -1, 0, 0, 0, -1, 1, 0])
    expect(d[0]).toBe(0)
    expect(d[CELLS - 1]).toBe(0)
  })

  it("heat with r = 0.5 writes the plain mean of the two neighbours", () => {
    const [before, after] = heatRows(0.5, 1)
    for (let i = 1; i < CELLS - 1; i++)
      expect(after![i]).toBe((before![i - 1]! + before![i + 1]!) / 2)
  })

  it("the width of the heat bump follows sqrt(2 + 2 r n)", () => {
    for (const [r, n] of [
      [0.25, 0],
      [0.25, 20],
      [0.25, 40],
      [0.5, 30],
    ] as const)
      expect(rowWidth(heat(r, n))).toBeCloseTo(heatWidth(r, n), 9)
  })

  it("the pad uses r = 0.25, and each playback frame is a whole number of steps", () => {
    expect(PAD_RATIO).toBeCloseTo(0.25, 12)
    for (const thickness of [0.5, 1, 1.5, 2, 2.5, 3]) {
      const cells = padCells(thickness)
      expect((PAD_LAST * cells * cells) / PAD_RATIO / PAD_FRAMES).toBeCloseTo(
        padRun(thickness, "insulated").stride,
        9
      )
    }
  })

  it("never leaves the range 25 C to 80 C in the pad", () => {
    for (const far of ["insulated", "housing"] as const)
      for (const profile of padRun(1.5, far).profiles)
        for (const value of profile) {
          expect(value).toBeGreaterThanOrEqual(25)
          expect(value).toBeLessThanOrEqual(80)
        }
  })

  it("the bump is 10 mm high and 0.2 m long", () => {
    expect(bumpShape(0)).toBe(0.01)
    expect(bumpShape(0.05)).toBeCloseTo(0.005, 12)
    expect(bumpShape(0.1)).toBe(0)
    expect(bumpShape(-0.1)).toBe(0)
  })
})

describe("numbers quoted in the lesson: exercise 1", () => {
  it("heat sinks to 0.737, 0.570 and 0.424 after 10, 20 and 40 steps", () => {
    expect(rowFacts(heat(0.25, 10)).max.toFixed(3)).toBe("0.737")
    expect(rowFacts(heat(0.25, 20)).max.toFixed(3)).toBe("0.570")
    expect(rowFacts(heat(0.25, 40)).max.toFixed(3)).toBe("0.424")
  })

  it("heat is 15, 19 and 25 cells wide (above 0.01) after 10, 20 and 40 steps", () => {
    expect(rowFacts(startRow()).wide).toBe(5)
    expect(rowFacts(heat(0.25, 10)).wide).toBe(15)
    expect(rowFacts(heat(0.25, 20)).wide).toBe(19)
    expect(rowFacts(heat(0.25, 40)).wide).toBe(25)
  })

  it("the wave is two boxes of height 0.500 and 5 cells, 40 cells left and right after 40 steps", () => {
    const row = wave(1, 40)
    for (let i = 0; i < CELLS; i++) {
      const inBox = (i >= 18 && i <= 22) || (i >= 98 && i <= 102)
      expect(row[i]).toBe(inBox ? 0.5 : 0)
    }
    expect(BOX[0] - 40).toBe(18)
    expect(BOX[1] + 40).toBe(102)
  })

  it("the sum of the cells stays 5.000 in both rows", () => {
    for (const steps of [0, 10, 20, 40]) {
      expect(rowFacts(heat(0.25, steps)).sum.toFixed(3)).toBe("5.000")
      expect(rowFacts(wave(1, steps)).sum.toFixed(3)).toBe("5.000")
      expect(rowFacts(wave(1, steps, "push")).sum.toFixed(3)).toBe("5.000")
    }
  })

  it("cell 70 of the wave is exactly 0, then 0.5 during steps 8 to 12, then exactly 0", () => {
    const rows = waveRows(1, 40)
    rows.forEach((row, n) =>
      expect(row[PROBE]).toBe(n >= 8 && n <= 12 ? 0.5 : 0)
    )
  })

  it("cell 70 of the heat row is 0 until step 7, 0.008 at step 20 and 0.044 at step 40", () => {
    const rows = heatRows(0.25, 40)
    for (let n = 0; n <= 7; n++) expect(rows[n]![PROBE]).toBe(0)
    expect(rows[8]![PROBE]).toBeGreaterThan(0)
    expect(rows[8]![PROBE]!.toFixed(3)).toBe("0.000")
    expect(rows[10]![PROBE]!.toFixed(3)).toBe("0.000")
    expect(rows[20]![PROBE]!.toFixed(3)).toBe("0.008")
    expect(rows[40]![PROBE]!.toFixed(3)).toBe("0.044")
  })

  it("the pushed wave is one box of height 1.000 on cells 98 to 102 after 40 steps", () => {
    const row = wave(1, 40, "push")
    for (let i = 0; i < CELLS; i++)
      expect(row[i]).toBe(i >= 98 && i <= 102 ? 1 : 0)
    // It passes cell 70 during the same steps 8 to 12, with the full height.
    waveRows(1, 40, "push").forEach((r, n) =>
      expect(r[PROBE]).toBe(n >= 8 && n <= 12 ? 1 : 0)
    )
  })

  it("after one step of heat the corner cells hold 0.25 and 0.75", () => {
    expect(Array.from(heat(0.25, 1).slice(56, 61))).toEqual([
      0, 0.25, 0.75, 1, 1,
    ])
  })
})

describe("numbers quoted in the lesson: exercise 2", () => {
  it("the far side passes 50 C at 3.43 s, 13.73 s and 30.90 s for 1, 2 and 3 mm", () => {
    expect(padCrossing(1, "insulated").toFixed(2)).toBe("3.43")
    expect(padCrossing(2, "insulated").toFixed(2)).toBe("13.73")
    expect(padCrossing(3, "insulated").toFixed(2)).toBe("30.90")
    expect(padCrossing(0.5, "insulated").toFixed(2)).toBe("0.86")
  })

  it("that is 4.00 and 9.01 times the time of 1 mm, and 0.25 times for 0.5 mm", () => {
    const one = padCrossing(1, "insulated")
    expect((padCrossing(2, "insulated") / one).toFixed(2)).toBe("4.00")
    expect((padCrossing(3, "insulated") / one).toFixed(2)).toBe("9.01")
    expect((padCrossing(0.5, "insulated") / one).toFixed(2)).toBe("0.25")
  })

  it("the formula 0.3434 L^2 / alpha gives 3.43 s for 1 mm", () => {
    expect(padMarkFourier().toFixed(4)).toBe("0.3434")
    expect(((padMarkFourier() * 1e-6) / PAD.alpha).toFixed(2)).toBe("3.43")
    expect(padFarShare(padMarkFourier())).toBeCloseTo(30 / 55, 9)
  })

  it("with the housing at 25 C the profile ends as a straight line with 52.5 C in the middle", () => {
    for (const thickness of [1, 2]) {
      const run = padRun(thickness, "housing")
      const end = run.profiles[PAD_FRAMES]!
      expect(end[run.watched]!.toFixed(1)).toBe("52.5")
      const last = end.length - 1
      end.forEach((value, i) =>
        expect(Math.abs(value - (80 - (55 * i) / last))).toBeLessThan(0.02)
      )
    }
    expect(padRun(1, "housing").seconds[PAD_FRAMES]!.toFixed(1)).toBe("8.0")
    expect(padRun(2, "housing").seconds[PAD_FRAMES]!.toFixed(1)).toBe("32.0")
  })

  it("the insulated far side is at 70.3 C when the playback ends", () => {
    const run = padRun(1, "insulated")
    expect(run.profiles[PAD_FRAMES]![run.watched]!.toFixed(1)).toBe("70.3")
  })

  it("the heat bump of exercise 1 is 3.46 cells wide after 20 steps and 4.69 after 40", () => {
    expect(heatWidth(0.25, 0).toFixed(2)).toBe("1.41")
    expect(heatWidth(0.25, 20).toFixed(2)).toBe("3.46")
    expect(heatWidth(0.25, 40).toFixed(2)).toBe("4.69")
    expect(heatWidth(0.25, 80).toFixed(2)).toBe("6.48")
  })
})

describe("numbers quoted in the lesson: exercise 3", () => {
  it("50 N on 0.1 kg/m gives 22.4 m/s: 44.7 ms to 1 m, 89.4 ms to the end, 134.2 ms back at 1 m", () => {
    const t = cableTimes(50)
    expect(t.speed.toFixed(1)).toBe("22.4")
    expect(t.speed.toFixed(2)).toBe("22.36")
    expect((t.atMark * 1e3).toFixed(1)).toBe("44.7")
    expect((t.atEnd * 1e3).toFixed(1)).toBe("89.4")
    expect((t.backAtMark * 1e3).toFixed(1)).toBe("134.2")
  })

  it("100 N gives 31.6 m/s and 63.2 ms, 200 N gives 44.7 m/s and 44.7 ms, 25 N gives 15.8 m/s", () => {
    expect(waveSpeed(100).toFixed(1)).toBe("31.6")
    expect((cableTimes(100).atEnd * 1e3).toFixed(1)).toBe("63.2")
    expect(waveSpeed(200).toFixed(1)).toBe("44.7")
    expect((cableTimes(200).atEnd * 1e3).toFixed(1)).toBe("44.7")
    expect(waveSpeed(25).toFixed(1)).toBe("15.8")
    expect((cableTimes(25).atEnd * 1e3).toFixed(1)).toBe("126.5")
    expect(waveSpeed(200) / waveSpeed(50)).toBeCloseTo(2, 12)
  })

  it("the bump comes back upside down from a fixed end and upright from a free one", () => {
    expect((cableHeight(1, 1, "fixed") * 1e3).toFixed(2)).toBe("10.00")
    expect((cableHeight(1, 3, "fixed") * 1e3).toFixed(2)).toBe("-10.00")
    expect((cableHeight(1, 3, "free") * 1e3).toFixed(2)).toBe("10.00")
  })

  it("a free end swings to 20.00 mm and a fixed end stays at 0", () => {
    expect((cableHeight(2, 2, "free") * 1e3).toFixed(2)).toBe("20.00")
    for (let s = 0; s <= 3.6; s += 0.025)
      expect(cableHeight(2, s, "fixed")).toBeCloseTo(0, 15)
  })

  it("an echo from 1 m of air takes 5.82 ms at 20 C; the cable needs 89.4 ms for 2 m", () => {
    expect(soundSpeed(20).toFixed(1)).toBe("343.5")
    expect((echoTime(1, 20) * 1e3).toFixed(2)).toBe("5.82")
    expect((echoTime(2, 20) * 1e3).toFixed(3)).toBe("11.645")
  })
})

describe("numbers quoted in the lesson: exercise 4", () => {
  const largest = (r: number, steps: number) => rowFacts(heat(r, steps)).largest

  it("r = 0.5: 0.497, 0.328, 0.236 and a zigzag of 0.236 beside 0.158", () => {
    expect(largest(0.5, 20).toFixed(3)).toBe("0.497")
    expect(largest(0.5, 50).toFixed(3)).toBe("0.328")
    expect(largest(0.5, 100).toFixed(3)).toBe("0.236")
    const row = heat(0.5, 100)
    expect(rowFacts(row).peak).toBe(60)
    expect(row[61]!.toFixed(3)).toBe("0.158")
    expect(row[59]!.toFixed(3)).toBe("0.158")
    const smooth = heat(0.25, 100)
    expect(smooth[60]!.toFixed(3)).toBe("0.276")
    expect(smooth[61]!.toFixed(3)).toBe("0.274")
  })

  it("r = 0.51: 0.585, 0.652, 2.16, and the first negative value at step 26", () => {
    expect(largest(0.51, 20).toFixed(3)).toBe("0.585")
    expect(largest(0.51, 50).toFixed(3)).toBe("0.652")
    expect(largest(0.51, 100).toFixed(2)).toBe("2.16")
    const rows = heatRows(0.51, 30)
    const first = rows.findIndex((row) => rowFacts(row).min < 0)
    expect(first).toBe(26)
  })

  it("r = 0.55: 3.41, 501 and 3.3e6", () => {
    expect(largest(0.55, 20).toFixed(2)).toBe("3.41")
    expect(largest(0.55, 50).toFixed(0)).toBe("501")
    expect(largest(0.55, 100).toExponential(1)).toBe("3.3e+6")
  })

  it("r = 0.25 stays below the start: 0.570, 0.383, 0.276", () => {
    expect(largest(0.25, 20).toFixed(3)).toBe("0.570")
    expect(largest(0.25, 50).toFixed(3)).toBe("0.383")
    expect(largest(0.25, 100).toFixed(3)).toBe("0.276")
  })

  it("the wave: C = 1 gives 0.500 and 0.000, C = 0.8 gives 0.610 and -0.155 after the same 40 cells", () => {
    const exact = rowFacts(wave(1, 40))
    expect([exact.max.toFixed(3), exact.min.toFixed(3)]).toEqual([
      "0.500",
      "0.000",
    ])
    const coarse = rowFacts(wave(0.8, 50))
    expect([coarse.max.toFixed(3), coarse.min.toFixed(3)]).toEqual([
      "0.610",
      "-0.155",
    ])
  })

  it("the wave with C = 1.05 reaches 9.2e3 after 20 steps and 2.0e9 after 40", () => {
    expect(rowFacts(wave(1.05, 20)).largest.toExponential(1)).toBe("9.2e+3")
    expect(rowFacts(wave(1.05, 40)).largest.toExponential(1)).toBe("2.0e+9")
  })

  it("half the cell needs a quarter of the time step for heat and half for the wave", () => {
    expect((heatStepLimit(PAD.cell, PAD.alpha) * 1e3).toFixed(1)).toBe("12.5")
    expect((heatStepLimit(PAD.cell / 2, PAD.alpha) * 1e3).toFixed(3)).toBe(
      "3.125"
    )
    expect((waveStepLimit(0.05, waveSpeed(50)) * 1e3).toFixed(3)).toBe("2.236")
    expect((waveStepLimit(0.025, waveSpeed(50)) * 1e3).toFixed(3)).toBe("1.118")
  })
})

describe("numbers quoted in the lesson: formulas, sound and the motor", () => {
  it("the pad's ratio is 1e-7 x 6.25e-3 / (5e-5)^2 = 0.25", () => {
    expect((1e-7 * 6.25e-3) / 5e-5 ** 2).toBeCloseTo(0.25, 12)
  })

  it("50 / 0.1 = 500 and its root is 22.36", () => {
    expect(50 / CABLE.density).toBe(500)
    expect(Math.sqrt(500).toFixed(2)).toBe("22.36")
  })

  it("classifies Laplace, heat and wave by B^2 - AC = -1, 0 and c^2", () => {
    expect(pdeClass(1, 0, 1)).toBe("elliptic")
    expect(pdeClass(PAD.alpha, 0, 0)).toBe("parabolic")
    expect(pdeClass(500, 0, -1)).toBe("hyperbolic")
    expect(0 * 0 - 1 * 1).toBe(-1)
    expect(0 * 0 - 500 * -1).toBe(500)
  })

  it("u_xx + 3 u_xy + 3 u_yy is elliptic: 1.5^2 - 3 = -0.75 and 3^2 - 12 = -3; mixed up, 3^2 - 3 = 6", () => {
    expect(pdeClass(1, 1.5, 3)).toBe("elliptic")
    expect(1.5 * 1.5 - 1 * 3).toBe(-0.75)
    expect(3 * 3 - 4 * 1 * 3).toBe(-3)
    expect(3 * 3 - 1 * 3).toBe(6)
    expect(pdeClass(1, 3, 3)).toBe("hyperbolic")
  })

  it("a sensor that assumes 20 C reads 1.932 m at 40 C and 2.072 m at 0 C for a wall at 2 m", () => {
    expect(soundSpeed(40).toFixed(1)).toBe("355.5")
    expect((echoTime(2, 40) * 1e3).toFixed(3)).toBe("11.252")
    expect(echoReading(2, 40, 20).toFixed(3)).toBe("1.932")
    expect(((echoReading(2, 40, 20) - 2) * 100).toFixed(1)).toBe("-6.8")
    expect(echoReading(2, 0, 20).toFixed(3)).toBe("2.072")
    expect(((echoReading(2, 0, 20) - 2) * 100).toFixed(1)).toBe("7.2")
    expect(echoReading(2, 20, 20).toFixed(3)).toBe("2.000")
  })

  it("the Go2 motor: 0.494 W/(N m)^2 gives 49.4 W at 10 N m, and 7.0 K per minute into 421 J/K", () => {
    const watts = 0.494 * 10 ** 2
    expect(watts.toFixed(1)).toBe("49.4")
    expect(((watts / 421) * 60).toFixed(1)).toBe("7.0")
  })
})

describe("further numbers quoted by the lesson text", () => {
  const facts = (row: Float64Array) => rowFacts(row)

  it("exercise 4: the smallest values beside the largest ones", () => {
    expect(facts(heatRows(0.55, 20)[20]!).min.toFixed(2)).toBe("-2.56")
    expect(facts(heatRows(0.55, 50)[50]!).min.toFixed(0)).toBe("-495")
    expect(facts(heatRows(0.51, 20)[20]!).min).toBe(0)
    expect(facts(heatRows(0.51, 50)[50]!).min.toFixed(3)).toBe("-0.106")
    expect(facts(heatRows(0.51, 100)[100]!).min.toFixed(2)).toBe("-1.77")
  })

  it("exercise 4, wave: C = 1 keeps 0.500 after 20 and 50 steps, C = 1.05 reaches 1.0e12 after 50", () => {
    for (const n of [20, 50]) {
      const f = facts(waveRows(1, n)[n]!)
      expect([f.max.toFixed(3), f.min.toFixed(3)]).toEqual(["0.500", "0.000"])
    }
    expect(facts(waveRows(1.05, 50)[50]!).max.toExponential(1)).toBe("1.0e+12")
    expect(facts(waveRows(1.05, 20)[20]!).max.toExponential(1)).toBe("9.2e+3")
  })

  it("exercise 4, wave: after 100 steps with C = 1 the two boxes have come back upside down from the held ends", () => {
    const row = waveRows(1, 100)[100]!
    const f = facts(row)
    expect([f.max.toFixed(3), f.min.toFixed(3)]).toEqual(["0.000", "-0.500"])
    // Mirrored at cells 0 and 120: -42..-38 becomes 38..42 and 158..162 becomes 78..82.
    const held = [...row].flatMap((value, i) => (value < -0.25 ? [i] : []))
    expect(held).toEqual([38, 39, 40, 41, 42, 78, 79, 80, 81, 82])
  })

  it("check questions: 4 mm pad 54.9 s, 80 N cable 28.3 m/s and 70.7 ms, echo of 10 ms is 1.72 m, 0.1 mm cells allow 50 ms", () => {
    expect(((padMarkFourier() * 0.004 ** 2) / PAD.alpha).toFixed(1)).toBe(
      "54.9"
    )
    expect(((padMarkFourier() * 0.001 ** 2) / PAD.alpha).toFixed(2)).toBe(
      "3.43"
    )
    const cable = cableTimes(80)
    expect(cable.speed.toFixed(1)).toBe("28.3")
    expect((cable.atEnd * 1e3).toFixed(1)).toBe("70.7")
    expect(((soundSpeed(20) * 0.01) / 2).toFixed(2)).toBe("1.72")
    expect(heatStepLimit(1e-4, PAD.alpha) * 1e3).toBeCloseTo(50, 9)
    expect(heatStepLimit(PAD.cell, PAD.alpha) * 1e3).toBeCloseTo(12.5, 9)
  })

  it("the calf motor of the Go2: 13.4 W at 10 N m behind its gear of 1.917", () => {
    expect(((0.494 * 100) / 1.917 ** 2).toFixed(1)).toBe("13.4")
  })

  it("the three kinds with y = t: Laplace -1, heat 0, wave c^2 = 500", () => {
    expect(0 ** 2 - 1 * 1).toBe(-1)
    expect(pdeClass(1, 0, 1)).toBe("elliptic")
    expect(pdeClass(PAD.alpha, 0, 0)).toBe("parabolic")
    expect(waveSpeed(50) ** 2).toBeCloseTo(500, 9)
    expect(pdeClass(500, 0, -1)).toBe("hyperbolic")
    // u_xx + 3 u_xy + 3 u_yy: 2B = 3, so B = 1.5.
    expect(1.5 ** 2 - 1 * 3).toBe(-0.75)
    expect(pdeClass(1, 1.5, 3)).toBe("elliptic")
    expect(3 ** 2 - 4 * 1 * 3).toBe(-3)
    expect(3 ** 2 - 1 * 3).toBe(6)
  })
})
