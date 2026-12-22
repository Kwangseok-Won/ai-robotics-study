import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import type { Vec2 } from "../src/camera"
import { graphAStar } from "../src/cspace"
import {
  COUNTEREXAMPLE_GRAPH,
  VIDEO_GRAPH,
  VIDEO_OWN_EDGE,
  estTotalCost,
  routeTo,
  shortestRoute,
  traceGraphSearch,
  type SearchGraph,
  type SearchStep,
} from "../src/graph-search"

interface Run {
  reopen: boolean
  found: boolean
  cost: number | null
  path: number[]
  steps: {
    current: number
    open: number[]
    closed: number[]
    past: (number | null)[]
    parent: number[]
  }[]
}

interface Case {
  edges: [number, number, number][]
  h: number[]
  start: number
  goal: number
  toGo: (number | null)[]
  best: number[]
  admissible: boolean
  consistent: boolean
  runs: Run[]
}

const fixture = JSON.parse(
  readFileSync(
    new URL("../fixtures/graph-search.json", import.meta.url),
    "utf8"
  )
) as { video: Case; counterexample: Case; random: Case[] }

const graphOf = (c: Case): SearchGraph => ({
  names: c.h.map((_, i) => String(i)),
  positions: c.h.map((): Vec2 => [0, 0]),
  edges: c.edges.map(([a, b, cost]) => ({ a, b, cost })),
  h: c.h,
  start: c.start,
  goal: c.goal,
})

/** The graph of the figure must be the graph that Octave searched. */
const expectSameGraph = (graph: SearchGraph, c: Case) => {
  expect(graph.edges.map((e) => [e.a, e.b, e.cost])).toEqual(c.edges)
  expect(graph.h).toEqual(c.h)
  expect([graph.start, graph.goal]).toEqual([c.start, c.goal])
}

/** A step in the notation of the fixture. */
const plain = (s: SearchStep) => ({
  current: s.current ?? -1,
  open: s.open,
  closed: s.closed,
  past: s.pastCost.map((v) => (v === Infinity ? null : v)),
  parent: s.parent.map((v) => v ?? -1),
})

/** OPEN and CLOSED as the figure and the lesson write them, "4 (22), 3 (28)". */
const openText = (graph: SearchGraph, s: SearchStep) =>
  s.open
    .map((node) => `${graph.names[node]} (${estTotalCost(graph, s, node)})`)
    .join(", ")
const names = (graph: SearchGraph, nodes: readonly number[]) =>
  nodes.map((node) => graph.names[node]).join(" → ")

describe("traceGraphSearch against Octave", () => {
  const cases = [fixture.video, fixture.counterexample, ...fixture.random]

  it("gives the same OPEN, CLOSED, past_cost and parent after every pass", () => {
    expect(cases).toHaveLength(30)
    let missed = 0
    for (const [i, c] of cases.entries()) {
      const graph = graphOf(c)
      for (const run of c.runs) {
        const label = `case ${i}, reopen ${run.reopen}`
        const steps = traceGraphSearch(graph, { reopen: run.reopen })
        expect(steps.map(plain), label).toEqual(run.steps)
        const last = steps[steps.length - 1]!
        expect(last.found, label).toBe(run.found)
        if (!run.found) continue
        expect(routeTo(last.parent, c.goal), label).toEqual(run.path)
        expect(last.pastCost[c.goal], label).toBe(run.cost)
        // An admissible heuristic guarantees the least cost only when nodes may be
        // opened again, or when the heuristic is consistent.
        const least = c.toGo[c.start]!
        if (run.reopen || c.consistent) expect(run.cost, label).toBe(least)
        else if (run.cost! > least) missed++
      }
    }
    expect(missed).toBe(9)
  })

  it("ends like graphAStar and finds the cheapest cost with h = 0", () => {
    for (const [i, c] of cases.entries()) {
      const graph = graphOf(c)
      for (const reopen of [false, true]) {
        const steps = traceGraphSearch(graph, { reopen })
        const mine = graphAStar(
          c.h.length,
          graph.edges,
          c.h,
          c.start,
          c.goal,
          reopen
        )
        expect(steps.slice(1).map((s) => s.current)).toEqual(mine.expanded)
        expect(steps[steps.length - 1]!.found).toBe(mine.found)
      }
      expect(shortestRoute(graph).cost, `case ${i}`).toBe(
        c.toGo[c.start] ?? Infinity
      )
    }
  })

  it("explains every change of past_cost by one check of a neighbour", () => {
    for (const c of cases) {
      for (const { reopen } of c.runs) {
        const steps = traceGraphSearch(graphOf(c), { reopen })
        for (const [k, step] of steps.entries()) {
          if (k === 0) continue
          const before = [...steps[k - 1]!.pastCost]
          for (const check of step.checks) {
            expect(check.known).toBe(before[check.nbr])
            expect(check.tentative).toBe(before[step.current!]! + check.cost)
            const written =
              check.outcome === "cheaper" || check.outcome === "reopened"
            if (written) before[check.nbr] = check.tentative
            else if (check.outcome === "kept")
              expect(check.tentative).toBeGreaterThanOrEqual(check.known)
          }
          expect(before).toEqual(step.pastCost)
        }
      }
    }
  })
})

describe("the graph of the video on Section 10.2.4", () => {
  const steps = traceGraphSearch(VIDEO_GRAPH)

  it("has the distances and costs that the transcript states", () => {
    expectSameGraph(VIDEO_GRAPH, fixture.video)
    expect(VIDEO_GRAPH.h).toEqual([20, 10, 10, 10, 10, 0])
    expect(VIDEO_GRAPH.edges[VIDEO_OWN_EDGE]).toEqual({ a: 1, b: 2, cost: 12 })
    // A road may be winding, so no edge is shorter than the straight line.
    for (const { a, b, cost } of VIDEO_GRAPH.edges) {
      const [p, q] = [VIDEO_GRAPH.positions[a]!, VIDEO_GRAPH.positions[b]!]
      expect(Math.hypot(p[0] - q[0], p[1] - q[1])).toBeLessThanOrEqual(cost)
    }
    expect([fixture.video.admissible, fixture.video.consistent]).toEqual([
      true,
      true,
    ])
  })

  it("runs as the transcript tells it", () => {
    const open = steps.map((s) => openText(VIDEO_GRAPH, s))
    expect(open).toEqual([
      "1 (20)",
      "4 (22), 3 (28), 5 (40)",
      "3 (28), 5 (30), 6 (32)",
      "5 (30), 6 (32), 2 (40)",
      "6 (30), 2 (40)",
      "2 (40)",
    ])
    expect(steps[5]!.closed.map((n) => VIDEO_GRAPH.names[n])).toEqual([
      ..."14356",
    ])
    // Pass 2: node 5 becomes cheaper, and the goal enters OPEN with 32.
    expect(steps[2]!.checks).toEqual([
      expect.objectContaining({ nbr: 0, outcome: "closed" }),
      {
        nbr: 4,
        cost: 8,
        tentative: 20,
        known: 30,
        knownParent: 0,
        outcome: "cheaper",
      },
      {
        nbr: 5,
        cost: 20,
        tentative: 32,
        known: Infinity,
        knownParent: null,
        outcome: "cheaper",
      },
    ])
    // Pass 3: 18 + 15 = 33 is not better than 32.
    expect(steps[3]!.checks[2]).toEqual({
      nbr: 5,
      cost: 15,
      tentative: 33,
      known: 32,
      knownParent: 3,
      outcome: "kept",
    })
    // Pass 4: the goal becomes cheaper through node 5.
    expect(steps[4]!.checks[2]).toEqual({
      nbr: 5,
      cost: 10,
      tentative: 30,
      known: 32,
      knownParent: 3,
      outcome: "cheaper",
    })
    expect(steps[5]!.found).toBe(true)
    expect(names(VIDEO_GRAPH, routeTo(steps[5]!.parent, 5))).toBe(
      "1 → 4 → 5 → 6"
    )
    expect(steps[5]!.pastCost[5]).toBe(30)
    expect(shortestRoute(VIDEO_GRAPH)).toEqual({ path: [0, 3, 4, 5], cost: 30 })
  })

  it("does not depend on our cost between nodes 2 and 3 above 2", () => {
    const order = (cost: number) =>
      traceGraphSearch({
        ...VIDEO_GRAPH,
        edges: VIDEO_GRAPH.edges.map((e, i) =>
          i === VIDEO_OWN_EDGE ? { ...e, cost } : e
        ),
      }).map((s) => s.current)
    for (const cost of [2.01, 3, 12, 100])
      expect(order(cost)).toEqual([null, 0, 3, 2, 4, 5])
    expect(order(2)).toEqual([null, 0, 3, 2, 1, 4, 5])
  })
})

describe("the counterexample of the lesson", () => {
  it("returns 8 although 7 is possible", () => {
    expectSameGraph(COUNTEREXAMPLE_GRAPH, fixture.counterexample)
    const { admissible, consistent } = fixture.counterexample
    expect([admissible, consistent]).toEqual([true, false])
    const steps = traceGraphSearch(COUNTEREXAMPLE_GRAPH)
    expect(steps.map((s) => openText(COUNTEREXAMPLE_GRAPH, s))).toEqual([
      "S (0)",
      "A (6), B (7)",
      "B (7), G (8)",
      "G (8)",
      "",
    ])
    // Pass 3: line 9 skips A although 3 + 2 = 5 is less than 6.
    expect(steps[3]!.checks[1]).toEqual({
      nbr: 1,
      cost: 2,
      tentative: 5,
      known: 6,
      knownParent: 0,
      outcome: "closed",
    })
    expect(names(COUNTEREXAMPLE_GRAPH, routeTo(steps[4]!.parent, 3))).toBe(
      "S → A → G"
    )
    expect(steps[4]!.pastCost[3]).toBe(8)
    const best = shortestRoute(COUNTEREXAMPLE_GRAPH)
    expect(names(COUNTEREXAMPLE_GRAPH, best.path)).toBe("S → B → A → G")
    expect(best.cost).toBe(7)
  })

  it("finds 7 in five passes when A may be opened again", () => {
    const steps = traceGraphSearch(COUNTEREXAMPLE_GRAPH, { reopen: true })
    expect(steps.map((s) => openText(COUNTEREXAMPLE_GRAPH, s))).toEqual([
      "S (0)",
      "A (6), B (7)",
      "B (7), G (8)",
      "A (5), G (8)",
      "G (7)",
      "",
    ])
    expect(steps[3]!.checks[1]!.outcome).toBe("reopened")
    const last = steps[5]!
    expect(names(COUNTEREXAMPLE_GRAPH, routeTo(last.parent, 3))).toBe(
      "S → B → A → G"
    )
    expect(last.pastCost[3]).toBe(7)
  })
})
