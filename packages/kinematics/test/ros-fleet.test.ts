import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import fleet from "../fixtures/ros2-fleet.json"
import record from "../fixtures/ros2-names.json"
import {
  CROWDED,
  MEASURED,
  airtime,
  copies,
  type Way,
} from "../src/fleet-traffic"
import { PACKAGES, rep144, type Outcome } from "../src/ros-packages"

describe("robots that share one topic", () => {
  it("counts messages and airtime like GNU Octave", () => {
    fleet.robots.forEach((robots, i) => {
      expect(copies(robots, "each")).toBe(fleet.copies[i])
      expect(copies(robots, "all, fast")).toBe(robots)
      expect(airtime(robots, "each")).toBeCloseTo(fleet.each[i]!, 12)
      expect(airtime(robots, "all, slow")).toBeCloseTo(fleet.allSlow[i]!, 12)
      expect(airtime(robots, "all, fast")).toBeCloseTo(fleet.allFast[i]!, 12)
    })
  })

  it("tells the crowded cases of the experiment from the others", () => {
    for (const way of Object.keys(MEASURED) as Way[])
      for (const { robots, lost } of MEASURED[way])
        expect(lost > 10, `${way}, ${robots} robots`).toBe(
          airtime(robots, way) > CROWDED
        )
  })

  it("gives the times that the lesson quotes", () => {
    const quoted = (way: Way) =>
      [5, 10, 15, 20, 25].map((robots) => airtime(robots, way).toFixed(2))
    expect(quoted("each")).toEqual(["0.09", "0.40", "0.93", "1.69", "2.67"])
    expect(quoted("all, slow")).toEqual([
      "0.61",
      "1.22",
      "1.83",
      "2.44",
      "3.06",
    ])
    expect(quoted("all, fast")).toEqual([
      "0.02",
      "0.04",
      "0.07",
      "0.09",
      "0.11",
    ])
  })
})

describe("package names", () => {
  it("stop where they stopped with ROS 2 Lyrical", () => {
    for (const { name, python, cmake } of PACKAGES)
      for (const [kind, outcome] of [
        ["ament_python", python],
        ["ament_cmake", cmake],
      ] as const) {
        const trial = record.packages.find(
          (each) => each.name === name && each.kind === kind
        )!
        const seen: Outcome = !trial.built
          ? "build"
          : !trial.ran
            ? "run"
            : trial.warned
              ? "warned"
              : "runs"
        expect(seen, `${name} ${kind}`).toBe(outcome)
        // The name alone never stops `ros2 pkg create`.
        expect(trial.made).toBe(true)
      }
  })

  it("follow or break REP 144", () => {
    expect(rep144("wander_bot")).toEqual([])
    expect(rep144("willow_garage_pr2_wavefront_planner_launch")).toEqual([])
    expect(rep144("Wander")).toEqual(["letters", "start"])
    expect(rep144("wander-bot")).toEqual(["letters"])
    expect(rep144("2wander")).toEqual(["start"])
    expect(rep144("w")).toEqual(["short"])
    expect(rep144("wander__bot")).toEqual(["double"])
    expect(rep144("방랑")).toEqual(["letters", "start"])
  })
})

it("prints the program that tools/ros keeps", () => {
  const read = (path: string) =>
    readFileSync(
      new URL("../../../" + path, import.meta.url),
      "utf8"
    ).replaceAll("\r\n", "\n")
  expect(read("content/lessons/ros2-names.mdx")).toContain(
    "```py\n" + read("tools/ros/two_robots.py") + "```"
  )
})
