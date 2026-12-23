"use client"

/**
 * Lesson 13, section on keeping the whole path. The lesson describes GraphSLAM in words:
 * the robot's positions and the landmarks are points, and each drive or sighting joins
 * two of them. This figure draws that graph for the lesson's own corridor example, with
 * the positions to scale, and shows how the disagreement of one edge spreads over the
 * loop when all positions are adjusted together.
 *
 * The math is slam-graph.ts, tested against an orthogonal least-squares solution in
 * Octave and against the lesson's Kalman filter; this file draws and formats.
 */

import { useId, useState } from "react"

import type { Vec2 } from "@workspace/kinematics"
import { slamDefault } from "@workspace/kinematics/slam"
import {
  adjust,
  corridorGraph,
  predicted,
  residual,
  squareSum,
  type GraphEdge,
} from "@workspace/kinematics/slam-graph"

import {
  Choices,
  Legend,
  RangeField,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgNum } from "./svg-number"

const SOURCE = {
  name: "영문 위키백과 GraphSLAM 절",
  href: "https://en.wikipedia.org/w/index.php?title=Simultaneous_localization_and_mapping&oldid=1391420222#GraphSLAM",
}

type Step = "before" | "after"

const STEPS: { value: Step; label: string }[] = [
  { value: "before", label: "맞추기 전" },
  { value: "after", label: "맞춘 뒤" },
]

/** In the order of NODES in slam-graph.ts. */
const NAMES = ["x₀", "x₁", "x₂", "A", "B"]
const KINDS = { drive: "이동", sighting: "관측" }

/* --------------------------------- Drawing -------------------------------- */

const WIDTH = 346
const HEIGHT = 308
const AXIS = 288
/** Rows from top to bottom: the landmarks, then the robot's positions in time. */
const ROWS = [110, 184, 258, 36, 36]
const TIMES = ["출발", "전진 뒤", "복귀 뒤"]
/** Where the measured value stands on each edge, clear of the one crossing. */
const VALUE_AT = [0.45, 0.3, 0.5, 0.45, 0.72]
const TICKS = [2, 3, 4, 5, 6, 7, 8]
/** Space that an edge leaves around the centre of a node. */
const CLEAR = 15

const px = (x: number) => 64 + 38 * (x - 2)
const num = (value: number) => fmt(value).replace("-", "−")
const isRobot = (node: number) => node < TIMES.length

function Node({ node, x }: { node: number; x: number }) {
  const cx = px(x)
  const y = ROWS[node]!
  const value = `${num(x)} m`
  return (
    <g>
      {isRobot(node) ? (
        <rect
          className="node robot"
          x={svgNum(cx - 14)}
          y={y - 11}
          width={28}
          height={22}
          rx={5}
        />
      ) : (
        <circle className="node landmark" {...svgCircle([cx, y], 12)} />
      )}
      <text className="name" x={svgNum(cx)} y={y + 4.5} textAnchor="middle">
        {NAMES[node]}
      </text>
      {!isRobot(node) && (
        <text className="value" x={svgNum(cx)} y={y - 20} textAnchor="middle">
          {value}
        </text>
      )}
      {isRobot(node) && (
        <>
          <text
            className="muted"
            x={node === 1 ? svgNum(cx + 21) : 2}
            y={y - 3}
          >
            {TIMES[node]}
          </text>
          <text
            className="value"
            x={node === 1 ? svgNum(cx + 21) : 2}
            y={y + 13}
          >
            {value}
          </text>
        </>
      )}
    </g>
  )
}

function Edge({
  edge,
  positions,
  valueAt,
}: {
  edge: GraphEdge
  positions: readonly number[]
  valueAt: number
}) {
  const gap = Math.abs(residual(edge, positions))
  const from: Vec2 = [px(positions[edge.from]!), ROWS[edge.from]!]
  const to: Vec2 = [px(positions[edge.to]!), ROWS[edge.to]!]
  const at = (t: number): Vec2 => [
    from[0] + t * (to[0] - from[0]),
    from[1] + t * (to[1] - from[1]),
  ]
  const clear = CLEAR / Math.hypot(to[0] - from[0], to[1] - from[1])
  const shape = arrow(at(clear), at(1 - clear), 8 + 6 * gap)!
  const [x, y] = at(valueAt)
  return (
    <g className={gap > 0.005 ? "edge off" : "edge"}>
      <line
        {...shape.line}
        strokeWidth={svgNum(1.6 + 5 * gap)}
        strokeDasharray={
          edge.kind === "sighting"
            ? `${svgNum(6 + 6 * gap)} ${svgNum(4 + 3 * gap)}`
            : undefined
        }
      />
      <polygon points={shape.head} />
      <text x={svgNum(x)} y={svgNum(y + 4.5)} textAnchor="middle">
        {String(edge.measured).replace("-", "−")} m
      </text>
    </g>
  )
}

function Drawing({
  edges,
  positions,
  before,
  label,
}: {
  edges: readonly GraphEdge[]
  positions: readonly number[]
  before: readonly number[]
  label: string
}) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={label}
      fontSize={13}
    >
      {TICKS.map((x) => (
        <g key={x}>
          <line className="grid" x1={px(x)} y1={ROWS[3]} x2={px(x)} y2={AXIS} />
          <text className="muted" x={px(x)} y={AXIS + 15} textAnchor="middle">
            {x}
          </text>
        </g>
      ))}
      <text className="muted" x={px(8) + 14} y={AXIS + 15}>
        m
      </text>
      {before.map((x, node) =>
        Math.abs(x - positions[node]!) < 0.005 ? null : isRobot(node) ? (
          <rect
            key={node}
            className="former"
            x={px(x) - 14}
            y={ROWS[node]! - 11}
            width={28}
            height={22}
            rx={5}
          />
        ) : (
          <circle
            key={node}
            className="former"
            cx={px(x)}
            cy={ROWS[node]}
            r={12}
          />
        )
      )}
      {edges.map((edge, i) => (
        <Edge
          key={i}
          edge={edge}
          positions={positions}
          valueAt={VALUE_AT[i]!}
        />
      ))}
      {positions.map((x, node) => (
        <Node key={node} node={node} x={x} />
      ))}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          height: auto;
          max-width: 28rem;
          margin: 0 auto;
          font-variant-numeric: tabular-nums;
        }
        svg :global(text) {
          fill: currentColor;
        }
        svg :global(.muted) {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        svg :global(.value),
        svg :global(.name),
        svg :global(.edge text) {
          font-weight: 600;
        }
        svg :global(.edge text) {
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 5px;
          stroke-linejoin: round;
        }
        svg :global(.edge line) {
          stroke: var(--fr-muted);
        }
        svg :global(.edge polygon) {
          fill: var(--fr-muted);
        }
        svg :global(.off line) {
          stroke: var(--fr-tangent);
        }
        svg :global(.off polygon) {
          fill: var(--fr-tangent);
        }
        svg :global(.node) {
          fill: var(--fr-gap);
          stroke-width: 2px;
        }
        svg :global(.robot) {
          stroke: var(--fr-accent);
        }
        svg :global(.landmark) {
          stroke: var(--fr-cone);
        }
        .former {
          fill: none;
          stroke: var(--fr-muted);
          stroke-dasharray: 3 2;
        }
        .grid {
          stroke: var(--fr-border);
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- Widget --------------------------------- */

export function SlamGraph() {
  const id = useId()
  const [{ step, rStd }, setState] = useState({
    step: "before" as Step,
    rStd: slamDefault.rStd,
  })
  const { before, edges } = corridorGraph(rStd)
  const after = adjust(edges, before)
  const positions = step === "before" ? before : after
  const gaps = edges.map((edge) => residual(edge, positions))
  // The first and the last edge are the two sightings of A. The drives have the same
  // variance as the first sighting and therefore the same share.
  const first = fmt(Math.abs(gaps[0]!))
  const again = fmt(Math.abs(gaps[4]!))
  const message =
    step === "before"
      ? `x₂에서 A로 가는 엣지에만 ${again} m의 차이가 있습니다.`
      : `차이가 네 엣지에 나뉩니다. x₂ → A에 ${again} m, 다른 세 곳에 ${first} m씩입니다.`
  return (
    <RebuiltFigure
      label="로봇의 위치와 랜드마크를 이은 그래프"
      title="복도 예제를 그래프로 그려 한꺼번에 맞추기"
      source={SOURCE}
      note="원문에는 그림이 없습니다. 위치와 측정값, 오차의 표준편차는 이 수업의 복도 예제에서 가져왔습니다."
    >
      <div className="layout">
        <div className="controls">
          <Choices
            label="위치"
            value={step}
            options={STEPS}
            onChange={(value) => setState((s) => ({ ...s, step: value }))}
          />
          <RangeField
            id={`${id}-noise`}
            label="A를 다시 잴 때의 오차 표준편차"
            value={rStd}
            min={0.25}
            max={1.5}
            step={0.25}
            display={`${fmt(rStd)} m`}
            // The positions before the adjustment do not depend on it.
            onChange={(value) => setState({ step: "after", rStd: value })}
          />
        </div>
        <div className="result">
          <Verdict tone="neutral">{message}</Verdict>
        </div>
        <div className="drawing">
          <Drawing
            edges={edges}
            positions={positions}
            before={before}
            label={`${step === "before" ? "맞추기 전" : "맞춘 뒤"} 위치는 ${positions
              .map((x, node) => `${NAMES[node]} ${num(x)} m`)
              .join(", ")}입니다. ${message}`}
          />
          <Legend
            items={[
              { tone: "muted", label: "이동", shape: "line" },
              { tone: "muted", label: "관측", shape: "dash" },
              { tone: "tangent", label: "측정과 예상이 다름", shape: "line" },
            ]}
          />
          <p className="hint">
            선 위의 수는 측정값입니다. 점선으로 그린 도형은 맞추기 전의
            위치입니다.
          </p>
        </div>
        <div className="numbers">
          <table>
            <thead>
              <tr>
                <th scope="col">엣지</th>
                <th scope="col">측정</th>
                <th scope="col">예상</th>
                <th scope="col">차이</th>
                <td className="unit">단위 m</td>
              </tr>
            </thead>
            <tbody>
              {edges.map((edge, i) => (
                <tr key={i}>
                  <th scope="row">
                    {NAMES[edge.from]} → {NAMES[edge.to]}{" "}
                    <span className="kind">{KINDS[edge.kind]}</span>
                  </th>
                  <td>{num(edge.measured)}</td>
                  <td>{num(predicted(edge, positions))}</td>
                  <td>{num(gaps[i]!)}</td>
                  <td className="track" aria-hidden="true">
                    <span
                      style={{ width: `${svgNum(100 * Math.abs(gaps[i]!))}%` }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="hint">
            차이를 표준편차로 나누어 제곱한 값의 합은{" "}
            <b>{fmt(squareSum(edges, positions))}</b>입니다.
          </p>
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 0.6rem 1.25rem;
        }
        .layout > * {
          min-width: 0;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
            grid-template-rows: auto auto 1fr;
          }
          .drawing {
            grid-column: 1;
            grid-row: 1 / span 3;
          }
          .controls,
          .result,
          .numbers {
            grid-column: 2;
          }
        }
        .controls {
          container-type: inline-size;
        }
        table {
          display: table;
          width: 100%;
          margin: 0;
          border-collapse: collapse;
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
        }
        tr,
        th,
        td {
          border: 0;
          background: none;
        }
        th,
        td {
          padding: 0.2rem 0.3rem 0.2rem 0;
          text-align: right;
          white-space: nowrap;
        }
        thead th,
        .unit {
          color: var(--fr-muted);
          font-weight: 400;
        }
        th:first-child {
          text-align: left;
        }
        tbody tr {
          border-top: 1px solid var(--fr-border);
        }
        tbody th {
          font-weight: 600;
        }
        .kind {
          color: var(--fr-muted);
          font-weight: 400;
        }
        .track {
          width: 30%;
          padding-right: 0;
        }
        .track span {
          display: block;
          height: 0.6rem;
          background: var(--fr-tangent);
        }
        .hint {
          margin: 0.6rem 0 0;
          color: var(--fr-muted);
          font-size: 0.85rem;
          line-height: 1.55;
        }
      `}</style>
    </RebuiltFigure>
  )
}
