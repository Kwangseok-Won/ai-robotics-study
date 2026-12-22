/**
 * A* on a small graph, one pass of its loop at a time: Modern Robotics (May 2017
 * preprint), Section 10.2.4.1, pages 365 and 366, and Algorithm 10.1, page 367.
 * graphAStar in cspace.ts runs the same search and returns only its result. This module
 * keeps OPEN, CLOSED, past_cost and parent after every pass, for a figure that shows them.
 */

import type { Vec2 } from "./camera"
import {
  INCONSISTENT_EXAMPLE,
  costKey,
  costLess,
  graphAStar,
  type GraphEdge,
} from "./cspace"

export interface SearchGraph {
  names: readonly string[]
  /** Where the figure draws the nodes. */
  positions: readonly Vec2[]
  /** Undirected edges with positive costs. */
  edges: readonly GraphEdge[]
  /** heuristic_cost_to_go of every node. */
  h: readonly number[]
  start: number
  goal: number
}

/** Straight-line distance from every node to the goal. */
export function straightLineToGoal(
  positions: readonly Vec2[],
  goal: number
): number[] {
  const [gx, gy] = positions[goal]!
  return positions.map(([x, y]) => {
    const dx = x - gx
    const dy = y - gy
    return Math.sqrt(dx * dx + dy * dy)
  })
}

/**
 * Positions of our own. The transcript of the video gives only the distances to node 6:
 * 20 from node 1 and 10 from nodes 2 to 5, which therefore lie on a circle around it.
 * Every edge is at least as long as the straight line between its nodes, because a road
 * may be winding.
 */
const VIDEO_POSITIONS: readonly Vec2[] = [
  [-20, 0],
  [2.8, 9.6],
  [-6, 8],
  [-9.6, -2.8],
  [-6, -8],
  [0, 0],
]

/**
 * The six-node graph of the video on Section 10.2.4. Its transcript states every number
 * that the search uses, except the cost between nodes 2 and 3: VIDEO_OWN_EDGE marks that
 * edge, and its cost is ours. Any cost above 2 gives the same search, because the search
 * ends before it takes node 2 from OPEN.
 */
export const VIDEO_GRAPH: SearchGraph = {
  names: ["1", "2", "3", "4", "5", "6"],
  positions: VIDEO_POSITIONS,
  edges: [
    { a: 0, b: 2, cost: 18 },
    { a: 0, b: 3, cost: 12 },
    { a: 0, b: 4, cost: 30 },
    { a: 1, b: 2, cost: 12 },
    { a: 2, b: 5, cost: 15 },
    { a: 3, b: 4, cost: 8 },
    { a: 3, b: 5, cost: 20 },
    { a: 4, b: 5, cost: 10 },
  ],
  h: straightLineToGoal(VIDEO_POSITIONS, 5),
  start: 0,
  goal: 5,
}

/** Index in VIDEO_GRAPH.edges of the edge whose cost the transcript leaves out. */
export const VIDEO_OWN_EDGE = 3

/** The lesson's counterexample, whose heuristic is admissible but not consistent. */
export const COUNTEREXAMPLE_GRAPH: SearchGraph = {
  ...INCONSISTENT_EXAMPLE,
  positions: [
    [0, 0],
    [9, 0],
    [4.5, 5],
    [15, 0],
  ],
}

/** What lines 9 to 14 do with one neighbour of the current node. */
export type CheckOutcome =
  /** Line 9: the neighbour is in CLOSED, so the loop passes over it. */
  | "closed"
  /** Line 11 holds: lines 12 to 14 write the new cost and parent. */
  | "cheaper"
  /** Line 11 fails: the path known so far costs as little or less. */
  | "kept"
  /** Only with reopen: a cheaper path moves the neighbour from CLOSED back to OPEN. */
  | "reopened"

export interface NeighbourCheck {
  nbr: number
  /** Cost of the edge from the current node. */
  cost: number
  /** past_cost[current] + cost, line 10. */
  tentative: number
  /** past_cost and parent of the neighbour before this check. */
  known: number
  knownParent: number | null
  outcome: CheckOutcome
}

export interface SearchStep {
  /** Node that this pass took from OPEN; null for the state after lines 1 and 2. */
  current: number | null
  /** The neighbours in the order of their numbers; empty when current is the goal. */
  checks: readonly NeighbourCheck[]
  /** OPEN in its sorted order. */
  open: readonly number[]
  /** CLOSED in the order in which the nodes entered it. */
  closed: readonly number[]
  pastCost: readonly number[]
  parent: readonly (number | null)[]
  /** Line 6: the node taken from OPEN is the goal. */
  found: boolean
}

/** est_total_cost of a node: past_cost + heuristic_cost_to_go. */
export const estTotalCost = (
  graph: SearchGraph,
  step: SearchStep,
  node: number
): number => step.pastCost[node]! + graph.h[node]!

/**
 * The state before the first pass and after every pass of Algorithm 10.1. OPEN is sorted
 * by est_total_cost; the textbook leaves ties open, and the lesson takes the smaller h
 * first, then the smaller number. With reopen, a cheaper path to a node in CLOSED moves
 * that node back to OPEN, which line 9 of the textbook does not do.
 */
export function traceGraphSearch(
  graph: SearchGraph,
  { reopen = false }: { reopen?: boolean } = {}
): SearchStep[] {
  const { edges, h, start, goal } = graph
  const pastCost = h.map(() => Infinity)
  const parent = h.map((): number | null => null)
  let open = [start]
  let closed: number[] = []
  pastCost[start] = 0

  const order = (a: number, b: number) =>
    costKey(pastCost[a]! + h[a]!) - costKey(pastCost[b]! + h[b]!) ||
    costKey(h[a]!) - costKey(h[b]!) ||
    a - b
  const roads = (node: number) =>
    edges
      .filter((e) => e.a === node || e.b === node)
      .map((e) => ({ nbr: e.a === node ? e.b : e.a, cost: e.cost }))
      .sort((p, q) => p.nbr - q.nbr)

  const steps: SearchStep[] = []
  const record = (
    current: number | null,
    checks: readonly NeighbourCheck[],
    found: boolean
  ) =>
    steps.push({
      current,
      checks,
      open: [...open],
      closed: [...closed],
      pastCost: [...pastCost],
      parent: [...parent],
      found,
    })

  record(null, [], false)
  while (open.length > 0) {
    const current = open.shift()!
    closed.push(current)
    if (current === goal) {
      record(current, [], true)
      break
    }
    const checks = roads(current).map(({ nbr, cost }): NeighbourCheck => {
      const known = pastCost[nbr]!
      const knownParent = parent[nbr]!
      const tentative = pastCost[current]! + cost
      const cheaper = costLess(tentative, known)
      const done = closed.includes(nbr)
      let outcome: CheckOutcome = done ? "closed" : "kept"
      if (cheaper && (!done || reopen)) {
        outcome = done ? "reopened" : "cheaper"
        pastCost[nbr] = tentative
        parent[nbr] = current
        closed = closed.filter((node) => node !== nbr)
        open = [...open.filter((node) => node !== nbr), nbr].sort(order)
      }
      return { nbr, cost, tentative, known, knownParent, outcome }
    })
    record(current, checks, false)
  }
  return steps
}

/** The nodes from the start to `node`, found by following the parents back. */
export function routeTo(
  parent: readonly (number | null)[],
  node: number
): number[] {
  const route = [node]
  for (let p = parent[node]!; p !== null; p = parent[p]!) route.unshift(p)
  return route
}

/** The shortest path and its cost: with h = 0 the search is Dijkstra's algorithm. */
export function shortestRoute(graph: SearchGraph): {
  path: number[]
  cost: number
} {
  const { edges, h, start, goal } = graph
  const zero = h.map(() => 0)
  const { path, cost } = graphAStar(h.length, edges, zero, start, goal)
  return { path, cost }
}
