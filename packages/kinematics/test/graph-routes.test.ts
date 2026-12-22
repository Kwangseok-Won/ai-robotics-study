import { describe, expect, it } from "vitest"
import reference from "../fixtures/graph-routes.json"
import {
  BRIDGES,
  BRIDGE_MAPS,
  EAST,
  HALL,
  LANDS,
  NORTH,
  OFFICE,
  SOUTH,
  WEST,
  allWalks,
  degrees,
  driveUntilStuck,
  eulerRoute,
  eulerTest,
  nodesAlong,
  oddNodes,
  otherEnd,
  pairings,
  patrol,
  pieces,
  placeAt,
  shortestPatrol,
  shortestWays,
  splice,
  totalLength,
  trackOf,
  unusedAt,
  type Edge,
} from "../src/graph-routes"
import {
  bitsOf,
  bitsUnder,
  codeAt,
  fromGray,
  grayCode,
  sectorMiddle,
  sectorOf,
  tipShift,
  worstError,
} from "../src/graph-routes-disc"
import {
  CUPBOARD_FLOOR,
  CUPBOARD_START,
  FEW_TURNS,
  MANY_TURNS,
  ROOMS,
  SQUARE_FLOOR,
  SQUARE_START,
  bordersOf,
  cellsOf,
  countSweeps,
  isDark,
  isNeighbour,
  routeAround,
  sameCell,
  turnsOf,
  type Cell,
  type Join,
} from "../src/graph-routes-floor"

type Bridges = keyof typeof BRIDGE_MAPS
const bridgesOf = (count: Bridges) =>
  [...BRIDGE_MAPS[count]].sort((a, b) => a - b).map((i) => BRIDGES[i]!)
const place = (names: string) => [...names].map((name) => "NSWE".indexOf(name))
const at = (plan: typeof HALL, name: string) => plan.names.indexOf(name)
const pair = (plan: typeof HALL, text: string) =>
  text.split(" ").map((two) => {
    const [from, to] = two.split("-")
    return [at(plan, from!), at(plan, to!)] as const
  })
const subset = <T>(items: readonly T[], set: number) =>
  items.filter((_, i) => set & (1 << i))
const turns = (loops: Cell[][]) =>
  loops.reduce((sum, loop) => sum + turnsOf(loop).length, 0)

describe("Octave reference: bridges", () => {
  it.each(reference.bridges)(
    "$bridges bridges",
    ({ bridges, degrees: degree, pieces: count, most, all, chance }) => {
      const edges = bridgesOf(bridges as Bridges)
      expect(degrees(LANDS, edges)).toEqual(degree)
      expect(new Set(pieces(LANDS, edges)).size).toBe(count)
      for (const start of [NORTH, SOUTH, WEST, EAST]) {
        const walks = allWalks(edges, start)
        expect(walks.most).toBe(most[start])
        expect(walks.all).toBe(all[start])
        expect(walks.chance).toBeCloseTo(chance[start]!, 12)
      }
      expect(eulerTest(LANDS, edges)).toBe(
        all.every((n) => n > 0) ? "closed" : all.some(Boolean) ? "open" : "none"
      )
    }
  )
})

describe("Euler's test", () => {
  it("agrees with a search on all graphs with four nodes and up to two parallel edges", () => {
    const corners: Edge[] = [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [1, 3],
      [2, 3],
    ]
    const verdicts = { closed: 0, open: 0, none: 0 }
    for (let code = 1; code < 3 ** 6; code++) {
      const edges = corners.flatMap((edge, i) =>
        Array<Edge>(Math.floor(code / 3 ** i) % 3).fill(edge)
      )
      const starts = [0, 1, 2, 3].filter(
        (start) => allWalks(edges, start).all > 0
      )
      const odd = oddNodes(4, edges)
      const verdict = eulerTest(4, edges)
      verdicts[verdict]++
      if (verdict === "none") expect(starts).toEqual([])
      else {
        // Closed: any node with an edge may be the start. Open: one of the two odd nodes.
        const possible =
          verdict === "open"
            ? odd
            : [0, 1, 2, 3].filter((node) => degrees(4, edges)[node]! > 0)
        expect(starts).toEqual(possible)
        const route = eulerRoute(edges, possible[0]!)
        expect([...route.edges].sort((a, b) => a - b)).toEqual([
          ...edges.keys(),
        ])
        expect(route.nodes).toEqual(
          nodesAlong(edges, possible[0]!, route.edges)
        )
        expect(route.nodes.at(-1)).toBe(
          verdict === "open" ? odd[1] : possible[0]
        )
      }
    }
    expect(verdicts.closed + verdicts.open + verdicts.none).toBe(728)
    expect(Math.min(...Object.values(verdicts))).toBeGreaterThan(0)
  })

  it("asks for one piece, but not for the places without a corridor", () => {
    const triangle: Edge[] = [
      [0, 1],
      [1, 2],
      [2, 0],
    ]
    expect(eulerTest(4, triangle)).toBe("closed")
    const two = [...triangle, [3, 4], [4, 5], [5, 3]] as Edge[]
    expect(oddNodes(6, two)).toEqual([])
    expect(eulerTest(6, two)).toBe("none")
  })

  it("never finds an odd number of odd nodes", () => {
    for (let set = 0; set < 1 << BRIDGES.length; set++)
      expect(oddNodes(LANDS, subset(BRIDGES, set)).length % 2).toBe(0)
  })
})

describe("Octave reference: buildings", () => {
  it.each(reference.buildings)("$name", (expected) => {
    const plan = expected.name === "hall" ? HALL : OFFICE
    const count = plan.places.length
    const { distance, way } = shortestWays(plan)
    expect(plan.corridors.map(({ length }) => length)).toEqual(expected.metres)
    expect(totalLength(plan)).toBe(expected.total)
    const edges = plan.corridors.map(({ ends }) => ends)
    expect(oddNodes(count, edges)).toEqual(expected.odd)
    expect(distance.flat()).toEqual(expected.distances)
    for (let from = 0; from < count; from++)
      for (let to = 0; to < count; to++) {
        const corridors = way(from, to)
        expect(nodesAlong(edges, from, corridors).at(-1)).toBe(to)
        expect(
          corridors.reduce((sum, i) => sum + plan.corridors[i]!.length, 0)
        ).toBe(distance[from]![to])
      }
    const all = pairings(expected.odd).map((pairs) => patrol(plan, pairs))
    expect(all.map(({ extra }) => extra).sort((a, b) => a - b)).toEqual(
      expected.pairings
    )
    const best = shortestPatrol(plan)
    expect(best.length).toBe(expected.total + expected.least)
    expect(best.count).toBe(expected.pairings.length)
    for (const { route, repeated, length } of all) {
      expect(route!.nodes[0]).toBe(0)
      expect(route!.nodes.at(-1)).toBe(0)
      expect([...route!.corridors].sort()).toEqual(
        [...edges.keys(), ...repeated].sort()
      )
      expect(trackOf(plan, route!).at(-1)!.metres).toBe(length)
    }
  })

  it("finds the place of the robot after a number of metres", () => {
    const { route } = patrol(HALL, pair(HALL, "P-Q R-S"))
    const track = trackOf(HALL, route!)
    expect(placeAt(track, 0)).toEqual([0, 0])
    expect(placeAt(track, 7.5)).toEqual([7.5, 0])
    // P, Q, R and S on the straight corridor, then 2 m up along the northern loop.
    expect(placeAt(track, 18)).toEqual([16, 2])
    expect(placeAt(track, 98)).toEqual([0, 0])
    expect(placeAt(track, 200)).toEqual([0, 0])
  })

  it("has no closed route while a junction is odd", () => {
    expect(patrol(HALL, []).route).toBeNull()
    expect(patrol(HALL, pair(HALL, "P-Q")).route).toBeNull()
  })
})

describe("Octave reference: floors", () => {
  it.each(reference.floors)(
    "$rows x $columns with a pillar at [$pillar]",
    ({ rows, columns, pillar, open, closed }) => {
      const blocked = pillar.length ? [pillar as unknown as Cell] : []
      expect(countSweeps(cellsOf(rows, columns, blocked))).toEqual({
        open,
        closed,
      })
    }
  )

  it.each(reference.around.map((floor, i) => ({ ...floor, i })))(
    "goes around every set of joins on floor $i",
    ({ borders, trees, loops, turns: corners, i }) => {
      const cells = i === 0 ? cellsOf(3, 3) : CUPBOARD_FLOOR
      const all = bordersOf(cells)
      expect(all).toHaveLength(borders)
      let single = 0
      for (let set = 0; set < 1 << borders; set++) {
        const joins = subset(all, set)
        const found = routeAround(cells, joins)
        expect(found.length).toBe(loops[set])
        expect(turns(found)).toBe(corners[set])
        expect(new Set(found.flat().map((cell) => cell.join())).size).toBe(
          4 * cells.length
        )
        for (const loop of found)
          loop.forEach((cell, step) => {
            if (!isNeighbour(cell, loop[(step + 1) % loop.length]!))
              throw new Error(`a jump after ${cell}`)
          })
        if (joins.length === cells.length - 1 && found.length === 1) single++
      }
      // With one join less than cells, exactly the trees give one loop.
      expect(single).toBe(trees)
    },
    60000
  )
})

describe("Octave reference: discs", () => {
  it.each(reference.discs)(
    "$tracks tracks",
    ({ tracks, gray, worstNatural, worstGray }) => {
      const sectors = [...Array(2 ** tracks).keys()]
      expect(sectors.map(grayCode)).toEqual(gray)
      expect(gray.map(fromGray)).toEqual(sectors)
      for (const sector of sectors) {
        const border = (sector * 360) / 2 ** tracks
        expect(worstError(border, tracks, "natural")).toBeCloseTo(
          worstNatural[sector]!,
          9
        )
        expect(worstError(border, tracks, "gray")).toBeCloseTo(
          worstGray[sector]!,
          9
        )
        // Between two borders every bit is certain and the reading is the sector.
        const middle = sectorMiddle(sector, tracks)
        for (const code of ["natural", "gray"] as const) {
          const bits = bitsUnder(middle, tracks, code)
          expect(bits).toEqual(codeAt(sector, tracks, code))
          expect(sectorOf(bits as number[], code)).toBe(sector)
        }
      }
    }
  )

  it("moves the tip of an arm", () => {
    for (const [error, metres] of reference.shifts)
      expect(tipShift(0.5, error!)).toBeCloseTo(metres!, 12)
  })
})

describe("numbers quoted in the lesson on Eulerian and Hamiltonian paths", () => {
  it("crosses 6 of 7 bridges at most, 7 of 8 from the wrong place", () => {
    const most = (count: Bridges) =>
      [NORTH, SOUTH, WEST, EAST].map(
        (start) => allWalks(bridgesOf(count), start).most
      )
    expect(most(7)).toEqual([6, 6, 6, 6])
    expect(most(8)).toEqual([7, 7, 8, 8])
    expect(most(9)).toEqual([9, 9, 9, 9])
    expect(most(6)).toEqual([6, 6, 5, 5])
    expect(degrees(LANDS, bridgesOf(7))).toEqual([3, 3, 5, 3])
    expect(oddNodes(LANDS, bridgesOf(8))).toEqual([WEST, EAST])
    expect(oddNodes(LANDS, bridgesOf(6))).toEqual([NORTH, SOUTH])
  })

  it("leaves two odd places when any one bridge is added or removed", () => {
    const seven = bridgesOf(7)
    for (let i = 0; i < seven.length; i++)
      expect(
        oddNodes(
          LANDS,
          seven.filter((_, k) => k !== i)
        )
      ).toHaveLength(2)
    for (const from of [NORTH, SOUTH, WEST, EAST])
      for (const to of [NORTH, SOUTH, WEST, EAST])
        if (from < to)
          expect(oddNodes(LANDS, [...seven, [from, to]])).toHaveLength(2)
  })

  it("fails in 31 of 135 drives that pick each bridge at random", () => {
    const { chance } = allWalks(bridgesOf(8), WEST)
    expect(chance).toBeCloseTo(104 / 135, 12)
    expect(((1 - chance) * 100).toFixed(0)).toBe("23")
  })

  it("never fails when the rest of the bridges stays in one piece", () => {
    const edges = bridgesOf(8)
    const ends: number[] = []
    const drive = (node: number, used: number[]) => {
      const open = unusedAt(edges, used, node)
      if (open.length === 0) {
        ends.push(used.length)
        return
      }
      // Fleury: a bridge that splits the rest comes last.
      const safe = open.filter((edge) => {
        const rest = edges.filter((_, i) => i !== edge && !used.includes(i))
        const piece = pieces(LANDS, rest)
        const [from, to] = edges[edge]!
        return piece[from] === piece[to]
      })
      for (const edge of safe.length ? safe : open)
        drive(otherEnd(edges[edge]!, node), [...used, edge])
    }
    drive(WEST, [])
    expect(ends.length).toBeGreaterThan(50)
    expect(new Set(ends)).toEqual(new Set([8]))
  })

  it("splices a detour into the drive that got stuck", () => {
    const order = BRIDGE_MAPS[8]
    const stuck = driveUntilStuck(BRIDGES, WEST, [], order)
    expect(stuck.nodes).toEqual(place("WENSE"))
    expect(unusedAt(BRIDGES, stuck.edges, WEST, order)).toHaveLength(4)
    expect(unusedAt(BRIDGES, stuck.edges, EAST, order)).toHaveLength(0)
    const detour = driveUntilStuck(BRIDGES, WEST, stuck.edges, order)
    expect(detour.nodes).toEqual(place("WNWSW"))
    const whole = splice(stuck, 0, detour)
    expect(whole.nodes).toEqual(place("WNWSWENSE"))
    expect(whole.nodes).toEqual(nodesAlong(BRIDGES, WEST, whole.edges))
    // From the north bank the detour is shorter and a second one is needed.
    const short = driveUntilStuck(BRIDGES, NORTH, stuck.edges, order)
    expect(short.nodes).toEqual(place("NWN"))
  })

  it("gets stuck only at the start when all places are even", () => {
    const order = BRIDGE_MAPS[9]
    const stuck = driveUntilStuck(BRIDGES, NORTH, [], order)
    expect(stuck.nodes).toEqual(place("NEWNSEWN"))
    const detour = driveUntilStuck(BRIDGES, WEST, stuck.edges, order)
    expect(detour.nodes).toEqual(place("WSW"))
    const whole = splice(stuck, stuck.nodes.indexOf(WEST), detour)
    expect(whole.nodes).toEqual(place("NEWSWNSEWN"))
    expect(whole.edges).toHaveLength(9)
  })

  it("drives 98 m in the hall and 110 m in the office", () => {
    const metres = (plan: typeof HALL, text: string) =>
      patrol(plan, pair(plan, text)).length
    expect(totalLength(HALL)).toBe(86)
    expect(metres(HALL, "Q-R P-S")).toBe(106)
    expect(metres(HALL, "P-R Q-S")).toBe(106)
    expect(metres(HALL, "P-Q R-S")).toBe(98)
    expect(shortestPatrol(HALL)).toMatchObject({ length: 98, count: 3 })
    // Joining the nearest junctions first uses the corridor Q-R three times.
    expect(
      patrol(HALL, pair(HALL, "Q-R P-S")).repeated.filter((i) => i === 1)
    ).toHaveLength(2)
    expect(metres(OFFICE, "A2-A3 C2-C3 B1-B4")).toBe(112)
    expect(metres(OFFICE, "A2-B1 A3-B4 C2-C3")).toBe(110)
    expect(shortestPatrol(OFFICE)).toMatchObject({ length: 110, count: 15 })
  })

  it("has 3, 15 and 945 pairings for 4, 6 and 10 junctions", () => {
    const count = (nodes: number) => pairings([...Array(nodes).keys()]).length
    expect([4, 6, 10].map(count)).toEqual([3, 15, 945])
    const { distance } = shortestWays(HALL)
    expect([0, 1, 2].map((i) => distance[i]!.slice(i + 1))).toEqual([
      [6, 10, 16],
      [4, 10],
      [6],
    ])
  })

  it("needs 90 m in the hall when the robot may stop somewhere else", () => {
    const { distance } = shortestWays(HALL)
    // Two of the four odd junctions become the start and the end.
    const extra = [0, 1, 2, 3].flatMap((a) =>
      [0, 1, 2, 3].flatMap((b) => (a < b ? [distance[a]![b]!] : []))
    )
    expect(totalLength(HALL) + Math.min(...extra)).toBe(90)
    const twice = [...HALL.corridors, HALL.corridors[1]!]
    const route = eulerRoute(
      twice.map(({ ends }) => ends),
      0
    )
    expect(route.nodes.at(-1)).toBe(3)
    expect(route.edges).toHaveLength(7)
  })

  it("gives the patrols of the programs when one corridor is closed", () => {
    const patrols = HALL.corridors.map(
      (closed) =>
        shortestPatrol({
          ...HALL,
          corridors: HALL.corridors.filter((corridor) => corridor !== closed),
        }).length
    )
    // Without the short corridor between Q and R the patrol grows from 98 m to 106 m.
    expect(patrols).toEqual([86, 106, 86, 64, 90, 58])
  })

  it("counts dark and light cells and all sweeps", () => {
    const count = (pillar?: Cell) => {
      const cells = cellsOf(5, 5, pillar && [pillar])
      const dark = cells.filter(isDark).length
      return [dark, cells.length - dark]
    }
    expect(count()).toEqual([13, 12])
    expect(count([2, 2])).toEqual([12, 12])
    expect(count([0, 1])).toEqual([13, 11])
  })

  it("sweeps the four rooms of the lesson from the corner", () => {
    /** Most cells on a route from the corner, and on one that comes back to it. */
    const most = (cells: Cell[]) => {
      const visited = new Set<string>()
      const best = { open: 0, closed: 0 }
      const visit = (cell: Cell) => {
        visited.add(cell.join())
        best.open = Math.max(best.open, visited.size)
        if (visited.size > 2 && isNeighbour(cell, cells[0]!))
          best.closed = Math.max(best.closed, visited.size)
        for (const next of cells)
          if (isNeighbour(cell, next) && !visited.has(next.join())) visit(next)
        visited.delete(cell.join())
      }
      visit(cells[0]!)
      return best
    }
    const cells = (name: keyof typeof ROOMS) =>
      cellsOf(ROOMS[name].size, ROOMS[name].size, ROOMS[name].pillars)
    expect(most(cells("empty"))).toEqual({ open: 25, closed: 24 })
    expect(most(cells("middle"))).toEqual({ open: 24, closed: 24 })
    expect(most(cells("light"))).toEqual({ open: 23, closed: 0 })
    expect(most(cells("even"))).toEqual({ open: 16, closed: 16 })
    for (const name of ["empty", "middle", "even"] as const) {
      const { route } = ROOMS[name]
      expect(route[0]).toEqual([0, 0])
      expect(route.map(String).sort()).toEqual(cells(name).map(String).sort())
      route
        .slice(1)
        .forEach((cell, i) => expect(isNeighbour(cell, route[i]!)).toBe(true))
      expect(isNeighbour(route.at(-1)!, route[0]!)).toBe(name !== "empty")
    }
    expect(ROOMS.light.route).toEqual([])
  })

  it("goes around the two trees of the floor with the cupboard", () => {
    const [few] = routeAround(CUPBOARD_FLOOR, FEW_TURNS)
    const [many] = routeAround(CUPBOARD_FLOOR, MANY_TURNS)
    expect(few).toHaveLength(44)
    expect(many).toHaveLength(44)
    const text = (cells: Cell[]) => cells.map((cell) => cell.join("")).join(" ")
    expect(text(turnsOf(few!))).toBe("00 07 37 34 24 26 16 11 41 47 57 50")
    expect(text(turnsOf(many!))).toBe(
      "00 07 17 15 25 27 57 56 36 35 55 54 14 11 41 43 53 50"
    )
    const least = (cells: Cell[]) => {
      const all = bordersOf(cells)
      const found: number[] = []
      for (let set = 0; set < 1 << all.length; set++) {
        const joins: Join[] = subset(all, set)
        if (joins.length !== cells.length - 1) continue
        const loops = routeAround(cells, joins)
        if (loops.length === 1) found.push(turnsOf(loops[0]!).length)
      }
      return [Math.min(...found), Math.max(...found), found.length]
    }
    expect(least(cellsOf(3, 3))).toEqual([12, 20, 192])
    expect(least(CUPBOARD_FLOOR)).toEqual([12, 18, 110])
  })

  it("joins the loops of the widget with two taps", () => {
    const loops = (cells: Cell[], joins: readonly Join[]) =>
      routeAround(cells, joins).map((loop) => loop.length)
    const borders = [
      [0, 1, 1, 1],
      [1, 1, 2, 1],
    ] as const
    expect(loops(SQUARE_FLOOR, SQUARE_START)).toEqual([8, 20, 8])
    const tree = [...SQUARE_START, ...borders]
    expect(loops(SQUARE_FLOOR, tree)).toEqual([36])
    expect(turns(routeAround(SQUARE_FLOOR, tree))).toBe(20)
    expect(loops(SQUARE_FLOOR, [...tree, [0, 1, 0, 2]])).toEqual([32, 4])
    const comb = bordersOf(SQUARE_FLOOR).filter(
      ([row, column, other]) => row === other || column === 0
    )
    expect(comb).toHaveLength(8)
    expect(turns(routeAround(SQUARE_FLOOR, comb))).toBe(12)
    expect(loops(CUPBOARD_FLOOR, CUPBOARD_START)).toEqual([24, 16, 4])
    const around = [...CUPBOARD_START, [2, 0, 2, 1], [2, 1, 2, 2]] as const
    expect(loops(CUPBOARD_FLOOR, around)).toEqual([44])
    expect(turns(routeAround(CUPBOARD_FLOOR, around))).toBe(14)
  })

  it("jumps by 157.5 degrees with natural binary and by 22.5 with the Gray code", () => {
    expect(bitsUnder(180, 3, "natural")).toEqual([null, null, null])
    expect(bitsUnder(180, 3, "gray")).toEqual([null, 1, 0])
    expect(sectorMiddle(sectorOf([1, 1, 1], "natural"), 3)).toBe(337.5)
    expect(worstError(180, 3, "natural")).toBe(157.5)
    expect(worstError(180, 3, "gray")).toBe(22.5)
    expect(tipShift(0.5, 157.5).toFixed(2)).toBe("0.98")
    expect(tipShift(0.5, 22.5).toFixed(2)).toBe("0.20")
    expect(
      [...Array(8).keys()].map((k) => bitsOf(grayCode(k), 3).join(""))
    ).toEqual("000 001 011 010 110 111 101 100".split(" "))
    expect(sameCell([0, 1], [0, 1])).toBe(true)
    const worst = (code: "natural" | "gray") =>
      [...Array(8).keys()].map((k) => worstError(45 * k, 3, code))
    expect(worst("natural")).toEqual([
      157.5, 22.5, 67.5, 22.5, 157.5, 22.5, 67.5, 22.5,
    ])
    expect(worst("gray")).toEqual(Array(8).fill(22.5))
    expect(bitsUnder(247.5, 3, "gray")).toEqual([1, 1, 1])
    expect(sectorOf([1, 1, 1], "gray")).toBe(5)
  })

  it("has no closed one-bit code for five sectors, but one for six", () => {
    const closed = (length: number) => {
      let found = 0
      const walk = (codes: number[]) => {
        const last = codes.at(-1)!
        if (codes.length === length) {
          if ([1, 2, 4].includes(last ^ codes[0]!)) found++
          return
        }
        for (const bit of [1, 2, 4])
          if (!codes.includes(last ^ bit)) walk([...codes, last ^ bit])
      }
      walk([0])
      return found
    }
    expect(closed(5)).toBe(0)
    expect(closed(6)).toBeGreaterThan(0)
  })

  it("comes back on a floor of 6 rows and 7 columns", () => {
    // The first row, the other rows without their first cells, then these cells.
    const route: Cell[] = [...Array(7).keys()].map((column) => [0, column])
    for (let row = 1; row < 6; row++)
      for (let i = 0; i < 6; i++) route.push([row, row % 2 ? 6 - i : i + 1])
    for (let row = 5; row > 0; row--) route.push([row, 0])
    expect(new Set(route.map(String)).size).toBe(42)
    route.forEach((cell, i) =>
      expect(isNeighbour(cell, route[(i + 1) % 42]!)).toBe(true)
    )
    expect(cellsOf(7, 7).filter(isDark)).toHaveLength(25)
  })

  it("counts the closed tours through 5, 10 and 20 places", () => {
    const tours = (places: number) => {
      let product = 1n
      for (let i = 2n; i < places; i++) product *= i
      return product / 2n
    }
    expect([5, 10].map(tours)).toEqual([12n, 181440n])
    expect((Number(tours(20)) / 1e16).toFixed(2)).toBe("6.08")
    const years = Number(tours(20)) / 1e9 / (365.25 * 86400)
    expect(years.toFixed(1)).toBe("1.9")
  })
})
