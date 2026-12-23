"use client"

/**
 * A flight along the shortest path between two places, seen twice: on the globe from straight
 * above the middle of the route, where the path is a straight line, and on a Mercator map,
 * where north is up everywhere. The reader moves the vehicle along the route and watches the
 * compass course change although the path never bends.
 */

import { useId, useMemo, useState } from "react"
import {
  DEG,
  PLACES,
  constantCourse,
  distanceKm,
  flyGreatCircle,
  followCourse,
  mercator,
  orthographic,
  routePoint,
  wrapLongitude,
  type Place,
} from "@workspace/kinematics/great-circle"
import {
  Choices,
  FrictionFigure,
  Legend,
  RangeField,
  Values,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const ROUTES = [
  {
    value: "busan",
    label: "서울 → 부산",
    from: PLACES.seoul,
    to: PLACES.busan,
    names: ["서울", "부산"],
  },
  {
    value: "la",
    label: "인천 → 로스앤젤레스",
    from: PLACES.incheon,
    to: PLACES.losAngeles,
    names: ["인천", "로스앤젤레스"],
  },
  {
    value: "jeju",
    label: "인천 → 제주",
    from: PLACES.incheon,
    to: PLACES.jeju,
    names: ["인천", "제주"],
  },
] as const
type RouteId = (typeof ROUTES)[number]["value"]

type Xy = [number, number]
type Frame = (place: Place) => Xy | null

/** Pieces of the drawn curves. */
const PIECES = 60
const SIZE = 320
const MID = SIZE / 2
const MAP_HEIGHT = 212
const NORTH_POLE: Place = { lat: 90, lon: 0 }

const text = (value: number, digits = 2) => fmt(value, digits).replace("-", "−")
const latitude = (lat: number, digits = 2) =>
  `${lat < 0 ? "남위" : "북위"} ${fmt(Math.abs(lat), digits)}°`
const longitude = (lon: number, digits = 2) => {
  const wrapped = wrapLongitude(lon)
  if (Math.abs(Math.abs(wrapped) - 180) < 1e-9) return "180°"
  return `${wrapped < 0 ? "서경" : "동경"} ${fmt(Math.abs(wrapped), digits)}°`
}

/** Runs of neighbouring points that the frame can show. */
function runs(places: Place[], at: Frame): Xy[][] {
  const out: Xy[][] = []
  let run: Xy[] = []
  for (const place of places) {
    const p = at(place)
    if (p) run.push(p)
    else if (run.length) {
      out.push(run)
      run = []
    }
  }
  if (run.length) out.push(run)
  return out.filter((r) => r.length > 1)
}

const range = (from: number, to: number, step: number) =>
  Array.from(
    { length: Math.floor((to - from) / step + 1e-9) + 1 },
    (_, i) => from + i * step
  )

/** Everything about a route that does not depend on the position of the vehicle. */
function useRoute(id: RouteId) {
  return useMemo(() => {
    const route = ROUTES.find(({ value }) => value === id)!
    const { from, to } = route
    const km = distanceKm(from, to)
    const line = constantCourse(from, to)
    const great = range(0, PIECES, 1).map(
      (i) => routePoint(from, to, i / PIECES).place
    )
    const steady = range(0, PIECES, 1).map((i) =>
      followCourse(from, line.course, (line.km * i) / PIECES)
    )
    const middle = routePoint(from, to, 0.5).place

    // The globe from straight above the middle of the route, as large as the route allows.
    const view = orthographic(middle)
    const a = view(from)
    const b = view(to)
    const fit = 190 / Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))
    // A long route shows the whole globe, a short one a close view of its surroundings.
    const whole = fit < 400
    const radius = whole ? 150 : fit
    const onGlobe: Frame = (place) => {
      const { x, y, front } = view(place)
      return front ? [MID + radius * x, MID - radius * y] : null
    }
    // Lines of latitude and longitude: the whole globe, or a few degrees around the route.
    const reach = Math.ceil(210 / radius / DEG)
    const globeGrid: Place[][] = whole
      ? [
          ...range(-75, 75, 15).map((lat) =>
            range(-180, 180, 3).map((lon) => ({ lat, lon }))
          ),
          ...range(-180, 150, 30).map((lon) =>
            range(-87, 87, 3).map((lat) => ({ lat, lon }))
          ),
        ]
      : [
          ...range(
            Math.round(middle.lat) - reach,
            Math.round(middle.lat) + reach,
            1
          ).map((lat) =>
            range(-reach, reach, 0.5).map((d) => ({
              lat,
              lon: Math.round(middle.lon) + d,
            }))
          ),
          ...range(
            Math.round(middle.lon) - reach,
            Math.round(middle.lon) + reach,
            1
          ).map((lon) =>
            range(-reach, reach, 0.5).map((d) => ({
              lat: Math.round(middle.lat) + d,
              lon,
            }))
          ),
        ]
    // The two sides of the triangle that run to the North Pole.
    const meridian = (place: Place) =>
      range(place.lat, whole ? 90 : place.lat + reach, whole ? 3 : 0.5)
        .map((lat) => ({ lat, lon: place.lon }))
        .concat(whole ? [NORTH_POLE] : [])

    // The Mercator map, fitted to the route.
    const lon0 = from.lon + wrapLongitude(to.lon - from.lon) / 2
    const flat = (place: Place): Xy => [
      wrapLongitude(place.lon - lon0) * DEG,
      mercator(place.lat),
    ]
    const corners = great.map(flat)
    const xs = corners.map(([x]) => x)
    const ys = corners.map(([, y]) => y)
    const [left, right] = [Math.min(...xs), Math.max(...xs)]
    const [bottom, top] = [Math.min(...ys), Math.max(...ys)]
    const zoom = Math.min(
      (SIZE - 104) / Math.max(right - left, 1e-9),
      (MAP_HEIGHT - 96) / Math.max(top - bottom, 1e-9)
    )
    const onMap: Frame = (place) => {
      const [x, y] = flat(place)
      return [
        MID + zoom * (x - (left + right) / 2),
        MAP_HEIGHT / 2 - zoom * (y - (bottom + top) / 2),
      ]
    }
    // Degrees between two lines of the map: at least 40 units apart.
    const gap = [1, 2, 5, 10, 15, 30].find((d) => d * DEG * zoom >= 40) ?? 30
    const lonAt = (x: number) =>
      lon0 + ((x - MID) / zoom + (left + right) / 2) / DEG
    const latAt = (y: number) =>
      (2 *
        Math.atan(Math.exp((MAP_HEIGHT / 2 - y) / zoom + (bottom + top) / 2)) -
        Math.PI / 2) /
      DEG
    const parallels = range(
      Math.ceil(latAt(MAP_HEIGHT) / gap) * gap,
      latAt(0),
      gap
    )
    const meridians = range(Math.ceil(lonAt(0) / gap) * gap, lonAt(SIZE), gap)
    // Where the two names stand in each picture.
    const hop = 0.02 * (km / 6371)
    const ends = [
      [from, routePoint(from, to, 0).course, route.names[0]],
      [to, routePoint(from, to, 1).course, route.names[1]],
    ] as const
    const spots = (at: Frame, height: number, others: Xy[]) => {
      const lines = [great, steady, ...(at === onGlobe ? sides : [])].flatMap(
        (places) => runs(places, at).flatMap(dense)
      )
      return ends.map(([place, course, name]) => {
        const { here, north, ahead } = bearings(at, place, course, hop)
        const sweep = turnedBy(north, ahead)
        const start = Math.atan2(north[0], -north[1])
        const compass = [
          ...range(0, 44, 4).flatMap((d): Xy[] => [
            [here[0] + d * north[0], here[1] + d * north[1]],
            [here[0] + d * ahead[0], here[1] + d * ahead[1]],
          ]),
          ...range(0, sweep, 0.3).map((turn): Xy => [
            here[0] + 15 * Math.sin(start + turn),
            here[1] - 15 * Math.cos(start + turn),
          ]),
        ]
        return nameSpot(here, name, height, [...lines, ...compass, ...others])
      })
    }
    const sides = [meridian(from), meridian(to)]
    const ticks = parallels.flatMap((lat) =>
      range(4, 60, 8).map((x): Xy => [x, onMap({ lat, lon: from.lon })![1] + 9])
    )
    return {
      ...route,
      km,
      hop,
      globeNames: spots(onGlobe, SIZE, []),
      mapNames: spots(onMap, MAP_HEIGHT, ticks),
      line,
      great,
      steady,
      whole,
      radius,
      onGlobe,
      globeGrid,
      sides,
      onMap,
      parallels,
      meridians,
      // Name every line of longitude, or every other one where they stand close.
      labelled: gap * DEG * zoom < 64 ? 2 * gap : gap,
    }
  }, [id])
}

/** Angle on the screen from the direction a clockwise to the direction b, 0 to 2 pi. */
function turnedBy(a: Xy, b: Xy): number {
  return (
    (Math.atan2(b[0], -b[1]) - Math.atan2(a[0], -a[1]) + 4 * Math.PI) %
    (2 * Math.PI)
  )
}

/** North, the direction of travel and the angle between them, drawn at the vehicle. */
function Compass({
  here: at,
  north: n,
  ahead: h,
}: {
  here: Xy
  north: Xy
  ahead: Xy
}) {
  const tip: Xy = [at[0] + 30 * n[0], at[1] + 30 * n[1]]
  const shape = arrow(at, [at[0] + 40 * h[0], at[1] + 40 * h[1]], 9)
  const turned = turnedBy(n, h)
  const r = 15
  const arc = `M${svgNum(at[0] + r * n[0])} ${svgNum(at[1] + r * n[1])}A${r} ${r} 0 ${turned > Math.PI ? 1 : 0} 1 ${svgNum(at[0] + r * h[0])} ${svgNum(at[1] + r * h[1])}`
  return (
    <g>
      <line className="north" {...svgLine(at, tip)} />
      <text
        className="north-name"
        x={svgNum(tip[0] + 9 * n[0])}
        y={svgNum(tip[1] + 9 * n[1] + 4.5)}
        textAnchor="middle"
      >
        북
      </text>
      <path className="turned" d={arc} />
      {shape && (
        <g className="heading">
          <line {...shape.line} />
          <polygon points={shape.head} />
        </g>
      )}
      <circle className="vehicle" {...svgCircle(at, 5)} />
      <style jsx>{`
        .north {
          stroke: currentColor;
          stroke-width: 2px;
        }
        .north-name {
          fill: currentColor;
          font-size: 13px;
          font-weight: 600;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
        .turned {
          fill: none;
          stroke: var(--fr-force);
          stroke-width: 2px;
        }
        .heading line {
          stroke: var(--fr-force);
          stroke-width: 3px;
        }
        .heading polygon {
          fill: var(--fr-force);
        }
        .vehicle {
          fill: var(--fr-force);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
      `}</style>
    </g>
  )
}

/** Compass directions on the screen at a place: unit vectors to the north and ahead. */
function bearings(at: Frame, place: Place, course: number, hop: number) {
  const here = at(place)!
  const unit = (to: Xy): Xy => {
    const d = Math.hypot(to[0] - here[0], to[1] - here[1])
    return [(to[0] - here[0]) / d, (to[1] - here[1]) / d]
  }
  return {
    here,
    north: unit(at(flyGreatCircle(place, 0, hop))!),
    ahead: unit(at(flyGreatCircle(place, course, hop))!),
  }
}

/** Points at most four units apart along a polyline. */
function dense(points: Xy[]): Xy[] {
  return points.flatMap((p, i) => {
    const q = points[i + 1]
    if (!q) return [p]
    const pieces = Math.max(
      1,
      Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4)
    )
    return range(0, pieces - 1, 1).map((k): Xy => [
      p[0] + ((q[0] - p[0]) * k) / pieces,
      p[1] + ((q[1] - p[1]) * k) / pieces,
    ])
  })
}

const NAME_HEIGHT = 14
/** Where the name of a place may stand: [dx of its left edge in widths, dx, dy of its baseline]. */
const NAME_SPOTS = [
  [0, 9, 19],
  [-1, -9, 19],
  [-1, -9, -9],
  [0, 9, -9],
  [-1, -10, 5],
  [0, 10, 5],
  [-0.5, 0, 22],
  [-0.5, 0, -12],
] as const

/**
 * The place for a name next to its point: the spot whose box stays farthest from the lines of
 * the picture and from the compass while the vehicle stands at this place.
 */
function nameSpot(at: Xy, name: string, height: number, lines: Xy[]): Xy {
  const width = 13 * name.length
  let best: Xy = [at[0] + 9, at[1] + 19]
  let room = -Infinity
  for (const [widths, dx, dy] of NAME_SPOTS) {
    const left = at[0] + dx + widths * width
    const top = at[1] + dy - NAME_HEIGHT + 2
    if (
      left < 4 ||
      left + width > SIZE - 4 ||
      top < 2 ||
      top + NAME_HEIGHT > height - 2
    )
      continue
    const clear = Math.min(
      ...lines.map(([x, y]) =>
        Math.hypot(
          Math.max(left - x, 0, x - left - width),
          Math.max(top - y, 0, y - top - NAME_HEIGHT)
        )
      )
    )
    if (clear > room + 0.5) {
      room = clear
      best = [left, at[1] + dy]
    }
  }
  return best
}

function Name({ at, spot, name }: { at: Xy; spot: Xy; name: string }) {
  return (
    <>
      <circle className="place" {...svgCircle(at, 4)} />
      <text className="name" x={svgNum(spot[0])} y={svgNum(spot[1])}>
        {name}
      </text>
      <style jsx>{`
        .place {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .name {
          fill: currentColor;
          font-size: 13px;
          font-weight: 600;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
      `}</style>
    </>
  )
}

export function FlightGlobe() {
  const id = useId()
  const [routeId, setRouteId] = useState<RouteId>("busan")
  const [percent, setPercent] = useState(0)
  const route = useRoute(routeId)
  const { from, to, names, km, line, onGlobe, onMap, whole } = route
  const now = routePoint(from, to, percent / 100)
  const start = routePoint(from, to, 0).course
  const arrival = routePoint(from, to, 1).course
  // The difference of the two numbers as the reader sees them.
  const turned = Number(fmt(now.course)) - Number(fmt(start))
  const position = `${latitude(now.place.lat)}, ${longitude(now.place.lon)}`
  const summary =
    percent === 0
      ? `${names[0]}에서 ${names[1]}까지 ${fmt(km)} km입니다. 방위각 ${fmt(start)}°로 출발합니다.`
      : `${fmt(now.km)} km를 날아온 지금의 방위각은 ${fmt(now.course)}°입니다. 출발할 때보다 ${text(turned)}° 큽니다.`
  const pictures = [
    {
      key: "globe",
      title: whole
        ? "지구본: 경로의 가운데 위에서 본 모습"
        : "지구본: 경로의 가운데 위에서 가까이 본 모습",
      at: onGlobe,
      height: SIZE,
      spots: route.globeNames,
    },
    {
      key: "map",
      title: "Mercator 지도: 어디서나 북쪽이 위",
      at: onMap,
      height: MAP_HEIGHT,
      spots: route.mapNames,
    },
  ] as const
  return (
    <FrictionFigure label="가장 짧은 길을 따라가며 방위각을 읽는 실습">
      <Choices
        label="경로 고르기"
        value={routeId}
        options={ROUTES.map(({ value, label }) => ({ value, label }))}
        onChange={(value) => {
          setRouteId(value)
          setPercent(0)
        }}
      />
      <RangeField
        id={`${id}-position`}
        label="경로 위의 위치"
        value={percent}
        min={0}
        max={100}
        step={1}
        display={`${percent} %`}
        onChange={setPercent}
      />
      <div className="pictures">
        {pictures.map(({ key, title, at, height, spots }) => {
          const globe = key === "globe"
          const ends = [at(from)!, at(to)!] as const
          const pole = globe && whole ? at(NORTH_POLE) : null
          return (
            <div key={key}>
              <p className="title">{title}</p>
              <svg
                viewBox={`0 0 ${SIZE} ${height}`}
                role="img"
                aria-label={`${title}. ${names[0]}에서 ${names[1]}까지의 가장 짧은 길과 방위각이 일정한 길. 지금 위치는 ${position}, 방위각은 ${fmt(now.course)}°입니다.`}
              >
                {globe && whole && (
                  <circle className="ball" cx={MID} cy={MID} r={route.radius} />
                )}
                {globe
                  ? route.globeGrid
                      .flatMap((places) => runs(places, at))
                      .map((points, i) => (
                        <polyline
                          key={i}
                          className="grid"
                          points={svgPoints(points)}
                        />
                      ))
                  : [
                      ...route.parallels.map((lat) => {
                        const y = svgNum(at({ lat, lon: from.lon })![1])
                        return (
                          <g key={`lat${lat}`}>
                            <line
                              className="grid"
                              x1="0"
                              x2={SIZE}
                              y1={y}
                              y2={y}
                            />
                            {y > 8 && y < height - 36 && (
                              <text className="tick" x="4" y={svgNum(y + 14)}>
                                {latitude(lat, 0)}
                              </text>
                            )}
                          </g>
                        )
                      }),
                      ...route.meridians.map((lon) => {
                        const x = svgNum(at({ lat: 0, lon })![0])
                        return (
                          <g key={`lon${lon}`}>
                            <line
                              className="grid"
                              x1={x}
                              x2={x}
                              y1="0"
                              y2={height}
                            />
                            {x > 34 &&
                              x < SIZE - 34 &&
                              lon % route.labelled === 0 && (
                                <text
                                  className="tick"
                                  x={x}
                                  y={height - 5}
                                  textAnchor="middle"
                                >
                                  {longitude(lon, 0)}
                                </text>
                              )}
                          </g>
                        )
                      }),
                    ]}
                {globe &&
                  route.sides
                    .flatMap((places) => runs(places, at))
                    .map((points, i) => (
                      <polyline
                        key={i}
                        className="side"
                        points={svgPoints(points)}
                      />
                    ))}
                {runs(route.steady, at).map((points, i) => (
                  <polyline
                    key={i}
                    className="steady"
                    points={svgPoints(points)}
                  />
                ))}
                {runs(route.great, at).map((points, i) => (
                  <polyline
                    key={i}
                    className="great"
                    points={svgPoints(points)}
                  />
                ))}
                {pole && (
                  <>
                    <circle className="pole" {...svgCircle(pole, 3.5)} />
                    <text
                      className="pole-name"
                      x={svgNum(pole[0] + 8)}
                      y={svgNum(pole[1] - 6)}
                    >
                      북극
                    </text>
                  </>
                )}
                {globe && !whole && (
                  <text className="pole-name" x="8" y={height - 9}>
                    두 자오선은 북극에서 만납니다
                  </text>
                )}
                {ends.map((end, i) => (
                  <Name key={i} at={end} spot={spots[i]!} name={names[i]!} />
                ))}
                <Compass {...bearings(at, now.place, now.course, route.hop)} />
              </svg>
            </div>
          )
        })}
      </div>
      <Legend
        items={[
          { tone: "accent", label: "가장 짧은 길(대원)", shape: "line" },
          { tone: "tangent", label: "방위각이 일정한 길", shape: "dash" },
          { tone: "force", label: "지금 날아가는 방향", shape: "line" },
          { tone: "weight", label: "북극으로 가는 자오선", shape: "line" },
        ]}
      />
      <div className="result">
        <Verdict tone="neutral">{summary}</Verdict>
        <Values
          items={[
            ["날아온 거리", `${fmt(now.km)} km / ${fmt(km)} km`],
            ["지금 위치", position],
            ["지금 방위각", `${fmt(now.course)}°`],
            ["출발할 때의 방위각", `${fmt(start)}°`],
            ["도착할 때의 방위각", `${fmt(arrival)}°`],
            [
              "방위각이 일정한 길(점선)",
              `${fmt(line.course)}°, ${fmt(line.km)} km`,
            ],
            [
              "점선이 더 긴 만큼",
              `${fmt(line.km - km)} km (${fmt((100 * (line.km - km)) / km, 1)} %)`,
            ],
          ]}
        />
      </div>
      <style jsx>{`
        .result {
          margin-top: 0.6rem;
        }
        .pictures {
          display: grid;
          gap: 0.5rem;
          margin-top: 0.5rem;
        }
        .pictures > :global(*) {
          min-width: 0;
        }
        .title {
          margin: 0;
          font-weight: 600;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0.25rem auto 0;
          border: 1px solid var(--fr-border);
          border-radius: 0.5rem;
        }
        .ball {
          fill: var(--fr-body);
          stroke: var(--fr-faint);
        }
        polyline {
          fill: none;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        .grid {
          stroke: var(--fr-faint);
          stroke-width: 1px;
          fill: none;
        }
        .tick {
          fill: var(--fr-muted);
          font-size: 12px;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
        .side {
          stroke: var(--fr-weight);
          stroke-width: 1.5px;
        }
        .steady {
          stroke: var(--fr-tangent);
          stroke-width: 2px;
          stroke-dasharray: 5 4;
        }
        .great {
          stroke: var(--fr-accent);
          stroke-width: 3px;
        }
        .pole {
          fill: var(--fr-weight);
        }
        .pole-name {
          fill: var(--fr-muted);
          font-size: 13px;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
        @container (min-width: 640px) {
          .pictures {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
