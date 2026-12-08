import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import {
  CSPACE_DEFAULT_CONFIG,
  CSPACE_K,
  CSPACE_OBSTACLES,
  CSPACE_PRESETS,
  TWO_LINK_ARM,
  aStar,
  admissibilityCheck,
  armDiskClearance,
  armHitsDisk,
  components,
  consistencyCheck,
  costKey,
  downhillPath,
  freeMask,
  graphAStar,
  gridAngle,
  gridCoords,
  gridDelta,
  gridDistance,
  gridIndex,
  heuristic,
  INCONSISTENT_EXAMPLE,
  obstacleDistance,
  obstacleGrid,
  pathCost,
  segmentPointDistance,
  twoLinkPoints,
  wavefront,
  type AStarOptions,
  type Connectivity,
  type DistanceMetric,
  type HeuristicKind,
  type SearchHeuristic,
} from "../src/index"

/* -------------------------------- Fixture --------------------------------- */

interface ComponentCase {
  wrap: boolean
  connectivity: Connectivity
  count: number
  sizes: number[]
  labels: number[]
}

interface WaveCase {
  preset: PresetName
  goal: number
  wrap: boolean
  connectivity: Connectivity
  cost: (number | null)[]
}

interface DistanceCase {
  wrap: boolean
  metric: DistanceMetric
  dist: number[]
}

interface RunCase {
  preset: PresetName
  start: number
  goal: number
  wrap: boolean
  connectivity: Connectivity
  heuristic: SearchHeuristic
  heuristicWrap: boolean
  weight: number
  maxExpansions: number
  found: boolean
  cost: number | null
  path: number[]
  expanded: number[]
  open: number[]
}

interface AdmissibilityCase {
  preset: PresetName
  goal: number
  connectivity: Connectivity
  heuristic: SearchHeuristic
  heuristicWrap: boolean
  weight: number
  admissible: boolean
  maxExcess: number
  worstNode: number
  overCount: number
  checked: number
}

interface PairCase {
  preset: PresetName
  kind: HeuristicKind
  square: number
  torus: number
}

interface ConsistencyCase {
  preset: PresetName
  goal: number
  connectivity: Connectivity
  heuristic: SearchHeuristic
  heuristicWrap: boolean
  weight: number
  consistent: boolean
  violations: number
  maxViolation: number
  worstEdge: number[]
  checked: number
}

interface DownhillCase {
  preset: PresetName
  start: number
  goal: number
  connectivity: Connectivity
  path: number | number[]
}

interface GraphRun {
  reopen: boolean
  found: boolean
  path: number[]
  cost: number
  expanded: number[]
}

type PresetName = keyof typeof CSPACE_PRESETS

const here = dirname(fileURLToPath(import.meta.url))
const fixture = JSON.parse(
  readFileSync(join(here, "..", "fixtures", "cspace.json"), "utf8")
) as {
  octaveVersion: string
  k: number
  arm: { L1: number; L2: number; linkRadius: number }
  disks: number[]
  presets: number[]
  defaultConfig: number[]
  minClearance: number
  grid: number[]
  freeCount: number
  perObstacle: number[]
  overlapCount: number
  components: ComponentCase[]
  wavefronts: WaveCase[]
  distanceTransforms: DistanceCase[]
  astar: RunCase[]
  admissibility: AdmissibilityCase[]
  consistency: ConsistencyCase[]
  downhill: DownhillCase[]
  graphExample: GraphRun[]
  pairDistances: PairCase[]
}

const K = CSPACE_K
const grid = obstacleGrid(K, TWO_LINK_ARM, CSPACE_OBSTACLES)
const free = freeMask(grid)
const node = (p: readonly [number, number]) => gridIndex(p[0], p[1], K)
const deg = (idx: number) => gridCoords(idx, K).map((i) => i * 10)
const nullToInf = (v: number | null) => (v === null ? Infinity : v)
/** Octave writes a vector of one element as a plain number. */
const list = (v: number | number[]): number[] => (Array.isArray(v) ? v : [v])

function expectClose(actual: ArrayLike<number>, expected: number[]) {
  expect(actual.length).toBe(expected.length)
  for (let i = 0; i < expected.length; i++) {
    const a = actual[i]!
    const e = expected[i]!
    if (e === Infinity) expect(a).toBe(Infinity)
    else expect(Math.abs(a - e)).toBeLessThan(1e-12)
  }
}

function search(
  preset: PresetName,
  connectivity: Connectivity,
  heuristic: SearchHeuristic,
  extra: Partial<AStarOptions> = {}
) {
  const p = CSPACE_PRESETS[preset]
  return aStar(free, K, node(p.start), node(p.goal), {
    wrap: true,
    connectivity,
    heuristic,
    heuristicWrap: true,
    ...extra,
  })
}

function count(predicate: (bits: number) => boolean): number {
  return grid.reduce((n, bits) => (predicate(bits) ? n + 1 : n), 0)
}

/* ------------------------- Agreement with Octave -------------------------- */

describe("C-space of the 2R arm against Octave (FKinSpace)", () => {
  it("uses the same scenario as the Octave script", () => {
    expect(fixture.k).toBe(K)
    expect(fixture.arm).toEqual(TWO_LINK_ARM)
    expect(fixture.disks).toEqual(
      CSPACE_OBSTACLES.flatMap((d) => [d.x, d.y, d.r])
    )
    expect(fixture.presets).toEqual(
      (["seam", "near", "blocked"] as const).flatMap((name) => [
        ...CSPACE_PRESETS[name].start,
        ...CSPACE_PRESETS[name].goal,
      ])
    )
    expect(fixture.defaultConfig).toEqual(CSPACE_DEFAULT_CONFIG)
  })

  it("obstacle bit grid matches bit for bit", () => {
    expect(Array.from(grid)).toEqual(fixture.grid)
    expect(count((b) => b === 0)).toBe(fixture.freeCount)
  })

  it("connected components match for torus and square, 4 and 8 neighbours", () => {
    expect(fixture.components).toHaveLength(4)
    for (const c of fixture.components) {
      const mine = components(free, K, c)
      expect(mine.count).toBe(c.count)
      expect(mine.sizes).toEqual(list(c.sizes))
      expect(Array.from(mine.labels)).toEqual(c.labels)
    }
  })

  it("wavefront cost-to-go matches for every preset goal", () => {
    expect(fixture.wavefronts).toHaveLength(12)
    for (const w of fixture.wavefronts) {
      const mine = wavefront(free, K, w.goal, w)
      expectClose(mine, w.cost.map(nullToInf))
      if (w.connectivity === 4) {
        expect(Array.from(mine)).toEqual(w.cost.map(nullToInf))
      }
    }
  })

  it("distance transforms match", () => {
    expect(fixture.distanceTransforms).toHaveLength(6)
    for (const d of fixture.distanceTransforms) {
      expectClose(obstacleDistance(free, K, d), d.dist)
    }
  })

  it("A* matches: found, path, cost, expanded order and OPEN", () => {
    expect(fixture.astar).toHaveLength(104)
    for (const r of fixture.astar) {
      const mine = aStar(free, K, r.start, r.goal, {
        wrap: r.wrap,
        connectivity: r.connectivity,
        heuristic: r.heuristic,
        heuristicWrap: r.heuristicWrap,
        weight: r.weight,
        maxExpansions: r.maxExpansions < 0 ? undefined : r.maxExpansions,
      })
      const label = `${r.preset} ${r.connectivity} ${r.heuristic} ${r.heuristicWrap} w=${r.weight} max=${r.maxExpansions}`
      expect(mine.found, label).toBe(r.found)
      expect(mine.path, label).toEqual(list(r.path))
      expect(mine.expanded, label).toEqual(list(r.expanded))
      expect(mine.open, label).toEqual(list(r.open))
      if (r.cost === null) expect(mine.cost).toBe(Infinity)
      else expect(Math.abs(mine.cost - r.cost), label).toBeLessThan(1e-12)
    }
  })

  it("admissibility checks match", () => {
    expect(fixture.admissibility).toHaveLength(492)
    for (const a of fixture.admissibility) {
      const mine = admissibilityCheck(free, K, a.goal, {
        wrap: true,
        connectivity: a.connectivity,
        heuristic: a.heuristic,
        heuristicWrap: a.heuristicWrap,
        weight: a.weight,
      })
      const label = `${a.preset} ${a.connectivity} ${a.heuristic} ${a.heuristicWrap} w=${a.weight}`
      expect(mine.admissible, label).toBe(a.admissible)
      expect(mine.overCount, label).toBe(a.overCount)
      expect(mine.checked, label).toBe(a.checked)
      expect(mine.worstNode, label).toBe(a.worstNode < 0 ? null : a.worstNode)
      expect(Math.abs(mine.maxExcess - a.maxExcess), label).toBeLessThan(1e-12)
    }
  })

  it("start-goal distances match", () => {
    for (const p of fixture.pairDistances) {
      const { start, goal } = CSPACE_PRESETS[p.preset]
      for (const wrap of [false, true]) {
        const d = gridDistance(p.kind, node(start), node(goal), K, wrap)
        expect(Math.abs(d - (wrap ? p.torus : p.square))).toBeLessThan(1e-12)
      }
    }
  })

  it("consistency checks match", () => {
    expect(fixture.consistency).toHaveLength(114)
    for (const c of fixture.consistency) {
      const mine = consistencyCheck(free, K, c.goal, {
        wrap: true,
        connectivity: c.connectivity,
        heuristic: c.heuristic,
        heuristicWrap: c.heuristicWrap,
        weight: c.weight,
      })
      const label = `${c.preset} ${c.connectivity} ${c.heuristic} ${c.heuristicWrap} w=${c.weight}`
      expect(mine.consistent, label).toBe(c.consistent)
      expect(mine.violations, label).toBe(c.violations)
      expect(mine.checked, label).toBe(c.checked)
      expect(mine.worstEdge, label).toEqual(
        c.worstEdge[0]! < 0 ? null : c.worstEdge
      )
      expect(Math.abs(mine.maxViolation - c.maxViolation), label).toBeLessThan(
        1e-12
      )
    }
  })

  it("downhill walks on the wavefront match", () => {
    expect(fixture.downhill).toHaveLength(6)
    for (const d of fixture.downhill) {
      const options = { wrap: true, connectivity: d.connectivity }
      const dist = wavefront(free, K, d.goal, options)
      const mine = downhillPath(dist, free, K, d.start, options)
      expect(mine, `${d.preset} ${d.connectivity}`).toEqual(list(d.path))
      if (mine.length > 0) {
        expect(mine[mine.length - 1]).toBe(d.goal)
        expect(Math.abs(pathCost(mine, K) - dist[d.start]!)).toBeLessThan(1e-12)
      }
    }
  })

  it("regression graph: A* without reopening misses the optimum", () => {
    const g = INCONSISTENT_EXAMPLE
    const runs = [
      graphAStar(4, g.edges, g.h, g.start, g.goal, false),
      graphAStar(4, g.edges, g.h, g.start, g.goal, true),
      graphAStar(4, g.edges, [0, 0, 0, 0], g.start, g.goal, false),
    ]
    expect(fixture.graphExample).toHaveLength(3)
    runs.forEach((mine, i) => {
      const ref = fixture.graphExample[i]!
      expect(mine.found).toBe(ref.found)
      expect(mine.path).toEqual(ref.path)
      expect(mine.expanded).toEqual(ref.expanded)
      expect(mine.cost).toBe(ref.cost)
    })
    expect(runs.map((r) => r.cost)).toEqual([8, 7, 7])
  })
})
