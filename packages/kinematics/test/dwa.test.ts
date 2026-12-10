import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import {
  DECK_DWA,
  DECK_DWA_SCENE,
  type DwaRobot,
  advanceUnicycle,
  arcDistanceToContact,
  brakingDistance,
  circlePoints,
  dwaDecide,
  dwaLinspace,
  dwaRollout,
  dynamicWindow,
  simulateDwa,
  stoppableSpeed,
} from "../src/dwa"

const here = dirname(fileURLToPath(import.meta.url))
const fixture = JSON.parse(
  readFileSync(join(here, "../fixtures/dwa.json"), "utf8")
) as {
  robot: {
    vMin: number
    vMax: number
    wMax: number
    accV: number
    accW: number
    period: number
    horizon: number
    rollStep: number
    bodyRadius: number
    sensorRange: number
    clearanceCap: number
    nV: number
    nW: number
    wGoal: number
    wClear: number
    wSpeed: number
  }
  goal: [number, number]
  scenarios: {
    name: string
    pillar: [number, number, number]
    v0: number
    w0: number
    robot: { accV: number; accW: number; period: number; horizon: number }
    window: [number, number, number, number]
    vs: number[]
    ws: number[]
    clearance: number[]
    collides: number[]
    feasible: number[]
    endDistance: number[]
    endX: number[]
    endY: number[]
    rawScore: number[]
    best: number
    blocked: boolean
    command: [number, number]
    collisions: number
    tooClose: number
    used: number
    arcDistance: (number | null)[]
    paperDiscarded: number
  }[]
  run: {
    cycle: number[]
    x: number[]
    y: number[]
    th: number[]
    v: number[]
    w: number[]
    discarded: number[]
    blocked: number[]
    arrived: boolean
    minClearance: number
  }
}

const close = (a: number, b: number, tol: number) =>
  expect(Math.abs(a - b)).toBeLessThanOrEqual(tol)

function robotFor(over: {
  accV: number
  accW: number
  period: number
  horizon: number
}): DwaRobot {
  return { ...DECK_DWA, ...over }
}

function scenario(name: string) {
  const sc = fixture.scenarios.find((s) => s.name === name)
  if (!sc) throw new Error(`no scenario ${name}`)
  const robot = robotFor(sc.robot)
  const obstacles = circlePoints([sc.pillar[0], sc.pillar[1]], sc.pillar[2], 40)
  const result = dwaDecide(
    robot,
    [0, 0, 0],
    sc.v0,
    sc.w0,
    fixture.goal,
    obstacles
  )
  return { sc, robot, obstacles, result }
}

describe("DWA settings", () => {
  it("match the book's 동적창.py as the fixture records them", () => {
    const r = fixture.robot
    expect(DECK_DWA).toEqual({
      vMin: r.vMin,
      vMax: r.vMax,
      wMax: r.wMax,
      accV: r.accV,
      accW: r.accW,
      period: r.period,
      horizon: r.horizon,
      rollStep: r.rollStep,
      bodyRadius: r.bodyRadius,
      sensorRange: r.sensorRange,
      clearanceCap: r.clearanceCap,
      nV: r.nV,
      nW: r.nW,
      weights: { goal: r.wGoal, clearance: r.wClear, speed: r.wSpeed },
    })
    expect(DECK_DWA_SCENE.goal).toEqual(fixture.goal)
  })

  it("space the grid like numpy.linspace", () => {
    expect(dwaLinspace(0.3, 0.5, 7)[6]).toBe(0.5)
    expect(dwaLinspace(0.3, 0.5, 1)).toEqual([0.3])
    const ws = dwaLinspace(-0.3, 0.3, 15)
    expect(ws).toHaveLength(15)
    close(ws[1]! - ws[0]!, 0.6 / 14, 1e-15)
  })
})

describe.each(fixture.scenarios.map((s) => s.name))("scenario %s", (name) => {
  it("has the Octave window, grid, clearances, decisions and scores", () => {
    const { sc, result } = scenario(name)
    const w = result.window
    ;[w.vLo, w.vHi, w.wLo, w.wHi].forEach((x, i) =>
      close(x, sc.window[i]!, 1e-12)
    )
    result.vs.forEach((x, i) => close(x, sc.vs[i]!, 1e-12))
    result.ws.forEach((x, i) => close(x, sc.ws[i]!, 1e-12))
    expect(result.candidates).toHaveLength(sc.clearance.length)
    result.candidates.forEach((c, k) => {
      close(c.clearance, sc.clearance[k]!, 1e-9)
      expect(c.collides).toBe(Boolean(sc.collides[k]))
      expect(c.feasible).toBe(Boolean(sc.feasible[k]))
      close(c.endDistance, sc.endDistance[k]!, 1e-9)
      const end = c.path[c.path.length - 1]!
      close(end[0], sc.endX[k]!, 1e-9)
      close(end[1], sc.endY[k]!, 1e-9)
      close(c.rawScore, sc.rawScore[k]!, 1e-9)
      expect(c.score).toBe(c.feasible ? c.rawScore : -Infinity)
    })
    expect(result.best).toBe(sc.best)
    expect(result.blocked).toBe(sc.blocked)
    close(result.command.v, sc.command[0], 1e-12)
    close(result.command.w, sc.command[1], 1e-12)
    expect(result.collisions).toBe(sc.collisions)
    expect(result.tooClose).toBe(sc.tooClose)
    expect(result.used).toHaveLength(sc.used)
  })

  it("measures the paper's dist(v, ω) like the Octave walk along the arc", () => {
    const { sc, robot, result } = scenario(name)
    let discarded = 0
    result.candidates.forEach((c, k) => {
      const d = arcDistanceToContact(
        [0, 0, 0],
        c.v,
        c.w,
        result.used,
        robot.bodyRadius
      )
      const ref = sc.arcDistance[k]
      if (ref === null || ref === undefined) expect(d).toBe(Infinity)
      else close(d, ref, 1e-7)
      if (!(c.v <= stoppableSpeed(d, robot.accV))) discarded++
    })
    expect(discarded).toBe(sc.paperDiscarded)
  })
})

describe("numbers the lesson quotes", () => {
  it("page 81: window, 105 candidates, 56 discarded, command (0.4, -0.3)", () => {
    const { result } = scenario("deck")
    expect(result.window.vLo.toFixed(3)).toBe("0.300")
    expect(result.window.vHi).toBe(0.5)
    expect(result.window.wLo.toFixed(3)).toBe("-0.300")
    expect(result.window.wHi.toFixed(3)).toBe("0.300")
    expect(result.candidates).toHaveLength(105)
    expect([result.collisions, result.tooClose]).toEqual([28, 28])
    expect(result.command.v.toFixed(3)).toBe("0.400")
    expect(result.command.w.toFixed(3)).toBe("-0.300")
    const best = result.candidates[result.best]!
    expect(best.clearance.toFixed(3)).toBe("0.106")
    expect(best.endDistance.toFixed(3)).toBe("1.927")
    expect(best.rawScore.toFixed(3)).toBe("-1.703")
    // The runner-up (ω -0.257) is only 0.0002 behind.
    const scores = result.candidates
      .filter((c) => c.feasible)
      .map((c) => c.score)
    scores.sort((a, b) => b - a)
    expect((scores[0]! - scores[1]!).toFixed(4)).toBe("0.0002")
    // Survivors: all of v 0.300, 0.333, 0.367; at v 0.400 only |ω| ≥ 0.214 below, 0.300 above.
    const feasibleByV = result.vs.map(
      (_, iv) =>
        result.candidates.filter((c) => c.iv === iv && c.feasible).length
    )
    expect(feasibleByV).toEqual([15, 15, 15, 4, 0, 0, 0])
  })

  it("two discarded candidates and why", () => {
    const { robot, result } = scenario("deck")
    const straight = result.candidates.find((c) => c.iv === 6 && c.iw === 7)!
    expect(straight.v).toBe(0.5)
    expect(straight.w).toBe(0)
    expect(straight.collides).toBe(true)
    expect(straight.clearance.toFixed(3)).toBe("-0.096")
    const d = arcDistanceToContact(
      [0, 0, 0],
      straight.v,
      straight.w,
      result.used,
      robot.bodyRadius
    )
    expect(d.toFixed(3)).toBe("0.653")
    expect(brakingDistance(0.5, robot.accV)).toBe(0.125)
    const near = result.candidates.find((c) => c.iv === 4 && c.iw === 0)!
    expect(near.v.toFixed(3)).toBe("0.433")
    expect(near.w.toFixed(3)).toBe("-0.300")
    expect(near.tooClose).toBe(true)
    expect(near.clearance.toFixed(3)).toBe("0.067")
    expect(stoppableSpeed(near.clearance, robot.accV).toFixed(3)).toBe("0.365")
    expect(stoppableSpeed(0.1, 1).toFixed(3)).toBe("0.447")
  })

  it("variations the exercise asks for", () => {
    const below = scenario("pillar-below").result
    expect(below.command.w.toFixed(3)).toBe("0.300")
    const slow = scenario("slow").result
    expect(slow.window.vLo.toFixed(3)).toBe("0.100")
    expect(slow.collisions + slow.tooClose).toBe(0)
    expect([slow.command.v.toFixed(3), slow.command.w.toFixed(3)]).toEqual([
      "0.300",
      "-0.171",
    ])
    const accV = scenario("acc-v-2").result
    expect([accV.window.vLo.toFixed(3), accV.window.vHi.toFixed(3)]).toEqual([
      "0.200",
      "0.500",
    ])
    expect([accV.collisions, accV.tooClose]).toEqual([24, 6])
    const horizon = scenario("horizon-3").result
    expect([horizon.collisions, horizon.tooClose]).toEqual([99, 5])
    expect([
      horizon.command.v.toFixed(3),
      horizon.command.w.toFixed(3),
    ]).toEqual(["0.300", "-0.300"])
    const short = scenario("horizon-0.5").result
    expect(short.collisions + short.tooClose).toBe(0)
    const blocked = scenario("blocked").result
    expect(blocked.blocked).toBe(true)
    expect(blocked.command).toEqual({ v: 0, w: 0 })
    const clipped = scenario("clipped").result
    expect([clipped.window.vLo, clipped.window.wHi]).toEqual([0, 1.5])
  })

  it("the paper's test keeps all 105 in the page 81 scene", () => {
    expect(scenario("deck").sc.paperDiscarded).toBe(0)
  })
})

describe("rollout and motion", () => {
  it("the book's Euler rollout stays on a circle within 0.01 % of v/ω", () => {
    const robot = DECK_DWA
    const [v, w] = [0.4, -0.3]
    const path = dwaRollout(robot, [0, 0, 0], v, w)
    expect(path).toHaveLength(15)
    // Chords of length v·dt turning by ω·dt: vertices of a circle of this radius.
    const dt = robot.rollStep
    const chordRadius = (v * dt) / 2 / Math.sin((Math.abs(w) * dt) / 2)
    const exact = Math.abs(v / w)
    expect(Math.abs(chordRadius - exact) / exact).toBeLessThan(1e-4)
  })

  it("advanceUnicycle integrates Modern Robotics Eq. (13.18)", () => {
    const start = [0.2, -0.1, 0.3] as const
    const [v, w, t] = [0.4, 0.5, 1.0]
    const n = 20000
    let x = start[0]
    let y = start[1]
    for (let i = 0; i < n; i++) {
      // midpoint rule for x' = v cos θ, y' = v sin θ, θ' = ω
      const th = start[2] + w * ((i + 0.5) * (t / n))
      x += v * Math.cos(th) * (t / n)
      y += v * Math.sin(th) * (t / n)
    }
    const p = advanceUnicycle(start, v, w, t)
    close(p[0], x, 1e-9)
    close(p[1], y, 1e-9)
    close(p[2], start[2] + w * t, 1e-15)
  })

  it("the paper's Eqs. (7) and (9) as printed have the opposite sign of the integral (5)", () => {
    const [th0, v, w, t] = [0.3, 0.4, 0.5, 1.0]
    const p = advanceUnicycle([0, 0, th0], v, w, t)
    const printed7 = (v / w) * (Math.sin(th0) - Math.sin(th0 + w * t))
    const printed9 = -(v / w) * (Math.cos(th0) - Math.cos(th0 + w * t))
    close(p[0], -printed7, 1e-15)
    close(p[1], -printed9, 1e-15)
    expect(Math.sign(p[0])).not.toBe(Math.sign(printed7))
  })

  it("the window of Eq. (15) is centred on the current velocity unless a limit clips it", () => {
    const w = dynamicWindow(DECK_DWA, 0.25, 0.2)
    close((w.vLo + w.vHi) / 2, 0.25, 1e-15)
    close((w.wLo + w.wHi) / 2, 0.2, 1e-15)
    const top = dynamicWindow({ ...DECK_DWA, accV: 2 }, 0.4, 0)
    expect([top.vLo.toFixed(3), top.vHi]).toEqual(["0.200", 0.5])
  })
})

describe("the step button's run", () => {
  it("follows the Octave run to the goal", () => {
    const S = DECK_DWA_SCENE
    const obstacles = circlePoints(
      S.pillarCenter,
      S.pillarRadius,
      S.pillarPoints
    )
    const run = simulateDwa(
      DECK_DWA,
      { cycle: 0, pose: S.start, v: S.v0, w: S.w0 },
      S.goal,
      obstacles,
      200,
      0.1
    )
    const ref = fixture.run
    expect(run.states).toHaveLength(ref.cycle.length)
    run.states.forEach((s, i) => {
      expect(s.cycle).toBe(ref.cycle[i])
      close(s.pose[0], ref.x[i]!, 1e-9)
      close(s.pose[1], ref.y[i]!, 1e-9)
      close(s.pose[2], ref.th[i]!, 1e-9)
      close(s.v, ref.v[i]!, 1e-12)
      close(s.w, ref.w[i]!, 1e-12)
    })
    expect(run.discarded).toEqual(ref.discarded)
    expect(run.blocked.map(Number)).toEqual(ref.blocked)
    expect(run.arrived).toBe(ref.arrived)
    close(run.minClearance, ref.minClearance, 1e-9)
    // Quoted in the lesson.
    expect(run.states.length - 1).toBe(79)
    expect(run.minClearance.toFixed(3)).toBe("0.047")
    expect(run.discarded.slice(0, 3)).toEqual([56, 44, 32])
    const second = run.states[1]!
    expect([second.v.toFixed(3), second.w.toFixed(3)]).toEqual([
      "0.400",
      "-0.300",
    ])
    const third = run.states[2]!
    expect([third.v.toFixed(3), third.w.toFixed(3)]).toEqual([
      "0.500",
      "-0.600",
    ])
  })
})
