"use client"

/**
 * The bridges of Königsberg as a map to tap: two banks, two islands, and under each name
 * one dot for every bridge that touches the land, two by two.
 */

import {
  BRIDGES,
  EAST,
  NORTH,
  SOUTH,
  WEST,
  nodesAlong,
} from "@workspace/kinematics/graph-routes"

import { Robot, asButton, type XY } from "./routes-shared"

export const LAND_NAMES = ["북쪽", "남쪽", "서쪽 섬", "동쪽 섬"] as const
/** One syllable each, for a route such as 서-동-북-남. */
export const SHORT_NAMES = ["북", "남", "서", "동"] as const

/** Ends of every bridge at the shores of its two lands. */
const spans: readonly (readonly [XY, XY])[] = [
  [
    [88, 68],
    [88, 112],
  ],
  [
    [160, 68],
    [160, 112],
  ],
  [
    [88, 262],
    [88, 218],
  ],
  [
    [160, 262],
    [160, 218],
  ],
  [
    [196, 140],
    [248, 140],
  ],
  [
    [304, 68],
    [304, 112],
  ],
  [
    [304, 262],
    [304, 218],
  ],
  [
    [24, 68],
    [24, 262],
  ],
  [
    [196, 190],
    [248, 190],
  ],
]

const shapes: Record<number, string> = {
  [NORTH]: "M0 68V12Q0 0 12 0H348Q360 0 360 12V68Z",
  [SOUTH]: "M0 262V318Q0 330 12 330H348Q360 330 360 318V262Z",
  [WEST]:
    "M74 112H174Q196 112 196 134V196Q196 218 174 218H74Q52 218 52 196V134Q52 112 74 112Z",
  [EAST]: "M270 112H360V218H270Q248 218 248 196V134Q248 112 270 112Z",
}
/** Where the name stands, and where the robot waits before its first bridge. */
const labels: Record<number, XY> = {
  [NORTH]: [232, 26],
  [SOUTH]: [232, 290],
  [WEST]: [124, 160],
  [EAST]: [308, 160],
}
const homes: Record<number, XY> = {
  [NORTH]: [180, 34],
  [SOUTH]: [180, 298],
  [WEST]: [124, 132],
  [EAST]: [340, 134],
}

const endAt = (bridge: number, land: number): XY =>
  spans[bridge]![BRIDGES[bridge]!.indexOf(land)]!

/** A place on the land, straight behind the end of a bridge. */
function behind(bridge: number, land: number): XY {
  const [a, b] = spans[bridge]!
  const end = endAt(bridge, land)
  const other = end === a ? b : a
  return [
    end[0] + 19 * Math.sign(end[0] - other[0]),
    end[1] + 12 * Math.sign(end[1] - other[1]),
  ]
}

const bridgeName = (bridge: number) => {
  const [from, to] = BRIDGES[bridge]!
  const twin = BRIDGES.findIndex(([a, b]) => a === from && b === to) < bridge
  return `${LAND_NAMES[from]}과 ${LAND_NAMES[to]}을 잇는 ${twin ? "둘째 " : ""}다리`
}

/** One dot for each bridge, joined in pairs: one to come in, one to go out. */
function Pairs({
  at: [x, y],
  total,
  used,
  start,
}: {
  at: XY
  total: number
  used: number
  /** The robot leaves its first land without coming in, so the last dot goes first. */
  start: boolean
}) {
  const pairs = Math.floor(total / 2)
  const width = pairs * 27 + (total % 2) * 16 + (pairs + (total % 2) - 1) * 5
  const left = x - width / 2
  const isUsed = (dot: number) =>
    start && used > 0 ? dot === total - 1 || dot < used - 1 : dot < used
  return (
    <g className="pairs">
      {Array.from({ length: pairs }, (_, i) => (
        <rect
          key={i}
          x={left + i * 32}
          y={y - 7.5}
          width="27"
          height="15"
          rx="7.5"
        />
      ))}
      {total % 2 === 1 && (
        <circle className="alone" cx={left + pairs * 32 + 8} cy={y} r="8" />
      )}
      {Array.from({ length: total }, (_, dot) => (
        <circle
          key={dot}
          className={isUsed(dot) ? "used" : "free"}
          cx={
            left +
            Math.floor(dot / 2) * 32 +
            (dot === total - 1 && total % 2 ? 8 : dot % 2 ? 19.5 : 7.5)
          }
          cy={y}
          r="4"
        />
      ))}
      <style jsx>{`
        .pairs {
          pointer-events: none;
        }
        rect,
        .alone {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1.2px;
        }
        .alone {
          stroke: var(--fr-slip);
          stroke-width: 2px;
        }
        .free {
          fill: currentColor;
        }
        .used {
          fill: none;
          stroke: var(--fr-faint);
          stroke-width: 1.2px;
        }
      `}</style>
    </g>
  )
}

/** Points of the robot from where it waits over these bridges, four for each bridge. */
function wayOf(start: number, taken: readonly number[]): XY[] {
  const lands = nodesAlong(BRIDGES, start, taken)
  return [
    homes[start]!,
    ...taken.flatMap((bridge, i) => {
      const [from, to] = [lands[i]!, lands[i + 1]!]
      return [endAt(bridge, from), endAt(bridge, to), behind(bridge, to)]
    }),
  ]
}

export interface Drive {
  start: number
  /** Bridges in the order in which the robot crosses them. */
  taken: readonly number[]
}

export function BridgeMap({
  bridges,
  drives,
  moves,
  open = [],
  inserted = [],
  stuck = false,
  onBridge,
  onLand,
}: {
  /** Numbers of the bridges on this map. */
  bridges: readonly number[]
  /** The main drive and, if there is one, a loop from another land in a second colour. */
  drives: readonly [Drive, Drive?]
  /** How many of the last bridges the robot has just crossed. */
  moves: number
  /** Bridges that can be crossed now. */
  open?: readonly number[]
  /** Bridges of the main drive that keep the second colour. */
  inserted?: readonly number[]
  /** Marks the bridges that are left. */
  stuck?: boolean
  onBridge?: (bridge: number) => void
  onLand: (land: number) => void
}) {
  const [main, loop] = drives
  const { start, taken } = loop ?? main
  const crossed = [...main.taken, ...(loop?.taken ?? [])]
  const here = nodesAlong(BRIDGES, start, taken).at(-1)!
  const way = wayOf(start, taken)
  const at = way.at(-1)!
  const trip = moves > 0 ? way.slice(-3 * moves - 1) : undefined
  const ends = (land: number, list: readonly number[]) =>
    list.filter((bridge) => BRIDGES[bridge]!.includes(land)).length

  return (
    <svg
      viewBox="0 0 360 330"
      role="group"
      aria-label="강과 두 섬, 다리의 지도"
    >
      <rect className="water" width="360" height="330" rx="12" />
      {[NORTH, SOUTH, WEST, EAST].map((land) => {
        const total = ends(land, bridges)
        const used = ends(land, crossed)
        const [x, y] = labels[land]!
        return (
          <g
            key={land}
            className={`land ${land === here ? "here" : ""}`}
            aria-label={`${LAND_NAMES[land]}, 다리 ${total}개 가운데 ${total - used}개가 남음${land === here ? ", 로봇이 있는 곳" : ""}`}
            {...asButton(() => onLand(land))}
          >
            <path d={shapes[land]} />
            <text x={x} y={y} textAnchor="middle">
              {LAND_NAMES[land]}
            </text>
            <Pairs
              at={[x, y + 18]}
              total={total}
              used={used}
              start={land === main.start}
            />
          </g>
        )
      })}
      {bridges.map((bridge) => {
        const [[x1, y1], [x2, y2]] = spans[bridge]!
        const first = main.taken.indexOf(bridge)
        const second = loop ? loop.taken.indexOf(bridge) : -1
        const step = Math.max(first, second)
        const middle: XY = [(x1 + x2) / 2, (y1 + y2) / 2]
        const flat = y1 === y2
        const width = flat ? 60 : 49
        const height = flat ? 49 : Math.abs(y2 - y1) + 16
        const state =
          step >= 0
            ? `crossed ${second >= 0 || inserted.includes(bridge) ? "loop" : ""}`
            : open.includes(bridge)
              ? "open"
              : stuck
                ? "missed"
                : ""
        return (
          <g
            key={bridge}
            className={`bridge ${state}`}
            aria-label={`${bridgeName(bridge)}${
              step >= 0
                ? `, ${step + 1}번째로 건넘`
                : open.includes(bridge)
                  ? ", 지금 건널 수 있음"
                  : ""
            }`}
            {...(onBridge
              ? asButton(() => onBridge(bridge))
              : { role: "img", style: { pointerEvents: "none" } })}
          >
            <rect
              className="target"
              x={middle[0] - width / 2}
              y={middle[1] - height / 2}
              width={width}
              height={height}
              rx="8"
            />
            <line className="rail" x1={x1} y1={y1} x2={x2} y2={y2} />
            <line className="deck" x1={x1} y1={y1} x2={x2} y2={y2} />
            {step >= 0 && (
              <>
                <circle
                  className="number"
                  cx={middle[0]}
                  cy={middle[1]}
                  r="11"
                />
                <text x={middle[0]} y={middle[1] + 4.5} textAnchor="middle">
                  {step + 1}
                </text>
              </>
            )}
          </g>
        )
      })}
      <Robot at={at} trip={trip} />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 0.5rem auto 0;
        }
        .water {
          fill: color-mix(in srgb, var(--fr-normal) 24%, var(--fr-gap));
        }
        .land,
        .bridge {
          cursor: pointer;
          outline: none;
        }
        .land path {
          fill: color-mix(in srgb, var(--fr-stick) 15%, var(--fr-gap));
          stroke: color-mix(in srgb, var(--fr-stick) 40%, var(--fr-gap));
          stroke-width: 1.5px;
        }
        .land text {
          fill: currentColor;
          font-size: 14px;
          font-weight: 700;
          pointer-events: none;
        }
        .here path {
          stroke: var(--fr-accent);
          stroke-width: 3px;
        }
        .target {
          fill: transparent;
          stroke: transparent;
          stroke-width: 3px;
        }
        .land:focus-visible path,
        .bridge:focus-visible .target {
          stroke: var(--fr-accent);
          stroke-width: 4px;
        }
        .rail {
          stroke: color-mix(
            in srgb,
            var(--fr-circumscribed) 55%,
            var(--fr-gap)
          );
          stroke-width: 18px;
        }
        .deck {
          stroke: color-mix(
            in srgb,
            var(--fr-circumscribed) 25%,
            var(--fr-gap)
          );
          stroke-width: 11px;
        }
        .open .rail {
          stroke: var(--fr-circumscribed);
        }
        .missed .rail {
          stroke: var(--fr-slip);
        }
        .crossed .rail {
          stroke: var(--fr-faint);
          stroke-width: 12px;
          stroke-dasharray: 3 4;
        }
        .crossed .deck {
          stroke: none;
        }
        .number {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .loop .number {
          fill: var(--fr-force);
        }
        .bridge text {
          fill: var(--fr-gap);
          font-size: 14px;
          font-weight: 700;
          pointer-events: none;
        }
      `}</style>
    </svg>
  )
}
