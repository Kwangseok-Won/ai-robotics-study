"use client"

/** One name on its way from the code to the topic that other nodes see, step by step. */

import { useId, useState } from "react"

import {
  identify,
  readName,
  readRule,
  type Rule,
  type RuleProblem,
} from "@workspace/kinematics/ros-names"

import { FrictionFigure, RadioChoices, Verdict } from "./friction-shared"

const NAMES = [
  "scan",
  "/scan",
  "~/scan",
  "2d_scan",
  "cmd-vel",
  "로봇/scan",
  "scan/",
  "front//scan",
]
const RULES = [
  "scan:=head_scan",
  "/scan:=/head_scan",
  "__node:=head_laser",
  "/robot_b/*:=/all",
]
const SPACES = ["/", "/robot_b", "/robot_b/arm"]

/** What each message of ROS 2 means. */
const MEANING: Record<string, string> = {
  "topic name must not be empty string": "이름이 비어 있습니다.",
  "topic name token must not start with a number":
    "슬래시로 나눈 각 부분은 숫자로 시작할 수 없습니다.",
  "topic name must not end with a forward slash": "이름이 슬래시로 끝납니다.",
  "topic name must not contain characters other than alphanumerics, '_', '~', '{', or '}'":
    "영문자, 숫자, 밑줄(_) 말고 다른 글자가 있습니다.",
  "topic name must not have tilde '~' unless it is the first character":
    "물결표(~)는 맨 앞에만 쓸 수 있습니다.",
  "topic name must not have a tilde '~' that is not followed by a forward slash '/'":
    "물결표(~) 바로 다음에는 슬래시(/)가 와야 합니다.",
  "substitution name must not contain characters other than alphanumerics or '_'":
    "중괄호 안에는 영문자, 숫자, 밑줄만 쓸 수 있습니다.",
  "substitution name must not start with a number":
    "중괄호 안의 이름이 숫자로 시작합니다.",
  "topic name must not have unmatched (unbalanced) curly braces '{}'":
    "중괄호의 짝이 맞지 않습니다.",
  "topic name must not contain repeated '/'": "슬래시가 두 번 이어집니다.",
  "topic length should not exceed '255U - 8U'": "이름이 247자를 넘습니다.",
}
const said = (problem: RuleProblem, rule: string) =>
  problem === "wildcard"
    ? `Wildcard '${rule.includes("**") ? "**" : "*"}' is not implemented`
    : problem === "backreference"
      ? "Backreferences are not implemented"
      : "Couldn't parse remap rule"
const PROBLEM_MEANING: Record<RuleProblem, string> = {
  wildcard: "설계 문서에는 있지만 아직 만들지 않은 기능입니다.",
  backreference: "설계 문서에는 있지만 아직 만들지 않은 기능입니다.",
  unreadable: "규칙의 모양이 맞지 않습니다. 원래이름:=새이름으로 적습니다.",
}

const kindOf = (name: string) =>
  name.startsWith("/")
    ? "절대 이름이라서 적은 그대로 둡니다."
    : name.startsWith("~")
      ? "비공개 이름이라서 네임스페이스와 노드 이름을 앞에 붙입니다."
      : "상대 이름이라서 네임스페이스를 앞에 붙입니다."

function Marked({ name, at }: { name: string; at: number }) {
  return (
    <code>
      {name.slice(0, at)}
      <mark>{name[at] ?? "␣"}</mark>
      {name.slice(at + 1)}
      <style jsx>{`
        code {
          padding: 0;
          border: 0;
          background: none;
          font-size: 0.86rem;
          overflow-wrap: anywhere;
        }
        mark {
          border-radius: 0.15rem;
          background: var(--fr-slip);
          color: var(--fr-gap);
        }
      `}</style>
    </code>
  )
}

export function NameSteps() {
  const id = useId()
  const [written, setWritten] = useState("scan")
  const [namespace, setNamespace] = useState("/robot_b")
  const [text, setText] = useState("")
  const read = text.trim() ? readRule(text.trim()) : null
  const problem = typeof read === "string" ? read : null
  const rules: Rule[] = read && typeof read !== "string" ? [read] : []
  const who = identify({ node: "laser", namespace }, rules)
  const { expanded, rule, full, fault, unknown } = readName(written, who, rules)
  const stopped = problem ?? fault ?? unknown
  return (
    <FrictionFigure label="토픽 이름이 완성되는 과정을 따라가는 실습">
      <label htmlFor={`${id}-name`}>코드에 적은 이름</label>
      <input
        id={`${id}-name`}
        value={written}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        onChange={(event) => setWritten(event.target.value)}
      />
      <div className="picks" role="group" aria-label="이름 고르기">
        {NAMES.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === written}
            onClick={() => setWritten(name)}
          >
            <code>{name}</code>
          </button>
        ))}
      </div>
      <RadioChoices
        name={`${id}-space`}
        label="네임스페이스"
        value={namespace}
        options={SPACES.map((value) => ({
          value,
          label: value === "/" ? "없음(/)" : value,
        }))}
        onChange={setNamespace}
      />
      <label htmlFor={`${id}-rule`}>이름 바꾸기 규칙</label>
      <input
        id={`${id}-rule`}
        value={text}
        placeholder="비워 두면 규칙이 없습니다"
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        onChange={(event) => setText(event.target.value)}
      />
      <div className="picks" role="group" aria-label="규칙 고르기">
        {RULES.map((each) => (
          <button
            key={each}
            type="button"
            aria-pressed={each === text}
            onClick={() => setText(each === text ? "" : each)}
          >
            <code>{each}</code>
          </button>
        ))}
      </div>
      <ol>
        <li>
          <b>노드를 켭니다</b>
          <span>
            {problem ? (
              <>
                <code>{text.trim()}</code> 규칙을 읽지 못해 노드가 켜지지
                않습니다.
              </>
            ) : (
              <>
                노드의 이름은 <code>{who.node}</code>, 네임스페이스는{" "}
                <code>{who.namespace}</code>입니다.
              </>
            )}
          </span>
        </li>
        {!problem && (
          <li>
            <b>적은 이름을 검사합니다</b>
            <span>
              {fault?.stage === "written" ? (
                <Marked name={written} at={fault.at} />
              ) : (
                "쓸 수 있는 글자입니다."
              )}
            </span>
          </li>
        )}
        {!problem && fault?.stage !== "written" && (
          <li>
            <b>전체 이름으로 펼칩니다</b>
            <span>
              {unknown ? (
                <>
                  <code>{unknown}</code>에 넣을 값을 모릅니다.
                </>
              ) : (
                <>
                  {kindOf(written)} <code>{expanded}</code>
                </>
              )}
            </span>
          </li>
        )}
        {expanded && !problem && (
          <li>
            <b>규칙과 맞춰 봅니다</b>
            <span>
              {rule ? (
                <>
                  규칙과 맞습니다. 새 이름: <code>{full}</code>
                </>
              ) : text.trim() ? (
                "이 토픽에 맞는 규칙이 없어 그대로 둡니다."
              ) : (
                "규칙이 없어 그대로 둡니다."
              )}
            </span>
          </li>
        )}
        {full && fault?.stage === "full" && !problem && (
          <li>
            <b>완성된 이름을 검사합니다</b>
            <span>
              <Marked name={full} at={fault.at} />
            </span>
          </li>
        )}
      </ol>
      <Verdict tone={stopped ? "slip" : "stick"}>
        <span role="status">
          {problem ? (
            <>
              {PROBLEM_MEANING[problem]}
              <small lang="en">{said(problem, text)}</small>
            </>
          ) : fault ? (
            <>
              {MEANING[fault.says]}
              <small lang="en">{fault.says}</small>
            </>
          ) : unknown ? (
            <>
              {"{node}, {ns}, {namespace}만 바꿔 넣을 수 있습니다."}
              <small lang="en">unknown substitution: {unknown}</small>
            </>
          ) : (
            <>다른 노드에 보이는 이름: {full}</>
          )}
        </span>
      </Verdict>
      <style jsx>{`
        label {
          display: block;
          margin-top: 0.5rem;
          font-size: 0.9rem;
          font-weight: 600;
        }
        input {
          width: 100%;
          min-height: 2.75rem;
          margin: 0.25rem 0;
          padding: 0 0.6rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font-family: ui-monospace, monospace;
          font-size: 1rem;
        }
        .picks {
          display: flex;
          flex-wrap: wrap;
          gap: 0.35rem;
          margin-bottom: 0.6rem;
        }
        button {
          min-height: 2.5rem;
          padding: 0 0.55rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        button[aria-pressed="true"] {
          border-color: var(--fr-accent);
          background: color-mix(in srgb, var(--fr-accent) 18%, transparent);
        }
        code {
          padding: 0;
          border: 0;
          background: none;
          font-size: 0.86rem;
          overflow-wrap: anywhere;
        }
        ol {
          display: grid;
          gap: 0.45rem;
          margin: 0.75rem 0;
          padding: 0;
          list-style: none;
          counter-reset: step;
        }
        li {
          display: grid;
          gap: 0.1rem;
          margin: 0;
          padding: 0 0 0 1.9rem;
          position: relative;
          counter-increment: step;
          font-size: 0.92rem;
        }
        li::before {
          content: counter(step);
          position: absolute;
          left: 0;
          display: grid;
          place-items: center;
          width: 1.35rem;
          height: 1.35rem;
          border: 1px solid var(--fr-faint);
          border-radius: 50%;
          font-size: 0.75rem;
        }
        small {
          display: block;
          margin-top: 0.15rem;
          font-size: 0.8rem;
          font-weight: 400;
          overflow-wrap: anywhere;
        }
      `}</style>
    </FrictionFigure>
  )
}
