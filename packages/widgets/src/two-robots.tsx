"use client"

/**
 * Two robots that run the same program. The learner starts the second one in four ways, sends
 * one command and sees who moves. packages/kinematics/src/ros-names.ts finds the names, and its
 * tests compare them with two real nodes in ROS 2 Lyrical.
 */

import { Fragment, useId, useState } from "react"

import {
  identify,
  readRule,
  topicOf,
  type Rule,
} from "@workspace/kinematics/ros-names"

import { FrictionFigure, RadioChoices, Verdict, fmt } from "./friction-shared"

const STARTS = [
  { value: "same", label: "그대로 켜기", rule: "" },
  { value: "node", label: "노드 이름 바꾸기", rule: "__node:=driver_b" },
  { value: "topic", label: "cmd_vel만 바꾸기", rule: "cmd_vel:=cmd_vel_b" },
  { value: "space", label: "네임스페이스 주기", rule: "__ns:=/robot_b" },
] as const
type Start = (typeof STARTS)[number]["value"]
const HOME = [0, 5] as const
const LAST = 11
const robots = ["A", "B"] as const

function namesOf(written: string, rule: string) {
  const rules = rule ? [readRule(rule) as Rule] : []
  const who = identify({ node: "driver", namespace: "/" }, rules)
  return {
    node: topicOf(who.node, who, []),
    hears: topicOf(written, who, rules),
    tells: topicOf("odom", who, rules),
  }
}

/** A name that wraps after its slashes only. */
const wrapped = (name: string) =>
  name.split(/(?<=\/)(?=.)/).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {part}
    </Fragment>
  ))

const rows = [
  ["node", "노드의 이름"],
  ["hears", "속도를 듣는 토픽"],
  ["tells", "위치를 알리는 토픽"],
] as const

export function TwoRobots() {
  const id = useId()
  const [start, setStart] = useState<Start>("same")
  const [written, setWritten] = useState("cmd_vel")
  const [x, setX] = useState<readonly number[]>(HOME)
  const [sent, setSent] = useState<{ topic: string; moved: string[] } | null>(
    null
  )
  const { rule } = STARTS.find(({ value }) => value === start)!
  const names = [namesOf(written, ""), namesOf(written, rule)]
  const distinct = (key: "hears" | "tells") => [
    ...new Set(names.map((name) => name[key])),
  ]
  const reset = () => {
    setX(HOME)
    setSent(null)
  }
  const send = (topic: string) => {
    const hit = names.map(({ hears }) => hears === topic)
    setX(x.map((value, i) => value + (hit[i] ? 1 : 0)))
    setSent({ topic, moved: robots.filter((_, i) => hit[i]) })
  }
  const both = sent?.moved.length === 2
  return (
    <FrictionFigure label="똑같은 로봇 두 대에 명령을 보내는 실습">
      <RadioChoices
        name={`${id}-start`}
        label="로봇 B를"
        value={start}
        options={STARTS.map(({ value, label }) => ({ value, label }))}
        onChange={(value) => {
          setStart(value)
          reset()
        }}
      />
      <RadioChoices
        name={`${id}-written`}
        label="코드에 적은 이름"
        value={written}
        options={["cmd_vel", "/cmd_vel"].map((value) => ({
          value,
          label: value,
        }))}
        onChange={(value) => {
          setWritten(value)
          reset()
        }}
      />
      <p className="command">
        <span>로봇 B를 켜는 명령</span>
        <code>
          ros2 run my_robot driver{rule && <wbr />}
          {rule && ` --ros-args -r ${rule}`}
        </code>
      </p>
      <table>
        <thead>
          <tr>
            <td />
            {robots.map((name) => (
              <th key={name} scope="col" className={name}>
                로봇 {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([key, label]) => {
            const shared = names[0]![key] === names[1]![key]
            return (
              <tr key={key}>
                <th scope="row">{label}</th>
                {names.map((name, i) => (
                  <td key={robots[i]}>
                    <code className={shared ? "shared" : ""}>
                      {wrapped(name[key])}
                    </code>
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="send">
        {distinct("hears").map((topic) => (
          <button
            key={topic}
            type="button"
            disabled={x.some((value) => value >= LAST)}
            onClick={() => send(topic)}
          >
            <code>{topic}</code>에 1 m/s 보내기
          </button>
        ))}
        <button type="button" onClick={reset}>
          처음으로
        </button>
      </div>
      <Verdict tone={sent ? (both ? "slip" : "stick") : "neutral"}>
        <span role="status">
          {sent
            ? both
              ? `${sent.topic}에 한 번 보냈는데 두 대가 함께 움직였습니다.`
              : `로봇 ${sent.moved[0]}만 움직였습니다.`
            : "명령을 보내면 1초 동안 1 m 움직입니다."}
        </span>
      </Verdict>
      <svg
        viewBox="0 0 360 98"
        role="img"
        aria-label={`위에서 본 로봇 두 대. 로봇 A는 ${x[0]} m, 로봇 B는 ${x[1]} m에 있습니다.`}
      >
        {Array.from({ length: LAST + 1 }, (_, i) => (
          <line
            key={i}
            className="grid"
            x1={26 + 28 * i}
            x2={26 + 28 * i}
            y1="6"
            y2="76"
          />
        ))}
        {[0, 5, 10].map((metre) => (
          <text key={metre} x={26 + 28 * metre} y="92">
            {metre} m
          </text>
        ))}
        {robots.map((name, i) => (
          <g
            key={name}
            className={`robot ${name}`}
            style={{
              transform: `translate(${26 + 28 * x[i]!}px, ${24 + 34 * i}px)`,
            }}
          >
            <rect x="-13" y="-10" width="26" height="20" rx="4" />
            <path d="M15 -5l7 5l-7 5z" />
            <text y="4.5">{name}</text>
          </g>
        ))}
      </svg>
      {distinct("tells").map((topic) => {
        const told = x.filter((_, i) => names[i]!.tells === topic)
        return (
          <p key={topic} className="echo">
            <code>ros2 topic echo {topic}</code>
            <span className={told.length > 1 ? "jumps" : ""}>
              {Array.from({ length: 6 }, (_, i) =>
                fmt(told[i % told.length]!, 1)
              ).join(", ")}
              , …
            </span>
          </p>
        )
      })}
      <style jsx>{`
        p {
          margin: 0.35rem 0;
          overflow-wrap: anywhere;
        }
        code {
          padding: 0;
          border: 0;
          background: none;
          font-size: 0.82rem;
          overflow-wrap: anywhere;
        }
        .command span {
          display: block;
          color: var(--fr-muted);
          font-size: 0.86rem;
        }
        table {
          display: table;
          width: 100%;
          margin: 0.5rem 0;
          border-collapse: collapse;
          table-layout: fixed;
          font-size: 0.86rem;
        }
        tr {
          border: none;
          background: transparent;
        }
        th,
        td {
          padding: 0.3rem 0.25rem;
          border: none;
          border-bottom: 1px solid var(--fr-border);
          background: transparent;
          text-align: left;
          vertical-align: middle;
        }
        th[scope="row"] {
          color: var(--fr-muted);
          font-weight: 500;
        }
        td code {
          display: inline-block;
          padding: 0.1rem 0.35rem;
          border: 1px solid var(--fr-stick);
          border-radius: 0.3rem;
          overflow-wrap: normal;
        }
        td .shared {
          border-color: var(--fr-slip);
          color: var(--fr-slip);
        }
        thead .A {
          color: var(--fr-normal);
        }
        thead .B {
          color: var(--fr-tangent);
        }
        .send {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
          margin: 0.6rem 0;
        }
        button {
          flex: 1 1 auto;
          min-height: 2.75rem;
          padding: 0 0.7rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        button:disabled {
          opacity: 0.5;
          cursor: default;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 34rem;
          margin: 0 auto;
        }
        .grid {
          stroke: var(--fr-border);
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
          text-anchor: middle;
        }
        .robot {
          transition: transform 0.6s ease-in-out;
        }
        .robot text {
          fill: var(--fr-gap);
          font-weight: 700;
        }
        .A {
          fill: var(--fr-normal);
        }
        .B {
          fill: var(--fr-tangent);
        }
        .echo {
          display: flex;
          flex-wrap: wrap;
          gap: 0.2rem 0.75rem;
          font-size: 0.9rem;
          font-variant-numeric: tabular-nums;
        }
        .jumps {
          color: var(--fr-slip);
          font-weight: 600;
        }
        @media (prefers-reduced-motion: reduce) {
          .robot {
            transition: none;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
