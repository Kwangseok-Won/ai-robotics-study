"use client"

/**
 * Lesson 6, A* one node at a time (Modern Robotics Section 10.2.4, Algorithm 10.1). The
 * video on that section follows the search through a graph of six nodes. Its pictures may
 * not be copied, so this figure computes the same search again from the costs and the
 * distances that the transcript states, in a layout of its own. The second graph is the
 * lesson's counterexample: its heuristic is admissible but not consistent, and the
 * algorithm misses the shortest path.
 *
 * The search is graph-search.ts, tested against Octave; this file only draws and formats.
 * OPEN and CLOSED have the colours of the grid widget CSpaceAStar in the same lesson.
 */

import { Fragment, useId, useState } from "react"

import {
  COUNTEREXAMPLE_GRAPH,
  VIDEO_GRAPH,
  VIDEO_OWN_EDGE,
  estTotalCost,
  routeTo,
  shortestRoute,
  traceGraphSearch,
  type NeighbourCheck,
  type SearchGraph,
  type SearchStep,
} from "@workspace/kinematics/graph-search"
import type { Vec2 } from "@workspace/kinematics"

import {
  Choices,
  RadioChoices,
  Verdict,
  arrow,
  fmt,
  toSvg,
} from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgViewBox } from "./svg-number"

/* ---------------------------------- Graphs --------------------------------- */

type GraphName = "video" | "counterexample"

interface Scene {
  graph: SearchGraph
  /** The part of the plane that the drawing shows. */
  view: { left: number; right: number; bottom: number; top: number }
  /** Where the word for the goal stands. */
  goalLabel: "right" | "below"
}

const SCENES: Record<GraphName, Scene> = {
  video: {
    graph: VIDEO_GRAPH,
    view: { left: -21.7, right: 4.3, bottom: -9.5, top: 11.1 },
    goalLabel: "right",
  },
  counterexample: {
    graph: COUNTEREXAMPLE_GRAPH,
    view: { left: -1.5, right: 16.5, bottom: -2.3, top: 6.1 },
    goalLabel: "below",
  },
}

const GRAPH_OPTIONS: { value: GraphName; label: string }[] = [
  { value: "video", label: "영상의 노드 6개" },
  { value: "counterexample", label: "반례의 노드 4개" },
]

type Policy = "skip" | "reopen"

const POLICIES: { value: Policy; label: string }[] = [
  { value: "skip", label: "다시 열지 않기" },
  { value: "reopen", label: "다시 열기" },
]

/* ---------------------------------- Words ---------------------------------- */

/** "∞" or a whole number; every cost of the two graphs is one. */
const num = (value: number) => fmt(value, 0)

/** A node name with the object particle: 일을, 이를, 삼을, 사를, 오를, 육을, 에스를 ... */
const withObject = (name: string) =>
  `${name}${"136".includes(name) ? "을" : "를"}`

const list = (graph: SearchGraph, nodes: readonly number[]) =>
  nodes.map((node) => graph.names[node]).join(", ")

const route = (graph: SearchGraph, nodes: readonly number[]) =>
  nodes.map((node) => graph.names[node]).join(" → ")

/** "4 (22)": a node of OPEN with its est_total_cost, as in the lesson's table. */
const openName = (graph: SearchGraph, step: SearchStep, node: number) =>
  `${graph.names[node]} (${num(estTotalCost(graph, step, node))})`

const isNew = (check: NeighbourCheck) =>
  check.outcome === "cheaper" || check.outcome === "reopened"

/** Line 9 passed over a node to which this pass had found a cheaper path. */
const isMissed = (check: NeighbourCheck) =>
  check.outcome === "closed" && check.tentative < check.known

type NodeState = "unseen" | "open" | "closed"

const stateOf = (step: SearchStep, node: number): NodeState =>
  step.closed.includes(node)
    ? "closed"
    : step.open.includes(node)
      ? "open"
      : "unseen"

/* --------------------------------- Drawing --------------------------------- */

/** Width in CSS px of the drawing on a phone of 390 px; sizes below are in these px. */
const PHONE_WIDTH = 324

function GraphView({
  scene,
  step,
  path,
  label,
}: {
  scene: Scene
  step: SearchStep
  /** The nodes of the path that the search returned; empty before the end. */
  path: readonly number[]
  label: string
}) {
  const { graph, view, goalLabel } = scene
  const { names, positions, edges, start, goal } = graph
  const width = view.right - view.left
  const px = (size: number) => (size * width) / PHONE_WIDTH
  const r = px(14)
  const at = (node: number): Vec2 => toSvg(positions[node]!)

  /** An arrow along the edge from the parent to its child, between the two circles. */
  const link = (from: number, to: number) => {
    const [p, q] = [at(from), at(to)]
    const length = Math.hypot(q[0] - p[0], q[1] - p[1])
    const ux = (q[0] - p[0]) / length
    const uy = (q[1] - p[1]) / length
    return arrow(
      [p[0] + ux * r, p[1] + uy * r],
      [q[0] - ux * r, q[1] - uy * r],
      px(10)
    )!
  }

  const onPath = new Set(path.slice(1))
  const written = new Set(step.checks.filter(isNew).map((c) => c.nbr))
  const links = step.parent.flatMap((parent, node) =>
    parent === null
      ? []
      : [
          {
            node,
            ...link(parent, node),
            tone: onPath.has(node)
              ? "route"
              : written.has(node)
                ? "fresh"
                : "tree",
          },
        ]
  )
  const missed = step.checks.find(isMissed)
  const cross = (() => {
    if (!missed || step.current === null) return null
    const [p, q] = [at(step.current), at(missed.nbr)]
    const t = 0.72
    return {
      line: svgLine(p, q),
      center: [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])] as Vec2,
      d: px(6),
    }
  })()

  return (
    <svg
      className="graph"
      viewBox={svgViewBox(view.left, -view.top, width, view.top - view.bottom)}
      role="img"
      aria-label={label}
    >
      {edges.map((e, i) => (
        <line key={i} className="edge" {...svgLine(at(e.a), at(e.b))} />
      ))}
      {links.map((l) => (
        <g key={l.node} className={l.tone}>
          <line className="shaft" {...l.line} />
          <polygon className="head" points={l.head} />
        </g>
      ))}
      {cross && (
        <g>
          <line className="passed" {...cross.line} />
          {[1, -1].map((side) => (
            <line
              key={side}
              className="cross"
              {...svgLine(
                [cross.center[0] - cross.d, cross.center[1] - side * cross.d],
                [cross.center[0] + cross.d, cross.center[1] + side * cross.d]
              )}
            />
          ))}
        </g>
      )}
      {edges.map((e, i) => {
        const [p, q] = [at(e.a), at(e.b)]
        return (
          <text
            key={i}
            className="cost"
            x={svgNum((p[0] + q[0]) / 2)}
            y={svgNum((p[1] + q[1]) / 2)}
            dy="0.35em"
            textAnchor="middle"
            fontSize={svgNum(px(13))}
            strokeWidth={svgNum(px(5))}
          >
            {num(e.cost)}
          </text>
        )
      })}
      {names.map((name, node) => (
        <g key={name} className={stateOf(step, node)}>
          {node === step.current && (
            <circle className="current" {...svgCircle(at(node), r + px(4))} />
          )}
          <circle className="node" {...svgCircle(at(node), r)} />
          <text
            className="name"
            x={svgNum(at(node)[0])}
            y={svgNum(at(node)[1])}
            dy="0.35em"
            textAnchor="middle"
            fontSize={svgNum(px(15))}
          >
            {name}
          </text>
        </g>
      ))}
      <text
        className="role"
        x={svgNum(at(start)[0])}
        y={svgNum(at(start)[1] + px(30))}
        dy="0.35em"
        textAnchor="middle"
        fontSize={svgNum(px(12.5))}
      >
        출발
      </text>
      <text
        className="role"
        x={svgNum(at(goal)[0] + (goalLabel === "right" ? px(22) : 0))}
        y={svgNum(at(goal)[1] + (goalLabel === "right" ? 0 : px(30)))}
        dy="0.35em"
        textAnchor={goalLabel === "right" ? "start" : "middle"}
        fontSize={svgNum(px(12.5))}
      >
        목표
      </text>
      <style jsx>{`
        .graph {
          display: block;
          width: 100%;
          height: auto;
          max-width: 26rem;
          margin: 0 auto;
        }
        line,
        circle {
          vector-effect: non-scaling-stroke;
        }
        .edge {
          stroke: color-mix(in srgb, currentColor 34%, transparent);
          stroke-width: 1.5px;
        }
        .tree {
          --tone: color-mix(in srgb, currentColor 80%, var(--fr-gap));
        }
        .fresh {
          --tone: var(--fr-accent);
        }
        .route {
          --tone: var(--path);
        }
        .shaft {
          stroke: var(--tone);
          stroke-width: 3px;
        }
        .route .shaft {
          stroke-width: 5px;
        }
        .head {
          fill: var(--tone);
        }
        .passed {
          stroke: var(--fr-slip);
          stroke-width: 2.5px;
          stroke-dasharray: 5 4;
        }
        .cross {
          stroke: var(--fr-slip);
          stroke-width: 3px;
          stroke-linecap: round;
        }
        .cost,
        .role {
          fill: currentColor;
          font-variant-numeric: tabular-nums;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-linejoin: round;
        }
        .role {
          stroke: none;
          font-weight: 600;
        }
        .node {
          fill: var(--fr-gap);
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
        }
        .open .node {
          fill: var(--open);
          stroke: currentColor;
          stroke-width: 2px;
          stroke-dasharray: 5 3;
        }
        .closed .node {
          fill: var(--closed);
          stroke: currentColor;
          stroke-width: 2px;
        }
        .current {
          fill: none;
          stroke: currentColor;
          stroke-width: 2.5px;
        }
        .name {
          fill: currentColor;
          font-weight: 700;
        }
      `}</style>
    </svg>
  )
}

/* --------------------------------- Read-outs ------------------------------- */

/** A node as the drawing shows it, for the first column of the table. */
function Disc({ name, state }: { name: string; state: NodeState }) {
  return (
    <span className={`disc ${state}`}>
      {name}
      <style jsx>{`
        .disc {
          display: inline-block;
          box-sizing: border-box;
          width: 1.55rem;
          height: 1.55rem;
          border: 1.5px solid var(--fr-muted);
          border-radius: 50%;
          background: var(--fr-gap);
          font-weight: 700;
          line-height: 1.35rem;
          text-align: center;
        }
        .open {
          border: 1.5px dashed currentColor;
          background: var(--open);
        }
        .closed {
          border-color: currentColor;
          background: var(--closed);
        }
      `}</style>
    </span>
  )
}

/** OPEN in its sorted order and CLOSED in the order of arrival, with their marks. */
function Lists({ graph, step }: { graph: SearchGraph; step: SearchStep }) {
  return (
    <dl className="lists">
      <dt>
        <span className="mark open" />
        OPEN
      </dt>
      <dd>
        {step.open.length === 0
          ? "비었습니다"
          : step.open.map((node, i) => (
              <Fragment key={node}>
                {i > 0 && ", "}
                <span className={i === 0 && !step.found ? "next" : undefined}>
                  {openName(graph, step, node)}
                </span>
              </Fragment>
            ))}
      </dd>
      <dt>
        <span className="mark closed" />
        CLOSED
      </dt>
      <dd>
        {step.closed.length === 0 ? "비었습니다" : list(graph, step.closed)}
      </dd>
      <style jsx>{`
        .lists {
          display: grid;
          grid-template-columns: auto minmax(0, 1fr);
          gap: 0.2rem 0.75rem;
          margin: 0.5rem 0 0;
          font-variant-numeric: tabular-nums;
        }
        dt {
          font-weight: 600;
        }
        dd {
          margin: 0;
        }
        .mark {
          display: inline-block;
          width: 0.85rem;
          height: 0.85rem;
          margin-right: 0.4rem;
          border: 1.5px solid currentColor;
          border-radius: 50%;
          vertical-align: -0.1rem;
        }
        .open {
          border-style: dashed;
          background: var(--open);
        }
        .closed {
          background: var(--closed);
        }
        .next {
          font-weight: 700;
          text-decoration: underline;
          text-underline-offset: 0.2em;
        }
      `}</style>
    </dl>
  )
}

/** What lines 9 to 14 do with the neighbours of the node taken from OPEN. */
function Checks({ graph, step }: { graph: SearchGraph; step: SearchStep }) {
  const { names } = graph
  const from = step.pastCost[step.current!]!
  const skipped = step.checks.filter(
    (c) => c.outcome === "closed" && !isMissed(c)
  )
  const looked = step.checks.filter((c) => !skipped.includes(c))
  return (
    <ul className="checks">
      {looked.map((c) => (
        <li key={c.nbr}>
          <span className="nbr">이웃 {names[c.nbr]}</span>
          <span className="sum">
            {num(from)} + {num(c.cost)} = {num(c.tentative)}{" "}
            {c.tentative < c.known ? "<" : "≥"} {num(c.known)}
          </span>
          <span className="result">
            {isMissed(c)
              ? "더 싼 길이지만 CLOSED에 있어 건너뜁니다 (9행)."
              : c.outcome === "kept"
                ? "그대로 둡니다."
                : c.outcome === "reopened"
                  ? "다시 엽니다."
                  : c.known === Infinity
                    ? "OPEN에 넣습니다."
                    : "값을 고칩니다."}
          </span>
        </li>
      ))}
      {skipped.length > 0 && (
        <li>
          <span className="nbr">
            이웃{" "}
            {list(
              graph,
              skipped.map((c) => c.nbr)
            )}
          </span>
          <span className="result">CLOSED에 있어 건너뜁니다 (9행).</span>
        </li>
      )}
      <style jsx>{`
        .checks {
          margin: 0.35rem 0 0;
          padding: 0;
          list-style: none;
          font-variant-numeric: tabular-nums;
        }
        li {
          display: flex;
          flex-wrap: wrap;
          gap: 0 0.6rem;
          margin: 0;
          padding: 0.2rem 0;
        }
        .nbr {
          min-width: 3.1rem;
          font-weight: 600;
        }
        .sum {
          min-width: 8rem;
        }
      `}</style>
    </ul>
  )
}

/** past_cost, h, their sum and the parent of every node. */
function NodeTable({ graph, step }: { graph: SearchGraph; step: SearchStep }) {
  const { names, h } = graph
  const written = new Set(step.checks.filter(isNew).map((c) => c.nbr))
  return (
    <table className="nodes">
      <thead>
        <tr>
          <th scope="col">노드</th>
          <th scope="col">past_cost</th>
          <th scope="col">+ h</th>
          <th scope="col">= est_total_cost</th>
          <th scope="col">parent</th>
        </tr>
      </thead>
      <tbody>
        {names.map((name, node) => {
          const parent = step.parent[node]!
          return (
            <tr
              key={name}
              className={written.has(node) ? "written" : undefined}
            >
              <th scope="row">
                <Disc name={name} state={stateOf(step, node)} />
              </th>
              <td className="value">{num(step.pastCost[node]!)}</td>
              <td>+ {num(h[node]!)}</td>
              <td className="value">
                = {num(estTotalCost(graph, step, node))}
              </td>
              <td className="value">
                {parent === null ? "없음" : names[parent]}
              </td>
            </tr>
          )
        })}
      </tbody>
      <style jsx>{`
        .nodes {
          display: table;
          width: 100%;
          margin: 0;
          border-collapse: collapse;
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
        }
        /* The class comes first to outrank the table styles of both sites. */
        .nodes thead,
        .nodes tr,
        .nodes th,
        .nodes td {
          border: 0;
          background: none;
        }
        .nodes th,
        .nodes td {
          padding: 0.15rem 0.2rem;
          text-align: center;
          white-space: nowrap;
        }
        .nodes thead th {
          border-bottom: 1px solid var(--fr-border);
          color: var(--fr-muted);
          font-size: 0.8rem;
          font-weight: 600;
        }
        .nodes .written {
          background: color-mix(in srgb, var(--fr-accent) 14%, transparent);
        }
        .written .value {
          font-weight: 700;
        }
      `}</style>
    </table>
  )
}

/* ---------------------------------- Widget --------------------------------- */

export function AStarSteps() {
  const id = useId()
  const [name, setName] = useState<GraphName>("video")
  const [policy, setPolicy] = useState<Policy>("skip")
  const [index, setIndex] = useState(0)

  const scene = SCENES[name]
  const { graph } = scene
  const { names, goal } = graph
  const steps = traceGraphSearch(graph, {
    reopen: name === "counterexample" && policy === "reopen",
  })
  const last = steps.length - 1
  const step = steps[index]!
  const path = step.found ? routeTo(step.parent, goal) : []
  const best = shortestRoute(graph)
  const cost = step.pastCost[goal]!
  const optimal = cost === best.cost
  const ownEdge = VIDEO_GRAPH.edges[VIDEO_OWN_EDGE]!

  const spoken = [
    `노드 ${names.length}개의 그래프입니다.`,
    `${last}단계 가운데 ${index}단계입니다.`,
    `OPEN: ${step.open.map((n) => openName(graph, step, n)).join(", ") || "비었습니다"}.`,
    `CLOSED: ${list(graph, step.closed) || "비었습니다"}.`,
    ...(step.found
      ? [`경로는 ${route(graph, path)}, 비용은 ${num(cost)}입니다.`]
      : []),
  ]

  return (
    <RebuiltFigure
      label="A* 알고리즘을 한 단계씩 따라가는 그림"
      title="A*가 노드를 하나씩 꺼내는 순서"
      source={{
        name: "Modern Robotics 10.2.4절 영상과 대본",
        href: "https://modernrobotics.northwestern.edu/nu-gm-book-resource/10-2-4-graph-search/",
      }}
      note={
        name === "video"
          ? `엣지의 비용과 h는 대본에 나온 값입니다. 노드의 위치와, 대본에 없는 노드 ${names[ownEdge.a]}, ${names[ownEdge.b]} 사이의 비용 ${num(ownEdge.cost)}는 이 수업이 정했습니다.`
          : "반례의 그래프는 이 수업이 만든 것이고 영상에는 나오지 않습니다."
      }
    >
      <div className="a-star">
        <Choices
          label="그래프"
          value={name}
          options={GRAPH_OPTIONS}
          onChange={(value) => {
            setName(value)
            setIndex(0)
          }}
        />
        {name === "counterexample" && (
          <RadioChoices
            name={`${id}-policy`}
            label="CLOSED"
            value={policy}
            options={POLICIES}
            onChange={(value) => {
              setPolicy(value)
              setIndex(0)
            }}
          />
        )}
        <div className="layout">
          <div className="panel">
            <GraphView
              scene={scene}
              step={step}
              path={path}
              label={spoken.join(" ")}
            />
            <div className="stepper">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => setIndex(index - 1)}
              >
                이전 단계
              </button>
              <b>
                {index} / {last}
              </b>
              <button
                type="button"
                disabled={index === last}
                onClick={() => setIndex(index + 1)}
              >
                다음 단계
              </button>
            </div>
            <Lists graph={graph} step={step} />
            <p className="hint">
              괄호 안: est_total_cost, 밑줄: 다음에 꺼낼 노드
            </p>
          </div>
          <div className="panel">
            <div className="happened" aria-live="polite" aria-atomic="true">
              {step.current === null ? (
                <>
                  <strong>
                    출발 노드 {withObject(names[graph.start]!)} OPEN에 넣습니다
                    (1행).
                  </strong>
                  <p>
                    다른 노드의 past_cost는{" "}
                    <span className="whole">∞입니다 (2행).</span> 아직 찾은 길이
                    없다는 뜻입니다.
                  </p>
                </>
              ) : (
                <>
                  <strong>
                    노드 {withObject(names[step.current]!)} 꺼내 CLOSED에
                    넣습니다 (4, 5행).
                  </strong>
                  {step.found ? (
                    <Verdict tone={optimal ? "stick" : "slip"}>
                      목표를 꺼냈으므로 끝냅니다 (6, 7행). 경로는{" "}
                      <span className="whole">{route(graph, path)}</span>,
                      비용은 {num(cost)}입니다.{" "}
                      {optimal ? (
                        "이 그래프에서 가장 짧은 경로입니다."
                      ) : (
                        <>
                          더 짧은 경로{" "}
                          <span className="whole">
                            {route(graph, best.path)}
                          </span>
                          (비용 {num(best.cost)})를 놓쳤습니다.
                        </>
                      )}
                    </Verdict>
                  ) : (
                    <Checks graph={graph} step={step} />
                  )}
                </>
              )}
            </div>
            <NodeTable graph={graph} step={step} />
          </div>
        </div>
      </div>
      <style jsx>{`
        .a-star {
          --open: #7dd3fc;
          --closed: #fcd34d;
          --path: #be185d;
        }
        :global(.dark) .a-star,
        :global([data-theme="dark"]) .a-star {
          --open: #0369a1;
          --closed: #b45309;
          --path: #f472b6;
        }
        .layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 0.75rem 1.25rem;
          margin-top: 0.5rem;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: start;
          }
        }
        .panel {
          min-width: 0;
        }
        .stepper {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.9rem;
          margin-top: 0.6rem;
          font-variant-numeric: tabular-nums;
        }
        button {
          padding: 0.4rem 0.9rem;
          border: 1px solid var(--fr-faint);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          font-weight: 600;
          cursor: pointer;
        }
        button:disabled {
          opacity: 0.45;
          cursor: default;
        }
        .hint {
          margin: 0.3rem 0 0;
          color: var(--fr-muted);
          font-size: 0.8rem;
        }
        /* Room for the longest step, so that the table keeps its place. */
        .happened {
          min-height: 7.8rem;
          margin-bottom: 0.6rem;
        }
        .happened p {
          margin: 0.35rem 0 0;
        }
        .whole {
          white-space: nowrap;
        }
        .happened strong {
          display: block;
          margin-bottom: 0.35rem;
        }
      `}</style>
    </RebuiltFigure>
  )
}
