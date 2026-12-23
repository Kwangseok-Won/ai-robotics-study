/**
 * How ROS 2 reads the name of a topic: check what is written, expand it, remap it, check the
 * result. A port of rcl/src/rcl/validate_topic_name.c, expand_topic_name.c, arguments.c and
 * remap.c, and of rmw/src/validate_full_topic_name.c (Apache-2.0, branch lyrical). The tests
 * compare it with ROS 2 Lyrical through fixtures/ros2-names.json (tools/ros/record_names.py).
 */

/** What ROS 2 prints about a name, and the position of the character it points at. */
export type Fault = { says: string; at: number }

const isDigit = (letter: string | undefined) =>
  letter !== undefined && letter >= "0" && letter <= "9"
const isWord = (letter: string) => /^\w$/.test(letter)
/** Longest full name, with its first slash. */
export const LONGEST = 247

/** The check of a name as it is written in the code or on the command line. */
export function checkWritten(name: string): Fault | null {
  const fault = (says: string, at: number) => ({ says, at })
  const last = name.length - 1
  if (!name) return fault("topic name must not be empty string", 0)
  if (isDigit(name[0]))
    return fault("topic name token must not start with a number", 0)
  if (name[last] === "/")
    return fault("topic name must not end with a forward slash", last)
  let brace = -1
  for (let i = 0; i <= last; i++) {
    const letter = name[i]!
    if (isDigit(letter) && brace >= 0 && i - 1 === brace)
      return fault("substitution name must not start with a number", i)
    if (isWord(letter)) continue
    if (letter === "}") {
      if (brace < 0)
        return fault(
          "topic name must not have unmatched (unbalanced) curly braces '{}'",
          i
        )
      brace = -1
    } else if (letter === "~") {
      if (i > 0)
        return fault(
          "topic name must not have tilde '~' unless it is the first character",
          i
        )
    } else if (brace >= 0)
      return fault(
        "substitution name must not contain characters other than alphanumerics or '_'",
        i
      )
    else if (letter === "{") brace = i
    else if (letter !== "/")
      return fault(
        "topic name must not contain characters other than alphanumerics, '_', '~', '{', or '}'",
        i
      )
  }
  if (brace >= 0)
    return fault(
      "topic name must not have unmatched (unbalanced) curly braces '{}'",
      brace
    )
  for (let i = 0; i < last; i++) {
    if (name[i] === "/" && isDigit(name[i + 1]))
      return fault("topic name token must not start with a number", i + 1)
    if (i === 1 && name[0] === "~" && name[1] !== "/")
      return fault(
        "topic name must not have a tilde '~' that is not followed by a forward slash '/'",
        1
      )
  }
  return null
}

/** The check of a finished name, just before ROS 2 creates the topic. */
export function checkFull(name: string): Fault | null {
  const fault = (says: string, at: number) => ({ says, at })
  const last = name.length - 1
  if (!name) return fault("topic name must not be empty", 0)
  if (name[0] !== "/")
    return fault("topic name must be absolute, it must lead with a '/'", 0)
  if (name[last] === "/")
    return fault("topic name must not end with a '/'", last)
  for (let i = 0; i <= last; i++)
    if (!isWord(name[i]!) && name[i] !== "/")
      return fault(
        "topic name must not contain characters other than alphanumerics, '_', or '/'",
        i
      )
  for (let i = 0; i < last; i++) {
    if (name[i] !== "/") continue
    if (name[i + 1] === "/")
      return fault("topic name must not contain repeated '/'", i + 1)
    if (isDigit(name[i + 1]))
      return fault(
        "topic name must not have a token that starts with a number",
        i + 1
      )
  }
  if (name.length > LONGEST)
    return fault("topic length should not exceed '255U - 8U'", LONGEST - 1)
  return null
}

export type Node = { node: string; namespace: string }

/** The full name, or the word in braces that ROS 2 does not know. */
export function expandName(
  name: string,
  { node, namespace }: Node
): string | { unknown: string } {
  const inside = (rest: string) =>
    namespace.length === 1 ? namespace + rest : `${namespace}/${rest}`
  let full = name[0] === "~" ? inside(node + name.slice(1)) : name
  for (;;) {
    const word = full.match(/\{[^}]*\}/)?.[0]
    if (!word) break
    const value =
      word === "{node}"
        ? node
        : word === "{ns}" || word === "{namespace}"
          ? namespace
          : null
    if (value === null) return { unknown: word }
    full = full.replaceAll(word, value)
  }
  return full[0] === "/" ? full : inside(full)
}

export type Rule = {
  /** The rule holds for the node of this name only. */
  only?: string
  kind: "node" | "namespace" | "topic" | "service" | "topic or service"
  match: string
  to: string
}
export type RuleProblem = "wildcard" | "backreference" | "unreadable"

const TOKEN = "(?:(?!__)[A-Za-z_])(?:(?!__)\\w)*"
const NAME = `(?:~/|/)?${TOKEN}(?:/${TOKEN})*`
const RULE = new RegExp(
  `^(?:(${TOKEN}):)?(?:__(?:node|name):=(${TOKEN})|__ns:=(/(?:${TOKEN}(?:/${TOKEN})*/?)?)|(rostopic://|rosservice://)?(${NAME}):=(${NAME}))$`
)

/** Read one rule of `--ros-args -r <rule>`. */
export function readRule(text: string): Rule | RuleProblem {
  const [, only, node, namespace, url, match, to] = text.match(RULE) ?? []
  const target = only ? { only } : {}
  if (node) return { ...target, kind: "node", match: "", to: node }
  if (namespace)
    return { ...target, kind: "namespace", match: "", to: namespace }
  if (match && to)
    return {
      ...target,
      kind:
        url === "rostopic://"
          ? "topic"
          : url === "rosservice://"
            ? "service"
            : "topic or service",
      match,
      to,
    }
  const [left = "", right = ""] = text.split(":=")
  if (left.includes("*")) return "wildcard"
  if (/\\\d/.test(right)) return "backreference"
  return "unreadable"
}

/** The name and the namespace of a node. Its new name decides which rules hold for it. */
export function identify(written: Node, rules: readonly Rule[]): Node {
  const first = (kind: Rule["kind"], node: string) =>
    rules.find((rule) => rule.kind === kind && (rule.only ?? node) === node)?.to
  const node = first("node", written.node) ?? written.node
  return { node, namespace: first("namespace", node) ?? written.namespace }
}

export type Reading = {
  /** Full name before the rules. */
  expanded?: string
  /** The first rule that fits. Later rules are not read. */
  rule?: Rule
  /** Full name after the rule. */
  full?: string
  /** What stopped it. */
  fault?: Fault & { stage: "written" | "full" }
  unknown?: string
}

/** Every step from the written name to the name that other nodes see. */
export function readName(
  written: string,
  who: Node,
  rules: readonly Rule[] = [],
  kind: "topic" | "service" = "topic"
): Reading {
  const first = checkWritten(written)
  if (first) return { fault: { ...first, stage: "written" } }
  const expanded = expandName(written, who)
  if (typeof expanded !== "string") return { unknown: expanded.unknown }
  const rule = rules.find(
    (each) =>
      (each.kind === kind || each.kind === "topic or service") &&
      (each.only ?? who.node) === who.node &&
      expandName(each.match, who) === expanded
  )
  const full = rule ? (expandName(rule.to, who) as string) : expanded
  const last = checkFull(full)
  return {
    expanded,
    ...(rule && { rule }),
    full,
    ...(last && { fault: { ...last, stage: "full" as const } }),
  }
}

/** The full name of a topic whose written name is known to be good. */
export const topicOf = (written: string, who: Node, rules: readonly Rule[]) =>
  readName(written, who, rules).full!
