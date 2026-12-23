import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  BAND,
  COMMAND,
  NATURAL_FREQUENCY,
  commandAt,
  commandSpectrum,
  cosSqrt,
  dampedFrequency,
  drivenRotors,
  errorResponse,
  freeRotors,
  modeParts,
  modeWeights,
  modes,
  overshoot,
  peakTime,
  residual,
  rotorMatrix,
  settlingTime,
  shapedResponse,
  shapedSettlingTime,
  shaperShares,
  sineIntegral,
  squareWaveSum,
  stepResponse,
  tipRange,
  type Part,
} from "../src/vibration"

const fixture = JSON.parse(
  readFileSync(new URL("../fixtures/vibration.json", import.meta.url), "utf8")
) as {
  error: [number, number, number, number][]
  transient: [number, number, number, number][]
  shaped: number[][]
  left: number[][]
  spectrum: [number, number, number][]
  modes: { lambdas: number[]; omegas: number[]; ratios: number[] }
  free: number[][]
  parts: number[][]
  cosine: number[][]
  entrywise: number[][]
  driven: [number, number, number, number][]
  gibbs: [number, number, number][]
  sineIntegralOfPi: number
}

const wn = NATURAL_FREQUENCY
const A = rotorMatrix()
const two = (first: number, second: number, delay: number): Part[] => [
  { share: first, time: 0 },
  { share: second, time: delay },
]
/** Period of the arm, and the range of its tip after the second part, in degrees. */
const period = (zeta: number) => (2 * Math.PI) / dampedFrequency(zeta, wn)
const after = (parts: Part[], zeta: number) => {
  const delay = parts[1]!.time
  const { low, high } = tipRange(
    parts,
    zeta,
    wn,
    delay,
    delay + 2 * period(zeta)
  )
  return [low * COMMAND, high * COMMAND] as const
}
const highest = (parts: Part[], zeta: number) => {
  const { high, highTime } = tipRange(
    parts,
    zeta,
    wn,
    0,
    parts[1]!.time + 2 * period(zeta)
  )
  return [high * COMMAND, highTime] as const
}

describe("Octave reference: one command", () => {
  it.each(fixture.error)(
    "error response for zeta %f at %f s",
    (zeta, t, value, rate) => {
      const got = errorResponse(zeta, wn, t)
      expect(got.value).toBeCloseTo(value, 12)
      expect(got.rate).toBeCloseTo(rate, 11)
      expect(stepResponse(zeta, wn, t).value).toBeCloseTo(1 - value, 12)
    }
  )

  it.each(fixture.transient)(
    "overshoot, peak time and settling time for zeta %f",
    (zeta, over, peak, settle) => {
      expect(overshoot(zeta)).toBeCloseTo(over, 11)
      // The peak is flat, so a search finds its time only to about 1e-6 s.
      if (peak > 0) expect(peakTime(zeta, wn)).toBeCloseTo(peak, 5)
      else expect(peakTime(zeta, wn)).toBe(Infinity)
      expect(settlingTime(zeta, wn)).toBeCloseTo(settle, 9)
    }
  )

  it("has no settling time without damping", () => {
    expect(settlingTime(0, wn)).toBe(Infinity)
  })
})

describe("Octave reference: a command in two parts", () => {
  it.each(fixture.shaped)(
    "zeta %f, shares %f + %f, second part at %f s: arm at %f s",
    (zeta, first, second, delay, t, angle, rate) => {
      const got = shapedResponse(two(first!, second!, delay!), zeta!, wn, t!)
      expect(got.value).toBeCloseTo(angle!, 12)
      expect(got.rate).toBeCloseTo(rate!, 11)
    }
  )

  it.each(fixture.left)(
    "zeta %f, shares %f + %f, second part at %f s: what is left",
    (zeta, first, second, delay, left, low, high, top, when, settle) => {
      const parts = two(first!, second!, delay!)
      expect(residual(parts, zeta!, wn)).toBeCloseTo(left!, 11)
      const range = after(parts, zeta!).map((value) => value / COMMAND)
      expect(range[0]).toBeCloseTo(low!, 10)
      expect(range[1]).toBeCloseTo(high!, 10)
      const [angle, time] = highest(parts, zeta!)
      expect(angle / COMMAND).toBeCloseTo(top!, 10)
      // Without damping the same height comes back every period: compare the height only.
      if (zeta! > 0 && left! > 1e-9) expect(time).toBeCloseTo(when!, 5)
      const settled = shapedSettlingTime(parts, zeta!, wn)
      if (settle! < 0) expect(settled).toBe(Infinity)
      else expect(settled).toBeCloseTo(settle!, 9)
    }
  )

  it.each(fixture.spectrum)(
    "halves %f s apart leave |cos(pi xi T)| in an arm of %f Hz",
    (delay, hertz, left) => {
      const { cosine, sine, size } = commandSpectrum(delay, hertz)
      expect(size).toBeCloseTo(left, 12)
      expect(Math.hypot(cosine, sine)).toBeCloseTo(left, 12)
      expect(
        residual(two(0.5, 0.5, delay), 0, 2 * Math.PI * hertz)
      ).toBeCloseTo(left, 12)
    }
  )

  it("adds up the shares that were sent", () => {
    const parts = two(0.655, 0.345, 0.8)
    expect(commandAt(parts, 0)).toBe(0.655)
    expect(commandAt(parts, 0.79)).toBe(0.655)
    expect(commandAt(parts, 0.8)).toBe(1)
  })
})

describe("Octave reference: two rotors", () => {
  it("finds the frequencies and shapes of eig", () => {
    const got = modes(A)
    for (const i of [0, 1]) {
      expect(got.lambdas[i]).toBeCloseTo(fixture.modes.lambdas[i]!, 10)
      expect(got.omegas[i]).toBeCloseTo(fixture.modes.omegas[i]!, 12)
      expect(got.ratios[i]).toBeCloseTo(fixture.modes.ratios[i]!, 12)
    }
  })

  it.each(fixture.free)(
    "released from (%f, %f): place at %f s",
    (a, b, t, x1, x2) => {
      const got = freeRotors(A, [a!, b!], t!)
      expect(got[0]).toBeCloseTo(x1!, 11)
      expect(got[1]).toBeCloseTo(x2!, 11)
    }
  )

  it.each(fixture.parts)(
    "released from (%f, %f): the two parts at %f s",
    (a, b, t, w1, w2, p1, p2, q1, q2) => {
      const weights = modeWeights(A, [a!, b!])
      expect(weights[0]).toBeCloseTo(w1!, 11)
      expect(weights[1]).toBeCloseTo(w2!, 11)
      const [first, second] = modeParts(A, [a!, b!], t!)
      expect(first[0]).toBeCloseTo(p1!, 11)
      expect(first[1]).toBeCloseTo(p2!, 11)
      expect(second[0]).toBeCloseTo(q1!, 11)
      expect(second[1]).toBeCloseTo(q2!, 11)
    }
  )

  it("computes the cosine of a matrix", () => {
    const got = cosSqrt(A, 0.25)
    for (const i of [0, 1])
      for (const j of [0, 1])
        expect(got[i]![j]).toBeCloseTo(fixture.cosine[i]![j]!, 12)
  })

  const plans: Part[][] = (() => {
    const [w1, w2] = modes(A).omegas
    const quarters = (times: number[]) =>
      times.map((time) => ({ share: 0.25, time }))
    return [
      [{ share: 1, time: 0 }],
      two(0.5, 0.5, Math.PI / w1),
      quarters([0, Math.PI / w2, Math.PI / w1, Math.PI / w1 + Math.PI / w2]),
      quarters([0, 0.194, 0.508, 0.702]),
    ]
  })()
  it.each(fixture.driven)(
    "command plan %i at %f s (ode45)",
    (plan, t, x1, x2) => {
      const got = drivenRotors(A, plans[plan - 1]!, t)
      // ode45 with a relative tolerance of 1e-12 over several pieces.
      expect(got[0]).toBeCloseTo(x1, 8)
      expect(got[1]).toBeCloseTo(x2, 8)
    }
  )
})

describe("Octave reference: a jump built from sine waves", () => {
  it.each(fixture.gibbs)("%i waves", (n, when, top) => {
    expect(when).toBeCloseTo(1 / (2 * n), 6)
    expect(squareWaveSum(n, 1 / (2 * n))).toBeCloseTo(top, 12)
  })
  it("sums the series of Si(pi)", () => {
    expect(sineIntegral(Math.PI)).toBeCloseTo(fixture.sineIntegralOfPi, 12)
  })
})

describe("numbers quoted in the vibration lesson", () => {
  const deg = (fraction: number, digits = 1) =>
    (COMMAND * fraction).toFixed(digits)
  const percent = (fraction: number, digits = 1) =>
    (100 * fraction).toFixed(digits)

  it("opening: 91.6 degrees at 0.80 s, 52.7 % over, inside the band from 4.90 s", () => {
    expect(deg(1 + overshoot(0.2))).toBe("91.6")
    expect(peakTime(0.2, wn).toFixed(2)).toBe("0.80")
    expect(percent(overshoot(0.2))).toBe("52.7")
    expect(settlingTime(0.2, wn).toFixed(2)).toBe("4.90")
    expect((COMMAND * BAND).toFixed(1)).toBe("1.2")
    expect(deg(overshoot(0.2))).toBe("31.6")
  })

  it("exercise 1, step 2: zeta 0.1, 0.5, 0.8", () => {
    expect([0.1, 0.5, 0.8].map((z) => deg(1 + overshoot(z)))).toEqual([
      "103.8",
      "69.8",
      "60.9",
    ])
    expect([0.1, 0.5, 0.8].map((z) => percent(overshoot(z)))).toEqual([
      "72.9",
      "16.3",
      "1.5",
    ])
    expect([0.1, 0.5, 0.8].map((z) => settlingTime(z, wn).toFixed(2))).toEqual([
      "9.60",
      "2.02",
      "0.94",
    ])
    // Modern Robotics p. 413 rounds to 73 %, 16 % and 1.5 %.
    expect(percent(overshoot(0.1), 0)).toBe("73")
    expect(percent(overshoot(0.5), 0)).toBe("16")
  })

  it("exercise 1, step 3: zeta 1 and 2 do not pass the command and are slower", () => {
    expect(overshoot(1)).toBe(0)
    expect(settlingTime(1, wn).toFixed(2)).toBe("1.46")
    expect(settlingTime(2, wn).toFixed(2)).toBe("3.72")
  })

  it("exercise 1, step 4: the settling time jumps between 0.77 and 0.78", () => {
    expect(
      [0.79, 0.78, 0.77].map((z) => settlingTime(z, wn).toFixed(2))
    ).toEqual(["0.92", "0.90", "1.37"])
    expect(percent(overshoot(0.78), 2)).toBe("1.99")
    expect(percent(overshoot(0.77), 2)).toBe("2.26")
    // 61.2 degrees is the edge of the band: the widget writes a third decimal there.
    expect(deg(1 + overshoot(0.78), 3)).toBe("61.195")
    expect(deg(1 + overshoot(0.77))).toBe("61.4")
    expect(deg(1 + overshoot(0.79))).toBe("61.0")
    // No value of the slider settles sooner than 0.78.
    let best = 0
    for (let i = 1; i <= 200; i++)
      if (settlingTime(i / 100, wn) < settlingTime(best / 100, wn)) best = i
    expect(best).toBe(78)
  })

  it("exercise 1, step 5: without damping 0 to 120 degrees, every 1.57 s", () => {
    expect(deg(1 + overshoot(0))).toBe("120.0")
    expect(period(0).toFixed(2)).toBe("1.57")
    expect(deg(stepResponse(0, wn, period(0)).value)).toBe("0.0")
  })

  it("the arm of the lesson: I = 0.1, k = 1.6, b = 0.16 give wn = 4 and zeta = 0.2", () => {
    const [inertia, spring, damper] = [0.1, 1.6, 0.16]
    expect(Math.sqrt(spring / inertia)).toBeCloseTo(4, 12)
    expect(damper / (2 * Math.sqrt(spring * inertia))).toBeCloseTo(0.2, 12)
    expect(dampedFrequency(0.2, wn).toFixed(3)).toBe("3.919")
    // Exercise 11.3: c2 = zeta / sqrt(1 - zeta^2), and the roots -0.8 +- 3.919j.
    expect((0.2 / Math.sqrt(1 - 0.04)).toFixed(3)).toBe("0.204")
    expect(overshoot(0.2).toFixed(4)).toBe("0.5266")
  })

  it("the rule 4 / (zeta wn) is close but no bound: 5.00 s and 2.00 s", () => {
    expect((4 / (0.2 * wn)).toFixed(2)).toBe("5.00")
    expect((4 / (0.5 * wn)).toFixed(2)).toBe("2.00")
    expect(settlingTime(0.5, wn)).toBeGreaterThan(2)
    expect(settlingTime(0.2, wn)).toBeLessThan(5)
  })

  const none = (delay: number) => two(0.5, 0.5, delay)
  it("exercise 2, first state and step 1: 100 %, then nothing after half a period", () => {
    expect(percent(residual(none(0), 0, wn))).toBe("100.0")
    expect(after(none(0), 0).map((v) => v.toFixed(1))).toEqual(["0.0", "120.0"])
    const half = period(0) / 2
    expect(half.toFixed(3)).toBe("0.785")
    expect(percent(residual(none(half), 0, wn))).toBe("0.0")
    expect(after(none(half), 0).map((v) => v.toFixed(1))).toEqual([
      "60.0",
      "60.0",
    ])
    expect(shapedSettlingTime(none(half), 0, wn).toFixed(2)).toBe("0.71")
    expect(deg(shapedResponse(none(half), 0, wn, half).value, 2)).toBe("60.00")
    expect(shapedResponse(none(half), 0, wn, half).rate).toBeCloseTo(0, 12)
  })

  it("exercise 2, step 2: a quarter period leaves 70.7 %, a whole period 100 %", () => {
    expect((period(0) / 4).toFixed(3)).toBe("0.393")
    expect(percent(residual(none(period(0) / 4), 0, wn))).toBe("70.7")
    expect(after(none(period(0) / 4), 0).map((v) => v.toFixed(1))).toEqual([
      "17.6",
      "102.4",
    ])
    expect(period(0).toFixed(3)).toBe("1.571")
    expect(percent(residual(none(period(0)), 0, wn))).toBe("100.0")
  })

  it("exercise 2, step 3: 0.860 s leaves 14.9 %, the tip swings from 51.1 to 68.9", () => {
    expect(percent(residual(none(0.86), 0, wn))).toBe("14.9")
    expect(after(none(0.86), 0).map((v) => v.toFixed(1))).toEqual([
      "51.1",
      "68.9",
    ])
    expect(shapedSettlingTime(none(0.86), 0, wn)).toBe(Infinity)
    // The slider next to the button: 0.790 s leaves 0.9 %.
    expect(percent(residual(none(0.79), 0, wn))).toBe("0.9")
  })

  it("exercise 2, step 4: equal halves leave 23.7 % when the arm is damped", () => {
    const half = period(0.2) / 2
    expect(half.toFixed(3)).toBe("0.802")
    const parts = two(0.5, 0.5, half)
    expect(percent(residual(parts, 0.2, wn))).toBe("23.7")
    expect(highest(parts, 0.2)[0].toFixed(1)).toBe("67.5")
    expect(shapedSettlingTime(parts, 0.2, wn).toFixed(2)).toBe("3.46")
    expect(residual(parts, 0.2, wn)).toBeCloseTo((1 - overshoot(0.2)) / 2, 12)
    // The first half alone reaches 30 x 1.527 = 45.8 degrees.
    expect(deg(0.5 * (1 + overshoot(0.2)))).toBe("45.8")
  })

  it("exercise 2, step 5: 39.3 + 20.7 degrees leave nothing, settled at 0.72 s", () => {
    const shares = shaperShares(0.2)
    expect(shares.map((share) => deg(share))).toEqual(["39.3", "20.7"])
    expect(shares.map((share) => percent(share))).toEqual(["65.5", "34.5"])
    const parts = two(shares[0], shares[1], period(0.2) / 2)
    expect(percent(residual(parts, 0.2, wn))).toBe("0.0")
    expect(highest(parts, 0.2)[0].toFixed(1)).toBe("60.0")
    expect(after(parts, 0.2).map((v) => v.toFixed(1))).toEqual(["60.0", "60.0"])
    expect(shapedSettlingTime(parts, 0.2, wn).toFixed(2)).toBe("0.72")
    expect((1 + overshoot(0.2)).toFixed(3)).toBe("1.527")
    expect(deg(shares[0] * (1 + overshoot(0.2)), 2)).toBe("60.00")
  })

  it("the formula for a wrong time: 60 cos(w T / 2)", () => {
    for (const delay of [0.2, 0.393, 0.86, 1.2])
      expect(residual(none(delay), 0, wn)).toBeCloseTo(
        Math.abs(Math.cos((wn * delay) / 2)),
        12
      )
    expect(Math.abs(COMMAND * Math.cos((wn * 0.86) / 2)).toFixed(1)).toBe("8.9")
    // c^2 = a^2 + b^2 + 2ab cos(delta) with a = b = 1/2.
    const delta = wn * 0.86
    expect(Math.sqrt(0.5 + 0.5 * Math.cos(delta))).toBeCloseTo(
      residual(none(0.86), 0, wn),
      12
    )
  })

  it("the price: an arm 10 % or 20 % off the assumed frequency keeps 15.6 % or 30.9 %", () => {
    const half = period(0) / 2
    const left = (factor: number) =>
      percent(residual(none(half), 0, wn * factor))
    expect([left(0.9), left(1.1)]).toEqual(["15.6", "15.6"])
    expect([left(0.8), left(1.2)]).toEqual(["30.9", "30.9"])
  })

  it("two half commands seen as frequencies: 33.1 % at 0.5 Hz, 0 at 0.637 Hz, 78.1 % at 1 Hz", () => {
    const half = period(0) / 2
    expect(percent(commandSpectrum(half, 0.5).size)).toBe("33.1")
    expect(percent(commandSpectrum(half, 1).size)).toBe("78.1")
    expect((wn / (2 * Math.PI)).toFixed(3)).toBe("0.637")
    expect(commandSpectrum(half, wn / (2 * Math.PI)).size).toBeCloseTo(0, 12)
    expect(commandSpectrum(half, 0.5).cosine.toFixed(3)).toBe("0.109")
    expect(commandSpectrum(half, 0.5).sine.toFixed(3)).toBe("0.312")
  })

  it("exercise 3: A, its frequencies and shapes", () => {
    expect(A).toEqual([
      [200, -100],
      [-100, 100],
    ])
    const { lambdas, omegas, ratios } = modes(A)
    expect(lambdas.map((v) => v.toFixed(3))).toEqual(["38.197", "261.803"])
    expect(omegas.map((v) => v.toFixed(3))).toEqual(["6.180", "16.180"])
    expect(omegas.map((v) => (v / (2 * Math.PI)).toFixed(3))).toEqual([
      "0.984",
      "2.575",
    ])
    expect(omegas.map((v) => ((2 * Math.PI) / v).toFixed(2))).toEqual([
      "1.02",
      "0.39",
    ])
    expect(ratios.map((v) => v.toFixed(3))).toEqual(["1.618", "-0.618"])
    const golden = (1 + Math.sqrt(5)) / 2
    expect(omegas[0]).toBeCloseTo(10 / golden, 12)
    expect(omegas[1]).toBeCloseTo(10 * golden, 12)
    expect((5 * ratios[0]).toFixed(2)).toBe("8.09")
    expect((5 * ratios[1]).toFixed(2)).toBe("-3.09")
  })

  it("exercise 3, step 1: one rotor released at 10 degrees", () => {
    const at = (t: number) => freeRotors(A, [10, 0], t).map((v) => v.toFixed(2))
    expect(at(0.25)).toEqual(["-4.41", "2.88"])
    expect(at(0.5)).toEqual(["-4.45", "-3.42"])
    // The guess "rotor 1 swings alone at sqrt(k / I) = 10 rad/s".
    expect(Math.sqrt(2 / 0.02)).toBe(10)
    expect((10 * Math.cos(10 * 0.5)).toFixed(2)).toBe("2.84")
    expect(at(1.02)).toEqual(["-2.30", "7.60"])
    expect(at(0.39)).toEqual(["5.18", "-7.80"])
  })

  it("exercise 3, steps 2 and 3: a mode keeps its shape and comes back", () => {
    const { ratios } = modes(A)
    const first = freeRotors(A, [5, 5 * ratios[0]], 1.02)
    expect(first.map((v) => v.toFixed(2))).toEqual(["5.00", "8.09"])
    const second = freeRotors(A, [5, 5 * ratios[1]], 0.39)
    expect(second.map((v) => v.toFixed(2))).toEqual(["5.00", "-3.09"])
    for (const t of [0.1, 0.33, 0.9, 1.7]) {
      const a = freeRotors(A, [5, 5 * ratios[0]], t)
      const b = freeRotors(A, [5, 5 * ratios[1]], t)
      expect(a[1] / a[0]).toBeCloseTo(ratios[0], 10)
      expect(b[1] / b[0]).toBeCloseTo(ratios[1], 10)
    }
    // The point of the shaft that stands still in mode 2: 61.8 % of the way to rotor 2.
    expect((1 / (1 - ratios[1])).toFixed(3)).toBe("0.618")
  })

  it("exercise 3, step 4: (10, 0) = 2.76 x mode 1 + 7.24 x mode 2", () => {
    expect(modeWeights(A, [10, 0]).map((v) => v.toFixed(2))).toEqual([
      "2.76",
      "7.24",
    ])
    const [slow, fast] = modeParts(A, [10, 0], 0.25)
    expect(slow.map((v) => v.toFixed(2))).toEqual(["0.07", "0.11"])
    expect(fast.map((v) => v.toFixed(2))).toEqual(["-4.48", "2.77"])
  })

  it("the cosine of a matrix against the cosine of each entry", () => {
    const got = cosSqrt(A, 0.25)
    expect(got.flat().map((v) => v.toFixed(4))).toEqual([
      "-0.4407",
      "0.2883",
      "0.2883",
      "-0.1524",
    ])
    expect(fixture.entrywise.flat().map((v) => v.toFixed(4))).toEqual([
      "-0.9775",
      "0.4375",
      "0.4375",
      "-0.6173",
    ])
  })

  it("Python: 65.39 degrees at 50 ms with 10 waves, 65.37 at 10 ms with 50", () => {
    expect(deg(squareWaveSum(10, 0.05), 2)).toBe("65.39")
    expect(percent(squareWaveSum(10, 0.05) - 1, 2)).toBe("8.99")
    expect(deg(squareWaveSum(50, 0.01), 2)).toBe("65.37")
    expect(percent(squareWaveSum(50, 0.01) - 1, 2)).toBe("8.95")
    const limit = 0.5 + sineIntegral(Math.PI) / Math.PI
    expect(sineIntegral(Math.PI).toFixed(4)).toBe("1.8519")
    expect(deg(limit, 2)).toBe("65.37")
    expect(percent(limit - 1, 3)).toBe("8.949")
    // A first-order filter with a corner at 5 Hz has the time constant 31.8 ms.
    expect((1000 / (2 * Math.PI * 5)).toFixed(1)).toBe("31.8")
  })
  it("text of exercise 1: the arm passes 60 degrees at 0.45 s with 167 degrees per second", () => {
    let t = 0
    while (stepResponse(0.2, wn, t).value < 1) t += 0.0001
    expect(t.toFixed(2)).toBe("0.45")
    expect((COMMAND * stepResponse(0.2, wn, t).rate).toFixed(0)).toBe("167")
    // The edge between the two kinds of arrival: an overshoot of exactly 2 %.
    expect(percent(overshoot(0.7797), 2)).toBe("2.00")
    expect(percent(overshoot(0.77), 1)).toBe("2.3")
  })

  it("text of exercise 2: 30 degrees stop at 45.8, and the spring starts again 14.2 off", () => {
    const K = overshoot(0.2)
    expect((1 + K).toFixed(3)).toBe("1.527")
    expect((30 * (1 + K)).toFixed(1)).toBe("45.8")
    expect((60 - 30 * (1 + K)).toFixed(1)).toBe("14.2")
    expect((60 / (1 + K)).toFixed(1)).toBe("39.3")
    // c^2 = a^2 + b^2 + 2ab cos(delta) with the numbers of the three steps.
    const c = (a: number, b: number, delta: number) =>
      Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(delta))
    expect((0.5 * K).toFixed(4)).toBe("0.2633")
    expect(c(0.5 * K, 0.5, Math.PI).toFixed(4)).toBe("0.2367")
    expect((0.655 * K).toFixed(3)).toBe("0.345")
    expect(c(0.5, 0.5, Math.PI / 2).toFixed(3)).toBe("0.707")
    expect(Math.abs(Math.cos((wn * 0.86) / 2)).toFixed(3)).toBe("0.149")
    expect((60 * 0.149).toFixed(1)).toBe("8.9")
  })

  it("check questions 1 and 2: zeta 0.5 peaks at 69.8 degrees and splits into 51.6 + 8.4", () => {
    expect(dampedFrequency(0.5, wn).toFixed(3)).toBe("3.464")
    expect(peakTime(0.5, wn).toFixed(2)).toBe("0.91")
    expect(overshoot(0.5).toFixed(3)).toBe("0.163")
    expect(deg(1 + overshoot(0.5))).toBe("69.8")
    const shares = shaperShares(0.5)
    expect(shares.map((share) => deg(share))).toEqual(["51.6", "8.4"])
    expect(
      residual(two(shares[0], shares[1], peakTime(0.5, wn)), 0.5, wn)
    ).toBeLessThan(1e-12)
  })

  it("text of the MuJoCo lab: the tool holds about 70 degrees of mode 1 and 10 of mode 2", () => {
    const { ratios, omegas } = modes(A)
    const weights = modeWeights(A, [1, 1])
    expect((60 * weights[0] * ratios[0]).toFixed(1)).toBe("70.2")
    expect((60 * weights[1] * ratios[1]).toFixed(1)).toBe("-10.2")
    const kept = Math.abs(Math.cos((omegas[1] * 0.508) / 2))
    expect(kept.toFixed(3)).toBe("0.567")
    expect((10.2 * kept).toFixed(1)).toBe("5.8")
    // Question 4: A (1, 1.618) = 38.2 (1, 1.618).
    expect((200 - 100 * 1.618).toFixed(1)).toBe("38.2")
    expect((-100 + 100 * 1.618).toFixed(1)).toBe("61.8")
    expect((38.2 * 1.618).toFixed(1)).toBe("61.8")
    expect(((2 * Math.PI) / 6.18).toFixed(2)).toBe("1.02")
  })
})
