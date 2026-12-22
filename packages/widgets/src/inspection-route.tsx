"use client"

/**
 * Route inspection: every corridor at least once and back to the start. The learner pairs up
 * the junctions with an odd number of corridors; the way between two partners is driven a
 * second time, and the shortest patrol is the pairing with the fewest extra metres.
 */

import { useMemo, useState } from "react"

import {
  HALL,
  OFFICE,
  degrees,
  oddNodes,
  patrol,
  placeAt,
  shortestPatrol,
  shortestWays,
  totalLength,
  trackOf,
  type Building,
  type Edge,
} from "@workspace/kinematics/graph-routes"

import {
  Choices,
  FrictionFigure,
  Legend,
  Playback,
  Values,
  Verdict,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { Actions, Robot, asButton, type XY } from "./routes-shared"
import { svgPoints } from "./svg-number"

type Name = "hall" | "office"

interface Sheet {
  plan: Building
  height: number
  /** From metres to the drawing. */
  to: (point: readonly [number, number]) => XY
  labels: readonly (readonly [x: number, y: number, text: string])[]
  /** Side on which the number of passes stands. */
  side: Readonly<Record<string, -1 | 1>>
}

const sheets: Record<Name, Sheet> = {
  hall: {
    plan: HALL,
    height: 292,
    to: ([x, y]) => [28 + 19 * x, 117 - 19 * y],
    labels: [
      [85, 104, "6 m"],
      [180, 104, "4 m"],
      [275, 104, "6 m"],
      [180, 46, "26 m"],
      [180, 180, "12 m"],
      [180, 256, "32 m"],
    ],
    side: { P: 1, Q: -1, R: 1, S: -1 },
  },
  office: {
    plan: OFFICE,
    height: 200,
    to: ([x, y]) => [24 + 17 * x, 170 - 17 * y],
    labels: [
      [75, 57, "6 m"],
      [160, 57, "4 m"],
      [262, 57, "8 m"],
      [218, 66, "3 m"],
      [218, 132, "5 m"],
    ],
    side: { A2: -1, A3: 1, B1: 1, B4: -1, C2: -1, C3: 1 },
  },
}

/** The same corridor, moved sideways: its segments run along x or y. */
function aside(points: readonly XY[], shift: number): XY[] {
  const normals = points
    .slice(1)
    .map(([x, y], i): XY => [
      -Math.sign(y - points[i]![1]),
      Math.sign(x - points[i]![0]),
    ])
  return points.map(([x, y], i) => {
    const before = normals[i - 1] ?? [0, 0]
    const after = normals[i] ?? [0, 0]
    const add = (k: 0 | 1) =>
      before[k] === after[k] ? before[k] : before[k] + after[k]
    return [x + shift * add(0), y + shift * add(1)]
  })
}

export function InspectionRoute() {
  const [name, setName] = useState<Name>("hall")
  const [pairs, setPairs] = useState<readonly Edge[]>([])
  const [picked, setPicked] = useState<number | null>(null)
  const [best, setBest] = useState<Partial<Record<Name, number>>>({})
  const [hint, setHint] = useState("")
  const { plan, height, to, labels, side } = sheets[name]
  const { places, names, corridors } = plan
  const ends = corridors.map((corridor) => corridor.ends)
  const odd = oddNodes(places.length, ends)
  const { extra, repeated, length, route } = useMemo(
    () => patrol(plan, pairs),
    [plan, pairs]
  )
  const track = useMemo(() => route && trackOf(plan, route), [plan, route])
  const { step, reset, controls } = usePlayback(route ? length : 0, 0.06)
  const shortest = useMemo(() => shortestPatrol(plan).length, [plan])
  const distance = useMemo(() => shortestWays(plan).distance, [plan])
  const passes = degrees(places.length, [
    ...ends,
    ...repeated.map((corridor) => ends[corridor]!),
  ])

  const clear = () => {
    setPairs([])
    setPicked(null)
    setHint("")
    reset()
  }
  const pick = (node: number) => {
    setHint("")
    if (!odd.includes(node))
      return setHint(
        `${names[node]}에는 복도가 ${passes[node]}개 닿습니다. 짝수라서 이을 필요가 없습니다.`
      )
    if (pairs.flat().includes(node))
      return setHint(`${names[node]}에는 이미 짝이 있습니다.`)
    if (picked === null || picked === node)
      return setPicked(picked === node ? null : node)
    const next: Edge[] = [...pairs, [picked, node]]
    const rest = odd.filter((other) => !next.flat().includes(other))
    if (rest.length === 2) next.push([rest[0]!, rest[1]!])
    setPairs(next)
    setPicked(null)
    if (next.length * 2 === odd.length)
      setBest({
        ...best,
        [name]: Math.min(best[name] ?? Infinity, patrol(plan, next).length),
      })
  }

  const robot = track ? to(placeAt(track, step)) : to(places[0]!)
  const trail: XY[] = track
    ? [
        ...track.filter(({ metres }) => metres < step).map(({ at }) => to(at)),
        robot,
      ]
    : []
  const verdict =
    hint ||
    (route
      ? `순찰 길은 ${totalLength(plan)} + ${extra} = ${length} m입니다. ${
          length === shortest
            ? "이 건물에서 가장 짧습니다."
            : "더 짧은 짝이 있습니다."
        }`
      : picked !== null
        ? `${names[picked]}에서 이을 곳을 누르세요.`
        : `빨간 갈림길 ${pairs.length ? "" : `${odd.length}곳 `}가운데 두 곳을 차례로 눌러 이으세요.`)

  return (
    <FrictionFigure label="두 번 지나갈 복도 고르기">
      <Choices
        label="건물"
        value={name}
        options={[
          { value: "hall", label: "고리 복도" },
          { value: "office", label: "사무실" },
        ]}
        onChange={(value) => {
          setName(value)
          clear()
        }}
      />
      <div className="layout">
        <div>
          <svg
            viewBox={`0 0 360 ${height}`}
            role="group"
            aria-label="복도와 갈림길의 평면도"
          >
            <rect className="building" width="360" height={height} rx="10" />
            {corridors.map(({ points }, i) => (
              <polyline
                key={i}
                className="corridor"
                points={svgPoints(points.map(to))}
              />
            ))}
            {labels.map(([x, y, text], i) => (
              <text key={i} className="length" x={x} y={y} textAnchor="middle">
                {text}
              </text>
            ))}
            {repeated.map((corridor, i) => (
              <polyline
                key={i}
                className="again"
                points={svgPoints(
                  aside(
                    corridors[corridor]!.points.map(to),
                    repeated.indexOf(corridor) < i ? -6 : 6
                  )
                )}
              />
            ))}
            {trail.length > 1 && (
              <polyline className="trail" points={svgPoints(trail)} />
            )}
            {places.map((place, node) => {
              const [x, y] = to(place)
              const state = !odd.includes(node)
                ? "even"
                : passes[node]! % 2
                  ? "odd"
                  : "paired"
              return (
                <g
                  key={node}
                  className={`junction ${state} ${picked === node ? "picked" : ""}`}
                  aria-label={`갈림길 ${names[node]}, 지나가는 복도 ${passes[node]}개`}
                  aria-pressed={picked === node}
                  {...asButton(() => pick(node))}
                >
                  <circle className="target" cx={x} cy={y} r="25" />
                  <circle className="dot" cx={x} cy={y} r="13" />
                  <text x={x} y={y + 5} textAnchor="middle">
                    {names[node]}
                  </text>
                  {state !== "even" && (
                    <text
                      className="count"
                      x={x + 21 * side[names[node]!]!}
                      y={y - 13}
                      textAnchor="middle"
                    >
                      {passes[node]}
                    </text>
                  )}
                </g>
              )
            })}
            {step > 0 && <Robot at={robot} scale={0.8} />}
          </svg>
          <Legend
            items={[
              { tone: "contact2", shape: "dash", label: "한 번 더 가는 길" },
              { tone: "accent", shape: "line", label: "로봇이 지나온 길" },
            ]}
          />
        </div>
        <div>
          <div className="verdict" aria-live="polite">
            <Verdict tone={length === shortest && route ? "stick" : "neutral"}>
              {verdict}
            </Verdict>
          </div>
          <Actions
            items={[
              {
                label: "짝 다시 고르기",
                onClick: clear,
                disabled: pairs.length === 0 && picked === null,
              },
            ]}
          />
          <Values
            items={[
              [
                "이은 짝",
                pairs
                  .map(
                    ([from, to]) =>
                      `${names[from]}-${names[to]} ${distance[from]![to]} m`
                  )
                  .join(", ") || "없음",
              ],
              ["로봇이 간 거리", route ? `${step} / ${length} m` : "0 m"],
              [
                "지금까지 가장 짧은 길",
                best[name] ? `${best[name]} m` : "없음",
              ],
            ]}
          />
          {route && <Playback>{controls}</Playback>}
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 0.5rem auto 0;
        }
        .building {
          fill: color-mix(in srgb, var(--fr-weight) 24%, var(--fr-gap));
        }
        .corridor {
          fill: none;
          stroke: var(--fr-gap);
          stroke-width: 20px;
          stroke-linejoin: miter;
        }
        .length {
          fill: currentColor;
          font-size: 14px;
        }
        .again {
          fill: none;
          stroke: var(--fr-contact2);
          stroke-width: 3px;
          stroke-dasharray: 7 4;
        }
        .trail {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 4px;
          stroke-linejoin: round;
        }
        .junction {
          cursor: pointer;
          outline: none;
        }
        .target {
          fill: transparent;
        }
        .dot {
          fill: var(--fr-gap);
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
        }
        .odd .dot {
          stroke: var(--fr-slip);
          stroke-width: 3px;
        }
        .paired .dot {
          fill: color-mix(in srgb, var(--fr-stick) 18%, var(--fr-gap));
          stroke: var(--fr-stick);
          stroke-width: 3px;
        }
        .picked .dot {
          fill: color-mix(in srgb, var(--fr-contact2) 30%, var(--fr-gap));
        }
        .junction:focus-visible .target {
          stroke: var(--fr-accent);
          stroke-width: 3px;
        }
        .junction text {
          fill: currentColor;
          font-size: 14px;
          font-weight: 700;
          pointer-events: none;
        }
        .even text {
          font-weight: 400;
        }
        .odd .count {
          fill: var(--fr-slip);
        }
        .paired .count {
          fill: var(--fr-stick);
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
