/**
 * Routes for a robot over the edges of a graph: every edge once (Euler), or every edge with
 * as few metres driven twice as possible (route inspection, Chinese postman problem).
 * Routes through every node once are in graph-routes-floor.ts and graph-routes-disc.ts.
 *
 * Nodes are numbers from 0 on. Edges are a list of pairs, because the matrix of Modern
 * Robotics section 10.2.3 has one number for two nodes and cannot hold two bridges between
 * the same places.
 */

export type Edge = readonly [number, number]

/** The nodes that a robot passes and the edges between them: one node more than edges. */
export interface Route {
  nodes: number[]
  edges: number[]
}

export const otherEnd = ([from, to]: Edge, node: number) =>
  node === from ? to : from

/** Number of edge ends at each node. */
export function degrees(count: number, edges: readonly Edge[]) {
  const degree = Array<number>(count).fill(0)
  for (const [from, to] of edges) {
    degree[from]!++
    degree[to]!++
  }
  return degree
}

export const oddNodes = (count: number, edges: readonly Edge[]) =>
  degrees(count, edges).flatMap((degree, node) => (degree % 2 ? [node] : []))

/** For each node the smallest node that can be reached from it. */
export function pieces(count: number, edges: readonly Edge[]) {
  const piece = Array.from({ length: count }, (_, node) => node)
  for (let changed = true; changed;) {
    changed = false
    for (const [from, to] of edges) {
      const least = Math.min(piece[from]!, piece[to]!)
      if (piece[from] === piece[to]) continue
      piece[from] = piece[to] = least
      changed = true
    }
  }
  return piece
}

/**
 * Is there a route over every edge once? All nodes that have an edge must hang together.
 * Without an odd node the route is closed, with two it leads from one of them to the other.
 */
export function eulerTest(count: number, edges: readonly Edge[]) {
  const piece = pieces(count, edges)
  if (new Set(edges.map(([from]) => piece[from])).size > 1) return "none"
  const odd = oddNodes(count, edges).length
  return odd === 0 ? "closed" : odd === 2 ? "open" : "none"
}

/** The nodes that a robot passes when it starts at one and takes these edges. */
export function nodesAlong(
  edges: readonly Edge[],
  start: number,
  taken: readonly number[]
) {
  const nodes = [start]
  for (const edge of taken) nodes.push(otherEnd(edges[edge]!, nodes.at(-1)!))
  return nodes
}

/** Edges at a node that are not used yet, in the order of the list. */
export const unusedAt = (
  edges: readonly Edge[],
  used: readonly number[],
  node: number,
  order: readonly number[] = edges.map((_, edge) => edge)
) => order.filter((edge) => edges[edge]!.includes(node) && !used.includes(edge))

/** Takes the first unused edge again and again until none is left at the place it is at. */
export function driveUntilStuck(
  edges: readonly Edge[],
  start: number,
  used: readonly number[] = [],
  order?: readonly number[]
): Route {
  const taken: number[] = []
  let node = start
  for (;;) {
    const [next] = unusedAt(edges, [...used, ...taken], node, order)
    if (next === undefined)
      return { nodes: nodesAlong(edges, start, taken), edges: taken }
    taken.push(next)
    node = otherEnd(edges[next]!, node)
  }
}

/** Puts a closed detour into a route, at the position where the detour starts and ends. */
export const splice = (route: Route, at: number, detour: Route): Route => ({
  nodes: [
    ...route.nodes.slice(0, at),
    ...detour.nodes,
    ...route.nodes.slice(at + 1),
  ],
  edges: [
    ...route.edges.slice(0, at),
    ...detour.edges,
    ...route.edges.slice(at),
  ],
})

/** Hierholzer's method: drive until stuck, then splice in detours until no edge is left. */
export function eulerRoute(edges: readonly Edge[], start: number) {
  let route = driveUntilStuck(edges, start)
  while (route.edges.length < edges.length) {
    const at = route.nodes.findIndex(
      (node) => unusedAt(edges, route.edges, node).length > 0
    )
    if (at < 0) break
    route = splice(
      route,
      at,
      driveUntilStuck(edges, route.nodes[at]!, route.edges)
    )
  }
  return route
}

interface Walks {
  /** Largest number of edges on one walk. */
  most: number
  /** Number of walks over all edges. */
  all: number
  /** Chance of a walk over all edges when each next edge is picked at random. */
  chance: number
}

/** Everything that can happen to a robot that starts at a node and never repeats an edge. */
export function allWalks(edges: readonly Edge[], start: number) {
  const seen = new Map<string, Walks>()
  const from = (node: number, used: number): Walks => {
    const key = `${node} ${used}`
    const known = seen.get(key)
    if (known) return known
    const next = edges.flatMap((edge, i) =>
      edge.includes(node) && !(used & (1 << i))
        ? [from(otherEnd(edge, node), used | (1 << i))]
        : []
    )
    const done = used === (1 << edges.length) - 1 ? 1 : 0
    const walks = {
      most: Math.max(0, ...next.map(({ most }) => most + 1)),
      all: next.reduce((sum, { all }) => sum + all, done),
      chance: next.reduce(
        (sum, { chance }) => sum + chance / next.length,
        done
      ),
    }
    seen.set(key, walks)
    return walks
  }
  return from(start, 0)
}

/** The lands of Königsberg: north bank, south bank, west island, east island. */
export const LANDS = 4
export const [NORTH, SOUTH, WEST, EAST] = [0, 1, 2, 3]

/** The seven bridges, then one more between the banks and one more between the islands. */
export const BRIDGES: readonly Edge[] = [
  [NORTH, WEST],
  [NORTH, WEST],
  [SOUTH, WEST],
  [SOUTH, WEST],
  [WEST, EAST],
  [NORTH, EAST],
  [SOUTH, EAST],
  [NORTH, SOUTH],
  [WEST, EAST],
]

/**
 * Four maps with 6 to 9 of these bridges. The order is the one in which a robot that drives
 * until it is stuck tries them.
 */
export const BRIDGE_MAPS = {
  6: [0, 1, 2, 3, 5, 6],
  7: [0, 1, 2, 3, 4, 5, 6],
  8: [4, 5, 7, 6, 0, 1, 2, 3],
  9: [5, 4, 0, 7, 6, 8, 1, 2, 3],
} as const

export type Point = readonly [number, number]

export interface Corridor {
  ends: Edge
  /** Corners of the corridor from its first to its second end, in metres. */
  points: readonly Point[]
  length: number
}

export interface Building {
  names: readonly string[]
  /** Junctions in metres, x to the right and y up. */
  places: readonly Point[]
  corridors: readonly Corridor[]
}

/** Corridors run along x or y, so their length is the sum of the steps in both. */
function building(
  places: Readonly<Record<string, Point>>,
  corridors: readonly (readonly [string, string, ...Point[]])[]
): Building {
  const names = Object.keys(places)
  return {
    names,
    places: Object.values(places),
    corridors: corridors.map(([from, to, ...corners]) => {
      const points = [places[from]!, ...corners, places[to]!]
      return {
        ends: [names.indexOf(from), names.indexOf(to)],
        points,
        length: points
          .slice(1)
          .reduce(
            (sum, [x, y], i) =>
              sum + Math.abs(x - points[i]![0]) + Math.abs(y - points[i]![1]),
            0
          ),
      }
    }),
  }
}

/** Four junctions on one corridor and three loops: all four are odd. */
export const HALL = building({ P: [0, 0], Q: [6, 0], R: [10, 0], S: [16, 0] }, [
  ["P", "Q"],
  ["Q", "R"],
  ["R", "S"],
  ["P", "S", [0, 5], [16, 5]],
  ["Q", "R", [6, -4], [10, -4]],
  ["P", "S", [0, -8], [16, -8]],
])

/** Three long corridors and four short ones around six rooms: six odd junctions. */
export const OFFICE = building(
  {
    A1: [0, 8],
    A2: [6, 8],
    A3: [10, 8],
    A4: [18, 8],
    B1: [0, 5],
    B2: [6, 5],
    B3: [10, 5],
    B4: [18, 5],
    C1: [0, 0],
    C2: [6, 0],
    C3: [10, 0],
    C4: [18, 0],
  },
  [
    ...["A", "B", "C"].flatMap((row) =>
      [1, 2, 3].map((i) => [`${row}${i}`, `${row}${i + 1}`] as const)
    ),
    ...[1, 2, 3, 4].flatMap((i) => [
      [`A${i}`, `B${i}`] as const,
      [`B${i}`, `C${i}`] as const,
    ]),
  ]
)

/** Shortest distance between all junctions, and the corridors on one such way. */
export function shortestWays({ places, corridors }: Building) {
  const count = places.length
  const distance = places.map((_, i) =>
    places.map((_, j) => (i === j ? 0 : Infinity))
  )
  const first = places.map(() => Array<number>(count).fill(-1))
  corridors.forEach(({ ends: [from, to], length }, corridor) => {
    if (length >= distance[from]![to]!) return
    distance[from]![to] = distance[to]![from] = length
    first[from]![to] = first[to]![from] = corridor
  })
  for (let over = 0; over < count; over++)
    for (let from = 0; from < count; from++)
      for (let to = 0; to < count; to++) {
        const length = distance[from]![over]! + distance[over]![to]!
        if (length >= distance[from]![to]!) continue
        distance[from]![to] = length
        first[from]![to] = first[from]![over]!
      }
  return {
    distance,
    way(from: number, to: number) {
      const way: number[] = []
      for (let node = from; node !== to;) {
        const corridor = first[node]![to]!
        way.push(corridor)
        node = otherEnd(corridors[corridor]!.ends, node)
      }
      return way
    },
  }
}

/** All ways to pair up an even number of nodes: 1, 3, 15, 105, ... of them. */
export function pairings(nodes: readonly number[]): Edge[][] {
  const [first, ...rest] = nodes
  if (first === undefined) return [[]]
  return rest.flatMap((partner) =>
    pairings(rest.filter((node) => node !== partner)).map((pairs) => [
      [first, partner] as const,
      ...pairs,
    ])
  )
}

/** Length of every corridor once. */
export const totalLength = ({ corridors }: Building) =>
  corridors.reduce((sum, { length }) => sum + length, 0)

/** Closed route over all corridors when the ways between these pairs are driven again. */
export function patrol(plan: Building, pairs: readonly Edge[]) {
  const { distance, way } = shortestWays(plan)
  const repeated = pairs.flatMap(([from, to]) => way(from, to))
  const extra = pairs.reduce((sum, [from, to]) => sum + distance[from]![to]!, 0)
  /** Corridor of every edge of the route: first all of them, then the repeated ones. */
  const corridorOf = [...plan.corridors.keys(), ...repeated]
  const edges = corridorOf.map((corridor) => plan.corridors[corridor]!.ends)
  const route =
    oddNodes(plan.places.length, edges).length === 0
      ? eulerRoute(edges, 0)
      : null
  return {
    repeated,
    extra,
    length: totalLength(plan) + extra,
    route: route && {
      nodes: route.nodes,
      corridors: route.edges.map((edge) => corridorOf[edge]!),
    },
  }
}

/** The pairing of all odd junctions that repeats the fewest metres. */
export function shortestPatrol(plan: Building) {
  const { distance } = shortestWays(plan)
  const metres = (pairs: readonly Edge[]) =>
    pairs.reduce((sum, [from, to]) => sum + distance[from]![to]!, 0)
  const all = pairings(
    oddNodes(
      plan.places.length,
      plan.corridors.map(({ ends }) => ends)
    )
  )
  const pairs = all.reduce((best, next) =>
    metres(next) < metres(best) ? next : best
  )
  return { pairs, count: all.length, length: totalLength(plan) + metres(pairs) }
}

/** Corners of a route through a building with the metres driven up to each of them. */
export function trackOf(
  plan: Building,
  route: { nodes: readonly number[]; corridors: readonly number[] }
) {
  const track = [{ at: plan.places[route.nodes[0]!]!, metres: 0 }]
  route.corridors.forEach((corridor, i) => {
    const { ends, points } = plan.corridors[corridor]!
    const along = ends[0] === route.nodes[i] ? points : [...points].reverse()
    for (const at of along.slice(1)) {
      const last = track.at(-1)!
      track.push({
        at,
        metres:
          last.metres +
          Math.abs(at[0] - last.at[0]) +
          Math.abs(at[1] - last.at[1]),
      })
    }
  })
  return track
}

/** Place on a track after a number of metres. */
export function placeAt(
  track: readonly { at: Point; metres: number }[],
  metres: number
): Point {
  const next = track.findIndex((corner) => corner.metres >= metres)
  if (next < 0) return track.at(-1)!.at
  const end = track[next]!
  const start = track[Math.max(next - 1, 0)]!
  const part =
    end.metres > start.metres
      ? (metres - start.metres) / (end.metres - start.metres)
      : 1
  return [
    start.at[0] + part * (end.at[0] - start.at[0]),
    start.at[1] + part * (end.at[1] - start.at[1]),
  ]
}
