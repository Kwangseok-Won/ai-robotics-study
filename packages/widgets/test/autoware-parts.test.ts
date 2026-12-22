import { expect, it } from "vitest"

import {
  cutOff,
  links,
  order,
  parts,
  sends,
  topics,
  type PartId,
  type Topic,
} from "../src/autoware-parts"

const names = Object.keys(topics) as Topic[]

it("names every topic after the component that sends it", () => {
  // Autoware puts the topics of a component under the component's own namespace.
  for (const topic of names) {
    expect(topic.split("/")[1]).toBe(topics[topic].from)
  }
})

it("draws only topics that some component reads, and no component reads its own", () => {
  const read = order.flatMap((id) => parts[id].reads)
  expect(new Set(read)).toEqual(new Set(names))
  for (const id of order) {
    expect(
      sends(id).filter((topic) => parts[id].reads.includes(topic))
    ).toEqual([])
    expect(new Set(parts[id].reads).size).toBe(parts[id].reads.length)
  }
})

it("joins the seven components with thirteen connections", () => {
  expect(order).toHaveLength(7)
  expect([...links].sort()).toEqual(
    [
      "vehicle sensing",
      "sensing localization",
      "map localization",
      "sensing perception",
      "map perception",
      "localization perception",
      "map planning",
      "localization planning",
      "perception planning",
      "planning control",
      "localization control",
      "vehicle control",
      "control vehicle",
    ].sort()
  )
})

it("shows the inputs that the lesson walks through", () => {
  const senders = (id: PartId) =>
    parts[id].reads.map((topic) => topics[topic].from)
  expect(senders("control")).toEqual([
    "planning",
    "localization",
    "localization",
    "vehicle",
  ])
  expect(senders("planning")).toHaveLength(7)
  expect(senders("perception")).toContain("sensing")
})

it("cuts fewer components off the later the silent one comes", () => {
  expect(cutOff("sensing")).toEqual([
    "localization",
    "perception",
    "planning",
    "control",
    "vehicle",
  ])
  expect(cutOff("map")).toEqual(cutOff("sensing"))
  expect(cutOff("localization")).toEqual([
    "perception",
    "planning",
    "control",
    "vehicle",
  ])
  expect(cutOff("perception")).toEqual(["planning", "control", "vehicle"])
  expect(cutOff("planning")).toEqual(["control", "vehicle"])
  // The vehicle still reports its speed and steering angle without a command.
  expect(cutOff("control")).toEqual(["vehicle"])
  expect(cutOff("vehicle")).toEqual([
    "sensing",
    "localization",
    "perception",
    "planning",
    "control",
  ])
})
