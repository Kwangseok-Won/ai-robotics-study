import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import reference from "../fixtures/opennav.json"
import {
  boxCells,
  overheadToMap,
  warehouseBoxes,
  warehouseSwaths,
  warehousePath,
  warehousePlan,
  warehouseCloud,
} from "../src/opennav"

const data = (name: string) =>
  readFileSync(new URL("../../../tools/opennav/data/" + name, import.meta.url))

it.each(["shelf", "cart"] as const)(
  "places %s in the same cells as Octave",
  (name) => {
    const { pixels, world, cells } = reference[name]
    expect(pixels.map(([x, y]) => overheadToMap(x!, y!))).toEqual(world)
    expect(boxCells(warehouseBoxes[name])).toEqual(cells)
    const [x0, y0, x1, y1] = warehouseBoxes[name]
    expect(data("annotations.xml").toString()).toContain(
      `label="${name}" source="manual" occluded="0" xtl="${x0}" ytl="${y0}" xbr="${x1}" ybr="${y1}"`
    )
  }
)
it("matches the distances and keeps at least one cell between the path and blocked centres", () => {
  for (const cart of [true, false]) {
    const path = warehousePath(cart)
    expect(path[0]).toEqual(reference.start)
    expect(path.at(-1)).toEqual(reference.goal)
    expect(path.length - 1).toBe(
      cart ? reference.withCart : reference.withoutCart
    )
    expect(path).toContainEqual(cart ? [4.5, 6.5] : [4.5, 5.5])
    const blocked = cart
      ? [...reference.shelf.cells, ...reference.cart.cells]
      : reference.shelf.cells
    path.forEach(([x, y], i) => {
      expect(blocked).not.toContainEqual([x - 0.5, y - 0.5])
      if (i > 0) {
        const [px, py] = path[i - 1]!
        expect(Math.abs(x - px) + Math.abs(y - py)).toBe(1)
      }
    })
  }
})
it("compares one missed update with a three-second lifetime", () => {
  expect(warehousePlan("recent").path).toEqual(warehousePlan("now").path)
  expect(warehousePlan("missing").path).toEqual(warehousePlan("expired").path)
  expect(warehousePlan("missing").path).toContainEqual([4.5, 5.5])
  expect(warehousePlan("now").path).not.toContainEqual([4.5, 5.5])
})
it("shares 91 points between CloudCompare, PCL and the browser", () => {
  const points = warehouseCloud()
  expect(points).toHaveLength(91)
  expect(points.filter((p) => p[2] === 1.5)).toHaveLength(24)
  expect(points.filter((p) => p[2] === 0.75)).toHaveLength(4)
  for (const [name, token] of [
    ["warehouse.ply", "end_header"],
    ["warehouse.pcd", "DATA ascii"],
  ] as const) {
    const body = data(name).toString().split(token)[1]!
    expect(
      body
        .trim()
        .split("\n")
        .map((row) => row.split(" ").map(Number))
    ).toEqual(points)
  }
})
it("matches CVAT image dimensions and stores only the shelf in the finer Nav2 map", () => {
  const png = data("warehouse.png")
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1000, 700])
  const yaml = data("warehouse.yaml").toString()
  expect(yaml).toContain("image: warehouse.pgm")
  expect(yaml).toContain("resolution: 0.1")
  const pgm = data("warehouse.pgm")
  const header = "P5\n100 70\n255\n"
  expect(pgm.toString("ascii", 0, header.length)).toBe(header)
  const raster = pgm.subarray(header.length)
  expect(raster.length).toBe(7000)
  expect(
    raster.every((v, i) => {
      const u = i % 100,
        w = Math.floor(i / 100)
      return v === (u >= 40 && u < 60 && w >= 20 && w < 50 ? 0 : 254)
    })
  ).toBe(true)
})

it("tiles the western inspection area without counting turns", () => {
  expect(warehouseSwaths(0.5)).toEqual([0.75, 1.25, 1.75, 2.25, 2.75, 3.25])
  expect(warehouseSwaths(1)).toEqual([1, 2, 3])
  expect(warehouseSwaths(1.5)).toEqual([1.25, 2.75])
  for (const w of [0.5, 1, 1.5] as const)
    expect(warehouseSwaths(w).length * w * 6).toBe(18)
})

it("matches the mock radar and the 7 m straight-line reference", () => {
  const [x, y] = overheadToMap(450, 150)
  expect([x, y]).toEqual([4.5, 5.5])
  expect(Math.hypot(x - 1.5, y - 4.5).toFixed(3)).toBe("3.162")
  expect(Math.atan2(y - 4.5, x - 1.5).toFixed(3)).toBe("0.322")
  expect(reference.goal[0]! - reference.start[0]!).toBe(7)
  expect(warehousePath(true)[4]).toEqual([3.5, 6.5])
})
