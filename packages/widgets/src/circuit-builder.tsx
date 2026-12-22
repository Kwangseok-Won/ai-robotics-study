"use client"

/**
 * Hierholzer's method on the map of bridges: a drive that got stuck, and loops over the
 * bridges that are left, which are spliced into it at a land where bridges are left.
 */

import { useState } from "react"

import {
  BRIDGES,
  BRIDGE_MAPS,
  NORTH,
  WEST,
  driveUntilStuck,
  splice,
  unusedAt,
  type Route,
} from "@workspace/kinematics/graph-routes"

import { BridgeMap, LAND_NAMES, SHORT_NAMES } from "./bridge-map"
import { Choices, FrictionFigure, Values, Verdict } from "./friction-shared"
import { Actions } from "./routes-shared"

type Count = "8" | "9"
const starts = { "8": WEST, "9": NORTH }
const begin = (map: Count) =>
  driveUntilStuck(BRIDGES, starts[map], [], BRIDGE_MAPS[map])

const GAP = 35
const chipX = (i: number) => 22 + GAP * i

/** Lands in the order of a route, joined by lines. Chips from `loop` on are a loop. */
function Chain({
  route,
  x = 0,
  y,
  inserted,
  loop = false,
}: {
  route: Route
  x?: number
  y: number
  /** First and last chip of the loop that was spliced in last. */
  inserted?: readonly [number, number]
  loop?: boolean
}) {
  const isLoop = (i: number) =>
    loop || (inserted !== undefined && i >= inserted[0] && i <= inserted[1])
  return (
    <g>
      {route.edges.map((_, i) => (
        <line
          key={i}
          className={isLoop(i) && isLoop(i + 1) ? "loop" : ""}
          x1={x + chipX(i)}
          y1={y}
          x2={x + chipX(i + 1)}
          y2={y}
        />
      ))}
      {route.nodes.map((land, i) => (
        <g key={i} className={isLoop(i) ? "loop" : ""}>
          <circle cx={x + chipX(i)} cy={y} r="13" />
          <text x={x + chipX(i)} y={y + 4.5} textAnchor="middle">
            {SHORT_NAMES[land]}
          </text>
        </g>
      ))}
      <style jsx>{`
        line {
          stroke: var(--fr-accent);
          stroke-width: 3px;
        }
        circle {
          fill: color-mix(in srgb, var(--fr-accent) 16%, var(--fr-gap));
          stroke: var(--fr-accent);
          stroke-width: 2px;
        }
        .loop circle {
          fill: color-mix(in srgb, var(--fr-force) 16%, var(--fr-gap));
          stroke: var(--fr-force);
        }
        line.loop {
          stroke: var(--fr-force);
        }
        text {
          fill: currentColor;
          font-size: 14px;
          font-weight: 700;
        }
      `}</style>
    </g>
  )
}

export function CircuitBuilder() {
  const [map, setMap] = useState<Count>("8")
  const [route, setRoute] = useState<Route>(() => begin("8"))
  const [loop, setLoop] = useState<{ at: number; route: Route } | null>(null)
  const [inserted, setInserted] = useState<readonly [number, number]>()
  const [loops, setLoops] = useState(0)
  const [hint, setHint] = useState("")
  const bridges: readonly number[] = BRIDGE_MAPS[map]
  const total = bridges.length
  const left = total - route.edges.length
  const start = route.nodes[0]!
  const end = route.nodes.at(-1)!

  const restart = (next: Count) => {
    setMap(next)
    setRoute(begin(next))
    setLoop(null)
    setInserted(undefined)
    setLoops(0)
    setHint("")
  }
  const branch = (land: number) => {
    if (left === 0) return
    if (unusedAt(BRIDGES, route.edges, land, bridges).length === 0) {
      setLoop(null)
      setHint(
        `${LAND_NAMES[land]}에는 남은 다리가 없습니다. 다른 땅을 누르세요.`
      )
      return
    }
    setLoop({
      at: route.nodes.indexOf(land),
      route: driveUntilStuck(BRIDGES, land, route.edges, bridges),
    })
    setInserted(undefined)
    setHint("")
  }
  const insert = () => {
    if (!loop) return
    setRoute(splice(route, loop.at, loop.route))
    setInserted([loop.at, loop.at + loop.route.edges.length])
    setLoops(loops + 1)
    setLoop(null)
  }

  const verdict =
    hint ||
    (left === 0
      ? `${total}개를 모두 한 번씩 건너는 길입니다. ${
          start === end
            ? `${LAND_NAMES[start]}에서 출발해 ${LAND_NAMES[start]}으로 돌아옵니다.`
            : `${LAND_NAMES[start]}에서 출발해 ${LAND_NAMES[end]}에서 끝납니다.`
        }`
      : loop
        ? `남은 다리로 ${loop.route.edges.length}개를 건너 다시 ${LAND_NAMES[loop.route.nodes[0]!]}입니다. 이 고리를 길에 끼워 넣으세요.`
        : `${loops ? "길이 길어졌습니다." : `${LAND_NAMES[end]}에서 막혔습니다.`} 다리 ${left}개가 남았습니다. 점이 남은 땅을 누르세요.`)
  const loopX = loop
    ? Math.min(chipX(loop.at), chipX(9) - GAP * loop.route.edges.length) - 22
    : 0

  return (
    <FrictionFigure label="막힌 길에 고리 끼워 넣기">
      <Choices
        label="다리"
        value={map}
        options={[
          { value: "8", label: "8개" },
          { value: "9", label: "9개" },
        ]}
        onChange={restart}
      />
      <div className="layout">
        <BridgeMap
          bridges={bridges}
          drives={[
            { start, taken: route.edges },
            loop
              ? { start: loop.route.nodes[0]!, taken: loop.route.edges }
              : undefined,
          ]}
          moves={loop ? loop.route.edges.length : left === 0 ? total : 0}
          inserted={inserted && route.edges.slice(inserted[0], inserted[1])}
          stuck={!loop}
          onLand={branch}
        />
        <div>
          <svg
            className="chains"
            viewBox="0 0 360 100"
            role="img"
            aria-label={`길 ${route.nodes.map((land) => SHORT_NAMES[land]).join("-")}${
              loop
                ? `, 고리 ${loop.route.nodes.map((land) => SHORT_NAMES[land]).join("-")}`
                : ""
            }`}
          >
            {loop && (
              <path
                className="joint"
                d={`M${chipX(loop.at)} 20L${loopX + 22} 68Q${loopX + 22 + (GAP * loop.route.edges.length) / 2} 124 ${loopX + chipX(loop.route.edges.length)} 68`}
              />
            )}
            <Chain route={route} y={20} inserted={inserted} />
            {loop && <Chain route={loop.route} x={loopX} y={68} loop />}
          </svg>
          <Actions
            items={[
              {
                label: "고리 끼워 넣기",
                onClick: insert,
                disabled: !loop,
                main: true,
              },
              { label: "처음부터", onClick: () => restart(map) },
            ]}
          />
          <div className="verdict" aria-live="polite">
            <Verdict
              tone={
                left === 0
                  ? "stick"
                  : loop || loops || hint
                    ? "neutral"
                    : "slip"
              }
            >
              {verdict}
            </Verdict>
          </div>
          <Values
            items={[
              ["길에 든 다리", `${route.edges.length} / ${total}`],
              ["끼워 넣은 고리", `${loops}개`],
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        .chains {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 0.6rem auto 0;
        }
        .joint {
          fill: none;
          stroke: var(--fr-force);
          stroke-width: 2px;
          stroke-dasharray: 4 4;
        }
        .verdict {
          min-height: 3.9rem;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
