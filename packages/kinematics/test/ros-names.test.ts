import { describe, expect, it } from "vitest"

import record from "../fixtures/ros2-names.json"
import {
  checkFull,
  checkWritten,
  expandName,
  identify,
  readName,
  readRule,
  type Fault,
  type Rule,
} from "../src/ros-names"

const texts = (args: readonly string[]) =>
  args.filter((part) => part !== "--ros-args" && part !== "-r")
const read = (args: readonly string[]) => texts(args).map(readRule)
const good = (rules: ReturnType<typeof read>) =>
  rules.every((rule) => typeof rule !== "string")

describe("names, compared with ROS 2 Lyrical", () => {
  it("points at the same letter with the same words", () => {
    for (const [name, fault] of record.written as [string, Fault | null][])
      expect(checkWritten(name), name).toEqual(fault)
    for (const [name, fault] of record.full as [string, Fault | null][])
      expect(checkFull(name), name).toEqual(fault)
  })

  it("expands names", () => {
    expect(record.expanded).toHaveLength(33)
    for (const [name, node, namespace, full] of record.expanded as [
      string,
      string,
      string,
      string | { error: string },
    ][]) {
      const got = expandName(name, { node, namespace })
      if (typeof full === "string") expect(got, name).toBe(full)
      else
        expect(full.error).toContain(
          `unknown substitution: ${(got as { unknown: string }).unknown}`
        )
    }
  })

  it("accepts and refuses the names that a node can create", () => {
    const who = { node: "laser", namespace: "/robot_b" }
    for (const [name, made] of Object.entries(
      record.created as Record<string, string | { error: string }>
    )) {
      const { full, fault, unknown } = readName(name, who)
      if (typeof made === "string") {
        expect(fault ?? unknown, name).toBeUndefined()
        expect(full).toBe(made)
      } else expect(made.error).toContain(fault?.says ?? unknown!)
    }
  })

  it("remaps names", () => {
    let refused = 0
    for (const { args, node, namespace, asks, got } of record.remapped) {
      const rules = read(args)
      const title = args.join(" ")
      if ("error" in got) {
        refused++
        // ROS 2 reads "__ns:=/robot_b/" and refuses the namespace when it makes the node.
        if (title.endsWith("__ns:=/robot_b/"))
          expect((rules[0] as Rule).to).toBe("/robot_b/")
        else expect(good(rules), title).toBe(false)
        continue
      }
      expect(good(rules), title).toBe(true)
      const who = identify(
        { node, namespace: namespace || "/" },
        rules as Rule[]
      )
      expect(who, title).toEqual({ node: got.node, namespace: got.namespace })
      for (const ask of asks)
        for (const kind of ["topic", "service"] as const)
          expect(
            readName(ask, who, rules as Rule[], kind).full,
            `${title} ${kind} ${ask}`
          ).toBe((got[`${kind}s`] as unknown as Record<string, string>)[ask])
    }
    expect(refused).toBe(19)
  })

  it("says why a rule of the design document does not work", () => {
    expect(readRule("/foo/*:=/fizz")).toBe("wildcard")
    expect(readRule("/foo/**:=/fizz")).toBe("wildcard")
    expect(readRule("/foo/bar:=/fizz/\\1")).toBe("backreference")
    expect(readRule("foo__bar:=x")).toBe("unreadable")
  })

  it("knows which robot a command moves", () => {
    for (const {
      written,
      args,
      nodes,
      cmd_vel,
      odom,
      after,
    } of record.robots) {
      const rules = read(args) as Rule[]
      const robots = [
        { start: 0, rules: [] as Rule[] },
        { start: 5, rules },
      ].map(({ start, rules: own }) => {
        const who = identify({ node: "driver", namespace: "/" }, own)
        return {
          start,
          name: readName(who.node, { node: "", namespace: who.namespace }).full,
          hears: readName(written, who, own).full!,
          tells: readName("odom", who, own).full!,
        }
      })
      const all = (key: "name" | "hears" | "tells") =>
        [...new Set(robots.map((robot) => robot[key]))].sort()
      expect(robots.map(({ name }) => name).sort()).toEqual(nodes)
      expect(all("hears")).toEqual(cmd_vel)
      expect(all("tells")).toEqual(odom)
      // The recorder sends 1 m/s once to every name in turn.
      const x = robots.map(({ start }) => start)
      for (const name of cmd_vel) {
        robots.forEach(({ hears }, i) => {
          if (hears === name) x[i]!++
        })
        const heard = Object.fromEntries(
          all("tells").map((topic) => [
            topic,
            x.filter((_, i) => robots[i]!.tells === topic),
          ])
        )
        expect(heard).toEqual(
          (after as unknown as Record<string, Record<string, number[]>>)[name]
        )
      }
    }
  })
})
