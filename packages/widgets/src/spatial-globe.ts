import {
  DEG,
  EARTH_RADIUS_KM,
  PLACES,
  distanceKm,
  flyGreatCircle,
  routePoint,
  type Place,
} from "@workspace/kinematics/great-circle"
import type { Experiment, GeoPoint, Point, Stroke } from "./spatial-types"

export const START = PLACES.incheon
export const GOAL = PLACES.losAngeles
/** The vehicle flies as far as the shortest way from Incheon to Los Angeles is long. */
export const FLIGHT_KM = distanceKm(START, GOAL)
/** The model globe: one metre of radius, floating above the ground. */
export const CENTRE: Point = [0, 0, 1.2]
const PIECES = 48

/**
 * A place on the model globe. The North Pole points up and the meridian of 180 degrees faces
 * south, so that the picture from above shows Asia on the left and America on the right.
 */
export function onModel({ lat, lon }: Place): Point {
  const turn = (lon - 180) * DEG
  const reach = Math.cos(lat * DEG)
  return [
    CENTRE[0] + reach * Math.sin(turn),
    CENTRE[1] - reach * Math.cos(turn),
    CENTRE[2] + Math.sin(lat * DEG),
  ]
}

/** The great circle that leaves Incheon with this course, in equal pieces. */
export function flight(course: number): Place[] {
  const c = FLIGHT_KM / EARTH_RADIUS_KM
  return Array.from({ length: PIECES + 1 }, (_, i) =>
    flyGreatCircle(START, course, (c * i) / PIECES)
  )
}

const shortest = Array.from(
  { length: PIECES + 1 },
  (_, i) => routePoint(START, GOAL, i / PIECES).place
)
const circle = (place: (degrees: number) => Place, from: number, to: number) =>
  Array.from({ length: (to - from) / 10 + 1 }, (_, i) =>
    onModel(place(from + 10 * i))
  )
const grid: Stroke[] = [
  ...[0, 30, 60, 90, 120, 150].map((lon): Stroke => ({
    tone: "slate",
    kind: "line",
    points: circle(
      (turn) =>
        turn <= 180
          ? { lat: 90 - turn, lon }
          : { lat: turn - 270, lon: lon - 180 },
      0,
      360
    ),
  })),
  ...[-60, -30, 0, 30, 60].map((lat): Stroke => ({
    tone: "slate",
    kind: "line",
    points: circle((lon) => ({ lat, lon: lon - 180 }), 0, 360),
  })),
]

const geo = ({ lat, lon }: Place): GeoPoint => [lon, lat]
const position = ({ lat, lon }: Place) =>
  `${lat >= 0 ? "북위" : "남위"} ${Math.abs(lat).toFixed(2)}° ${lon >= 0 ? "동경" : "서경"} ${Math.abs(lon).toFixed(2)}°`

export const globe: Experiment = {
  title: "인천에서 같은 거리를 여러 방향으로 날아가기",
  target: "도착한 곳",
  control: "출발할 때의 방위각",
  unit: "°",
  min: 0,
  max: 180,
  step: 1,
  initial: 49,
  presets: [49, 90, 92],
  at(course) {
    const way = flight(course)
    const end = way[PIECES]!
    return {
      center: CENTRE,
      radius: 1.3,
      focus: onModel(end),
      strokes: [
        ...grid,
        { tone: "teal", kind: "line", points: shortest.map(onModel) },
        { tone: "blue", kind: "link", points: way.map(onModel) },
      ],
      dots: [
        { at: onModel(START), tone: "slate", kind: "point" },
        { at: onModel(GOAL), tone: "red", kind: "point" },
      ],
      earth: {
        lines: [
          { path: shortest.map(geo), tone: "teal", dashed: true },
          { path: way.map(geo), tone: "blue" },
        ],
        places: [
          { at: geo(START), name: "인천", tone: "slate" },
          { at: geo(GOAL), name: "로스앤젤레스", tone: "red" },
          { at: geo(end), name: "도착한 곳", tone: "amber", below: true },
        ],
      },
      result: `도착한 곳 ${position(end)} · 로스앤젤레스까지 ${distanceKm(end, GOAL).toFixed(1)} km`,
    }
  },
}
